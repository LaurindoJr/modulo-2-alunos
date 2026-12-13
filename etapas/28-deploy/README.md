# Etapa 28 — Deploy, e a API que não sobe junto

**Unidade 9 · slides 237–244 · 40 min.** Fecho da disciplina. Publicar o `dist/` numa hospedagem
estática é fácil; o que não é óbvio são as três coisas que quebram quando se faz isso: a rota interna
que vira 404, a variável de ambiente que já estava gravada no arquivo, e o json-server, que não vai
com a aplicação porque não é um arquivo — é um programa.

| | |
|---|---|
| Pré-requisitos | Etapa 27 |
| Tempo | 3 abertura · 5 conhecer · 8 404 e reescrita · 6 variáveis · 7 a API em produção · 5 publicar · 4 fecho · 2 verificação |
| O professor demonstra | O mesmo servidor dando 404 e 200 com uma opção de diferença; o endereço da API encontrado com `grep` dentro do arquivo publicado |
| Os alunos implementam | A regra de reescrita e um build com `VITE_API_URL` diferente, conferido com `grep` |
| Evidência de conclusão | `/resumo` e `/tarefa/2` respondem 200 num servidor estático; o aluno acha o endereço da API dentro do `.js` gerado |

## O que mudou em relação à etapa 27

| Arquivo | Mudança |
|---|---|
| `.env.example` | **Novo.** As três regras do Vite para variáveis de ambiente |
| `render.yaml` | **Novo.** Publicação como arquivo em vez de cliques no painel, com a regra `rewrite` |
| `../ferramentas/servidor-local.mjs` | Ganhou a opção `--spa`: a regra de reescrita em dez linhas de Node |

## Roteiro

### Conhecer

- **Hospedagem estática entrega arquivos.** Não roda Node. O Node foi usado na *oficina* (build),
  não na *vitrine*. É a mesma distinção do Módulo 2, agora com consequência concreta.
- **`npm ci`, não `npm install`, na esteira.** O `render.yaml` usa `npm ci` porque ele instala
  exatamente o que está no `package-lock.json` e **falha** se o lockfile divergir do manifesto. Numa
  esteira automatizada, falhar é o comportamento desejado: significa “alguém mexeu e não commitou”.
  `npm install` resolveria em silêncio, e a versão publicada não seria a testada.
- **Configuração em arquivo, não em painel.** Clique não vai para o git, ninguém revisa e ninguém
  lembra. `render.yaml` é revisável num *pull request*.

### Executar

```bash
npm ci
npm run build
cd dist

node ../../ferramentas/servidor-local.mjs          # como produção: 404 em /resumo
node ../../ferramentas/servidor-local.mjs --spa    # com a regra: 200
```

1. Sem `--spa`: abrir `/`, navegar até o Resumo (funciona — é o roteador no navegador), depois
   **recarregar**. 404.
2. Com `--spa`: repetir. Funciona. **Nenhuma linha da aplicação mudou.**
3. Pedir um arquivo inexistente: `/assets/nao-existe.js` continua 404 nos dois modos (ver abaixo).

### Entender — a regra de reescrita, e a parte que os tutoriais erram

```yaml
# render.yaml
routes:
  - type: rewrite
    source: /*
    destination: /index.html
```

| | |
|---|---|
| **`rewrite`** | Devolve o `index.html` e **mantém o endereço na barra**. O Vue Router lê e desenha a tela certa. É o que queremos. |
| **`redirect`** | Muda o endereço para `/`. Quem recebeu um link de `/tarefa/2` cai na lista — perdendo justamente o que o link tinha de específico. |

E a condição que quase todo tutorial esquece: a reescrita **não pode valer para tudo**. No servidor
do curso ela é `!extname(caminho)` — só caminhos sem extensão. Um `.js` que não existe precisa
continuar 404; devolver HTML no lugar de JavaScript faz o navegador reclamar de tipo MIME, e esse
erro é muito mais difícil de entender do que “arquivo não encontrado”.

### Entender — a variável já está escrita no arquivo

`import.meta.env.VITE_API_URL` **não é uma consulta em tempo de execução**. O Vite substitui a
expressão pelo valor durante o build. Medido (registro em
`slides/capturas/terminal/u9-e28-env-no-build.txt`):

```text
$ VITE_API_URL=https://todo-list-api.exemplo.com npm run build-only
$ grep -o 'https://todo-list-api.exemplo.com' dist/assets/index-C7PnamxV.js
https://todo-list-api.exemplo.com

$ grep -c 'import.meta.env' dist/assets/index-C7PnamxV.js
0

$ grep -o 'localhost:3000' dist/assets/index-C7PnamxV.js
(nada)
```

Quatro consequências:

1. `import.meta.env` aparece **zero** vezes no arquivo publicado. Não sobrou consulta nenhuma.
2. `localhost:3000` **desapareceu**: com o valor fixado, o `?? 'http://localhost:3000'` virou código
   inalcançável e foi removido. Por isso **trocar a variável exige construir de novo**.
3. O endereço da API é **público** — está no JavaScript que qualquer pessoa baixa. Serve para
   configuração; nunca para chave, senha ou token. É por isso que o Vite exige o prefixo `VITE_`:
   sem ele, qualquer variável do terminal poderia vazar para o pacote.
4. O **nome do arquivo mudou** (`index-BZw_eA_I.js` → `index-C7PnamxV.js`). É o hash da etapa 27:
   conteúdo diferente, nome diferente — e quem tinha a versão antiga em cache recebe a nova sem
   limpar nada.

### Entender — a API não vai com a aplicação

`dist/` tem três entradas: `index.html`, `favicon.ico` e `assets/`. Não há `db.json`, e
`json-server` não aparece em nenhum arquivo gerado — ele está em `devDependencies`, e é um
**programa**, não um arquivo. Hospedagem estática não roda programas.

Sem nada feito, a página abre e mostra “Não foi possível falar com a API” — a mensagem da etapa 19,
agora em produção. A aplicação está certa; falta a API existir.

Três saídas, em ordem de esforço:

1. **Publicar a API separado**, como um segundo serviço do tipo Node rodando `json-server`. Dois
   endereços, e aí entram CORS e o `VITE_API_URL` real. É o desenho de verdade. Em plano gratuito o
   disco costuma ser efêmero: o `db.json` volta ao estado inicial a cada reinício.
2. **Uma API simulada hospedada.** Menos controle, zero manutenção.
3. **Guardar no navegador**, trocando a camada `services/` por `localStorage`. Honesto para um
   exercício, e muda o produto: os dados deixam de ser compartilhados entre pessoas e dispositivos.
   Repare que a camada de serviço da etapa 20 é o que torna essa troca viável.

O que **não** funciona, e é a tentativa mais comum: copiar o `db.json` para dentro de `dist/`. Um
arquivo estático responde a `GET` e nada mais — `POST`, `PATCH` e `DELETE` não existem. A lista
aparece e nenhuma ação funciona.

### Pesquisar

- [Vite — Env Variables and Modes](https://vite.dev/guide/env-and-mode.html)
- [Vite — Deploying a Static Site](https://vite.dev/guide/static-deploy.html)
- [Vue Router — HTML5 History Mode: configuração do servidor](https://router.vuejs.org/guide/essentials/history-mode.html#Example-Server-Configurations)
- [Render — Static Sites](https://render.com/docs/static-sites) · [Redirects and Rewrites](https://render.com/docs/redirects-rewrites) · [Blueprint (`render.yaml`)](https://render.com/docs/infrastructure-as-code)
- [MDN — CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)

## Exercícios extras

1. **`redirect` em vez de `rewrite`.** Mude o `render.yaml` mentalmente e descreva o que acontece
   com um link de `/tarefa/2` compartilhado por mensagem.
2. **A reescrita sem a condição de extensão.** No servidor do curso, apague o `extname(caminho)` da
   condição e peça um `.js` inexistente. Qual mensagem o navegador dá, e por que ela é pior?
3. **`createWebHashHistory`.** Troque no roteador, construa e sirva sem `--spa`. Funciona — o
   endereço vira `/#/resumo` e o servidor só vê `/`. Liste o que se perde com isso.
4. **Publicar de verdade.** Suba só o estático no Render com o `render.yaml`, confirme o 200 em rota
   interna, e descreva em três linhas o que falta para as tarefas funcionarem.
