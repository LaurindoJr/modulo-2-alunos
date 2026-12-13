// A store de tema tem duas particularidades que valem teste:
//
//   1. Ela faz EFEITO na criação (aplica o tema antes da primeira pintura).
//      Como isso acontece dentro de useTemaStore(), o teste tem de preparar o
//      cenário ANTES de chamar a função.
//   2. Ela tem um `watch`. Watch não roda na hora: ele é agendado para depois
//      da mudança. Por isso os testes de troca de tema precisam de `await
//      nextTick()` — sem ele, a asserção corre antes do efeito.
//
// O item 2 é a pegadinha mais comum em teste de código reativo, e ela não dá
// erro: o teste simplesmente reprova, mostrando o valor antigo.

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { createPinia, setActivePinia } from 'pinia'

import { CHAVE_TEMA } from '../../utils/tema'
import { useTemaStore } from '../tema'

describe('store de tema', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    document.documentElement.removeAttribute('data-tema')
    // Sem matchMedia no jsdom, temaDoSistema cairia no ramo de reserva.
    // Fixamos "sistema claro" para que o teste não depende do ambiente.
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: false })),
    )
  })

  it('segue a preferência salva, ignorando o sistema', () => {
    localStorage.setItem(CHAVE_TEMA, 'escuro')

    const tema = useTemaStore()

    expect(tema.escuro).toBe(true)
  })

  it('segue o sistema quando não há preferência salva', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: true })), // sistema no escuro
    )

    const tema = useTemaStore()

    expect(tema.escuro).toBe(true)
  })

  // O efeito que evita a página piscar no tema errado.
  it('aplica o tema no <html> já na criação da store, sem esperar nextTick', () => {
    localStorage.setItem(CHAVE_TEMA, 'escuro')

    useTemaStore()

    // Nenhum await aqui: é exatamente o ponto. Se isto estivesse num
    // onMounted, o atributo só apareceria depois da primeira pintura — e a
    // página daria um flash branco antes de escurecer.
    expect(document.documentElement.dataset.tema).toBe('escuro')
  })

  it('alterna o estado e aplica o novo tema na página', async () => {
    const tema = useTemaStore()
    expect(tema.escuro).toBe(false)

    tema.alternarTema()
    await nextTick() // o watch é agendado, não imediato

    expect(tema.escuro).toBe(true)
    expect(document.documentElement.dataset.tema).toBe('escuro')
  })

  it('grava a escolha para a próxima visita', async () => {
    const tema = useTemaStore()

    tema.alternarTema()
    await nextTick()

    expect(localStorage.getItem(CHAVE_TEMA)).toBe('escuro')
  })

  it('volta ao claro na segunda alternância', async () => {
    const tema = useTemaStore()

    tema.alternarTema()
    await nextTick()
    tema.alternarTema()
    await nextTick()

    expect(tema.escuro).toBe(false)
    expect(localStorage.getItem(CHAVE_TEMA)).toBe('claro')
    expect(document.documentElement.dataset.tema).toBe('claro')
  })

  it('sem await nextTick, a asserção vê o valor antigo no <html>', () => {
    // Este teste existe para DOCUMENTAR a pegadinha, não para proteger o
    // código. O estado muda na hora; o efeito do watch, não.
    const tema = useTemaStore()

    tema.alternarTema()

    expect(tema.escuro).toBe(true) // o estado já mudou
    expect(document.documentElement.dataset.tema).toBe('claro') // o efeito, não
  })
})
