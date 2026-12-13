// Servidor HTTP local mínimo, só com módulos nativos do Node.
// Serve os arquivos da pasta atual (ou da pasta indicada) para observar requisições no DevTools.
//
//   node ../ferramentas/servidor-local.mjs             serve a pasta onde o terminal está
//   node ../ferramentas/servidor-local.mjs corrigido   serve a subpasta "corrigido"
//   node ../ferramentas/servidor-local.mjs --spa       com a regra de reescrita de SPA (etapa 28)
//   PORTA=8089 node ../ferramentas/servidor-local.mjs  usa outra porta
//                                                      (PowerShell: $env:PORTA=8089; cmd: set PORTA=8089)
//
// Não é um servidor de produção: não tem cache, compressão nem HTTPS.
//
// Sobre --spa: por padrão este servidor responde 404 a um caminho que não é
// arquivo, como qualquer hospedagem estática — é o 404 que a etapa 16 mostra
// ao recarregar /resumo. Com --spa ele devolve o index.html nesses casos,
// mantendo o endereço na barra. É o equivalente, em dez linhas, da regra
// `rewrite` do render.yaml. A opção é desligada por padrão de propósito: o
// 404 é material de aula.

import { createServer } from 'node:http'
import { readFile, realpath, stat } from 'node:fs/promises'
import { extname, join, resolve, sep } from 'node:path'

const PORTA_PADRAO = 8088
const PORTA = Number(process.env.PORTA ?? PORTA_PADRAO)
const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
}

if (!Number.isInteger(PORTA) || PORTA < 1 || PORTA > 65535) {
  console.error(`PORTA inválida: "${process.env.PORTA}". Use um número entre 1 e 65535.`)
  process.exit(1)
}

const argumentos = process.argv.slice(2)
const SPA = argumentos.includes('--spa')
const pastaPedida = argumentos.find((arg) => !arg.startsWith('--')) ?? process.cwd()

let PASTA
try {
  PASTA = await realpath(resolve(pastaPedida))
} catch {
  console.error(`Pasta não encontrada: ${resolve(pastaPedida)}`)
  process.exit(1)
}

function dentroDaPasta(caminho) {
  return caminho === PASTA || caminho.startsWith(PASTA + sep)
}

function caminhoSolicitado(url) {
  try {
    return decodeURIComponent(new URL(url, 'http://localhost').pathname)
  } catch {
    return null
  }
}

function responder(res, status, corpo, cabecalhos = { 'Content-Type': 'text/plain; charset=utf-8' }) {
  if (res.headersSent) return
  res.writeHead(status, cabecalhos)
  res.end(corpo)
}

function naoEncontrado(res, caminho) {
  responder(res, 404, `Arquivo não encontrado: ${caminho}`)
  return 404
}

// A regra de reescrita, inteira. Só entra em ação quando o arquivo não existe.
//
// A condição `!extname(caminho)` é o que separa rota de arquivo: /resumo e
// /tarefa/2 não têm extensão e são endereços da aplicação; /assets/index-x.js
// tem, e um 404 nele precisa continuar sendo 404 — devolver index.html no
// lugar de um .js faria o navegador reclamar de tipo MIME errado, que é um
// erro muito mais difícil de entender do que "arquivo não encontrado".
async function reescreverParaIndex(res, caminho) {
  if (!SPA || extname(caminho)) return null

  try {
    const conteudo = await readFile(join(PASTA, 'index.html'))
    // 200, e o endereço na barra do navegador NÃO muda. É isso que diferencia
    // `rewrite` de `redirect`: com redirect, quem recebeu um link de
    // /tarefa/2 cairia na lista e perderia o que o link tinha de específico.
    responder(res, 200, conteudo, { 'Content-Type': TIPOS['.html'] })
    return 200
  } catch {
    return null
  }
}

async function atender(req, res) {
  const caminho = caminhoSolicitado(req.url ?? '/')
  const pedido = caminho === null ? null : join(PASTA, caminho)

  // Bloqueia /../ (sair da pasta) e arquivos ocultos como .env ou .git
  const oculto = caminho?.split('/').some((parte) => parte.startsWith('.'))
  if (pedido === null || oculto || !dentroDaPasta(pedido)) {
    responder(res, 403, 'Acesso negado')
    return 403
  }

  let real
  try {
    // realpath segue links simbólicos: um link dentro da pasta não pode apontar para fora dela
    real = await realpath(pedido)
  } catch {
    return (await reescreverParaIndex(res, caminho)) ?? naoEncontrado(res, caminho)
  }
  if (!dentroDaPasta(real)) {
    responder(res, 403, 'Acesso negado')
    return 403
  }

  const info = await stat(real)
  if (info.isDirectory()) {
    if (!caminho.endsWith('/')) {
      responder(res, 301, '', { Location: `${caminho}/` })
      return 301
    }
    real = join(real, 'index.html')
  }

  try {
    const conteudo = await readFile(real)
    responder(res, 200, conteudo, {
      'Content-Type': TIPOS[extname(real).toLowerCase()] ?? 'application/octet-stream',
    })
    return 200
  } catch (erro) {
    if (erro.code === 'ENOENT') {
      return (await reescreverParaIndex(res, caminho)) ?? naoEncontrado(res, caminho)
    }
    throw erro
  }
}

const servidor = createServer(async (req, res) => {
  try {
    const status = await atender(req, res)
    console.log(`${status} ${req.method} ${caminhoSolicitado(req.url ?? '/') ?? req.url}`)
  } catch (erro) {
    console.error(`500 ${req.method} ${req.url} — ${erro.code ?? erro.message}`)
    responder(res, 500, 'Erro ao ler o arquivo no servidor local')
  }
})

servidor.on('error', (erro) => {
  if (erro.code === 'EADDRINUSE') {
    console.error(`A porta ${PORTA} já está em uso por outro processo.`)
    console.error('Encerre o outro servidor (Ctrl+C no terminal dele) ou escolha outra porta, por exemplo PORTA=8089')
    process.exit(1)
  }
  throw erro
})

servidor.listen(PORTA, 'localhost', () => {
  console.log(`Servindo ${PASTA}`)
  console.log(
    SPA
      ? 'Modo SPA: caminho sem extensão que não é arquivo recebe o index.html (200).'
      : 'Modo arquivos: caminho que não é arquivo recebe 404. Use --spa para reescrever.',
  )
  console.log(`Abra http://localhost:${PORTA}/ no navegador. Ctrl+C encerra o servidor.`)
})
