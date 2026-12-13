// Estas funções são a razão pela qual a etapa 25 trocou o ambiente de teste
// de 'node' para 'jsdom'.
//
// `lerTemaSalvo` fala com o localStorage; `aplicarTema` escreve no <html>.
// Nenhum dos dois existe no Node — ali não há navegador. O jsdom fornece
// versões em JavaScript de document, window e localStorage: suficientes para
// testar, e milhares de vezes mais rápidas que abrir um Chrome.
//
// Há um limite importante: o jsdom NÃO desenha nada. Ele tem a árvore de
// elementos e não tem layout. Perguntar a largura de um elemento devolve 0.
// Quem precisa de pixel precisa de navegador — é um teste de outro tipo.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { aplicarTema, CHAVE_TEMA, lerTemaSalvo, salvarTema, temaDoSistema } from '../tema'

describe('lerTemaSalvo', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it.each(['claro', 'escuro'])('devolve %s quando é o que está gravado', (tema) => {
    localStorage.setItem(CHAVE_TEMA, tema)

    expect(lerTemaSalvo()).toBe(tema)
  })

  it('devolve null quando nunca houve escolha', () => {
    expect(lerTemaSalvo()).toBeNull()
  })

  it('devolve null para valor gravado que não é um tema válido', () => {
    // Outra versão da aplicação, ou a pessoa editando à mão no DevTools.
    localStorage.setItem(CHAVE_TEMA, 'neon')

    expect(lerTemaSalvo()).toBeNull()
  })

  it('devolve null em vez de quebrar quando o navegador nega o acesso', () => {
    // Modo privado, ou política do navegador. vi.spyOn troca UM método e
    // devolve o original no fim — por isso não precisa de vi.mock aqui.
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('acesso negado')
    })

    expect(lerTemaSalvo()).toBeNull()

    vi.restoreAllMocks()
  })
})

describe('salvarTema', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('grava e avisa que conseguiu', () => {
    const conseguiu = salvarTema('escuro')

    expect(conseguiu).toBe(true)
    expect(localStorage.getItem(CHAVE_TEMA)).toBe('escuro')
  })

  it('devolve false quando a gravação é negada, sem derrubar a aplicação', () => {
    // Acontece de verdade: cota cheia, ou navegador em modo restrito.
    // A função avisa, quem chamou decide. O tema continua valendo nesta aba.
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('cota excedida')
    })

    expect(salvarTema('escuro')).toBe(false)

    vi.restoreAllMocks()
  })
})

describe('temaDoSistema', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it.each([
    [true, 'escuro'],
    [false, 'claro'],
  ])('com prefers-color-scheme: dark = %s devolve %s', (prefereEscuro, esperado) => {
    // O jsdom não implementa matchMedia. Em vez de contornar no código da
    // aplicação, dublamos a função do navegador — a aplicação fica limpa e o
    // teste fica explícito sobre o que está imitando.
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: prefereEscuro })),
    )

    expect(temaDoSistema()).toBe(esperado)
  })

  it('devolve claro quando o navegador não tem matchMedia', () => {
    // O `?.` em temaDoSistema existe por causa deste caso. Sem teste,
    // ninguém sabe se o `?.` ainda é necessário — nem se foi removido.
    vi.stubGlobal('matchMedia', undefined)

    expect(temaDoSistema()).toBe('claro')
  })
})

describe('aplicarTema', () => {
  it('escreve data-tema no <html>, que é o que o CSS lê', () => {
    aplicarTema('escuro')

    expect(document.documentElement.dataset.tema).toBe('escuro')
  })

  it('troca o valor anterior em vez de acumular', () => {
    aplicarTema('escuro')
    aplicarTema('claro')

    expect(document.documentElement.dataset.tema).toBe('claro')
  })
})
