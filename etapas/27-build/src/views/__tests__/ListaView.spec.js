// O teste que o Projeto Final cobra: a API falha de propósito e a mensagem
// de erro tem de aparecer NA TELA.
//
// Aqui a etapa 25 e a etapa 26 se encontram. O mock é o mesmo — substituímos o
// service. A diferença é a pergunta: a etapa 25 perguntava "o estado da store
// ficou certo?"; esta pergunta "a pessoa vê a mensagem certa?".
//
// A ferramenta nova é o flushPromises: `await tela.trigger(...)` espera o Vue
// redesenhar, mas não espera uma requisição. Entre clicar e ver a resposta há
// pelo menos duas voltas da fila de microtarefas, e flushPromises espera todas.

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'

import { apagarTarefa, criarTarefa, listarTarefas } from '../../services/tarefasApi'
import { useTarefasStore } from '../../stores/tarefas'
import ListaView from '../ListaView.vue'
import SobreView from '../SobreView.vue'

vi.mock('../../services/tarefasApi', async (importarOriginal) => ({
  ...(await importarOriginal()),
  listarTarefas: vi.fn(),
  criarTarefa: vi.fn(),
  alterarTarefa: vi.fn(),
  apagarTarefa: vi.fn(),
}))

// RouterLink aparece dentro do TarefaItem. Nenhum teste deste arquivo é sobre
// navegação, então um dublê vazio basta — e deixa claro o que está fora do
// escopo. `stubs` global vale para a árvore inteira montada.
const GLOBAL = { stubs: { RouterLink: { template: '<a><slot /></a>' } } }

function criarTarefas() {
  return [
    { id: 1, titulo: 'Escrever o teste', concluida: false },
    { id: 2, titulo: 'Ver o teste falhar', concluida: true },
  ]
}

describe('ListaView — os quatro estados na tela', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    localStorage.clear()
  })

  it('1. carregando: mostra o aviso e não mostra a lista', async () => {
    // Arrange: promessa que não resolve, para a tela ficar parada no meio.
    listarTarefas.mockReturnValue(new Promise(() => {}))
    const store = useTarefasStore()

    // Act
    store.carregar()
    const tela = mount(ListaView, { global: GLOBAL })
    await flushPromises()

    // Assert
    expect(tela.text()).toContain('Carregando tarefas…')
    expect(tela.find('ul.lista').exists()).toBe(false)
    expect(tela.find('form').exists()).toBe(false)
  })

  it('2. falhou: mostra a mensagem da API e o botão de tentar de novo', async () => {
    listarTarefas.mockRejectedValue({ request: {} })
    const store = useTarefasStore()

    await store.carregar()
    const tela = mount(ListaView, { global: GLOBAL })
    await flushPromises()

    expect(tela.text()).toMatch(/npm run api/)
    expect(tela.get('[role="alert"]').exists()).toBe(true)
    expect(tela.get('button').text()).toBe('Tentar de novo')
  })

  it('2b. tentar de novo chama a API outra vez e mostra a lista', async () => {
    listarTarefas.mockRejectedValueOnce({ request: {} })
    const store = useTarefasStore()
    await store.carregar()
    const tela = mount(ListaView, { global: GLOBAL })

    // Act: a segunda chamada dá certo.
    listarTarefas.mockResolvedValueOnce(criarTarefas())
    await tela.get('button').trigger('click')
    await flushPromises()

    expect(listarTarefas).toHaveBeenCalledTimes(2)
    expect(tela.findAll('li')).toHaveLength(2)
    expect(tela.text()).not.toMatch(/npm run api/)
  })

  it('3. vazio: diz que não há tarefas, e não é a mesma frase do filtro', async () => {
    listarTarefas.mockResolvedValue([])
    const store = useTarefasStore()

    await store.carregar()
    const tela = mount(ListaView, { global: GLOBAL })
    await flushPromises()

    expect(tela.text()).toContain('Nenhuma tarefa cadastrada.')
  })

  it('3b. vazio por filtro: frase diferente, porque a saída é outra', async () => {
    listarTarefas.mockResolvedValue(criarTarefas())
    const store = useTarefasStore()
    await store.carregar()
    const tela = mount(ListaView, { global: GLOBAL })

    // Act: busca que não casa com nada.
    await tela.get('input[type="search"]').setValue('xyz')

    // Assert: "cadastre uma tarefa" seria um conselho errado aqui.
    expect(tela.text()).toContain('Nenhuma tarefa corresponde aos filtros.')
    expect(tela.text()).not.toContain('Nenhuma tarefa cadastrada.')
  })

  it('4. com dados: uma linha por tarefa e o resumo no subtítulo', async () => {
    listarTarefas.mockResolvedValue(criarTarefas())
    const store = useTarefasStore()

    await store.carregar()
    const tela = mount(ListaView, { global: GLOBAL })
    await flushPromises()

    expect(tela.findAll('li')).toHaveLength(2)
    expect(tela.text()).toContain('1 de 2 concluídas')
  })
})

describe('ListaView — ações que falham', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    localStorage.clear()
  })

  async function comListaCarregada() {
    listarTarefas.mockResolvedValue(criarTarefas())
    const store = useTarefasStore()
    await store.carregar()
    const tela = mount(ListaView, { global: GLOBAL })
    await flushPromises()
    return { tela, store }
  }

  it('cria a tarefa pelo formulário e ela aparece na lista', async () => {
    const { tela } = await comListaCarregada()
    criarTarefa.mockResolvedValue({ id: 3, titulo: 'Terceira', concluida: false })

    await tela.get('#nova-tarefa').setValue('Terceira')
    await tela.get('form').trigger('submit')
    await flushPromises()

    expect(tela.findAll('li')).toHaveLength(3)
    expect(tela.text()).toContain('Terceira')
  })

  // A diferença que o Módulo 6 ensinou e que o teste fixa: quando uma AÇÃO
  // falha, a lista que já estava na tela NÃO desaparece. Só aparece um aviso.
  it('mostra o aviso sem derrubar a lista quando criar falha', async () => {
    const { tela } = await comListaCarregada()
    criarTarefa.mockRejectedValue({ response: { status: 500 } })

    await tela.get('#nova-tarefa').setValue('Vai falhar')
    await tela.get('form').trigger('submit')
    await flushPromises()

    expect(tela.text()).toContain('A API respondeu 500 ao tentar criar a tarefa.')
    expect(tela.findAll('li')).toHaveLength(2) // a lista continua lá
  })

  it('mantém a tarefa na tela quando a remoção falha', async () => {
    const { tela } = await comListaCarregada()
    apagarTarefa.mockRejectedValue({ response: { status: 404 } })

    const botoesRemover = tela.findAll('button[aria-label^="Remover"]')
    await botoesRemover[0].trigger('click')
    await flushPromises()

    expect(tela.findAll('li')).toHaveLength(2)
    expect(tela.text()).toMatch(/404/)
  })
})

// A prova de que o estado mora na store: duas telas diferentes, montadas
// separadamente, lendo a MESMA verdade. Se `carregando` e `erro` morassem
// dentro da ListaView, este arquivo não existiria — não haveria como a
// SobreView saber de nada.
describe('duas telas, uma store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    localStorage.clear()
  })

  it('os números da SobreView batem com a lista da ListaView', async () => {
    listarTarefas.mockResolvedValue(criarTarefas())
    const store = useTarefasStore()
    await store.carregar()

    const lista = mount(ListaView, { global: GLOBAL })
    const resumo = mount(SobreView, { global: GLOBAL })
    await flushPromises()

    expect(lista.findAll('li')).toHaveLength(2)
    expect(resumo.text()).toContain('50% concluído')
    expect(resumo.get('[role="progressbar"]').attributes('aria-valuenow')).toBe('50')
  })

  it('uma ação numa tela muda os números da outra', async () => {
    listarTarefas.mockResolvedValue(criarTarefas())
    apagarTarefa.mockResolvedValue(undefined)
    const store = useTarefasStore()
    await store.carregar()

    const lista = mount(ListaView, { global: GLOBAL })
    const resumo = mount(SobreView, { global: GLOBAL })
    await flushPromises()
    expect(resumo.text()).toContain('50% concluído')

    // Act: remover a pendente pela ListaView.
    const remover = lista.findAll('button[aria-label^="Remover"]')
    await remover[0].trigger('click')
    await flushPromises()

    // Assert: o resumo acompanhou sem ninguém avisá-lo.
    expect(lista.findAll('li')).toHaveLength(1)
    expect(resumo.text()).toContain('100% concluído')
  })

  it('a SobreView sabe que a lista está carregando', async () => {
    // Com `carregando` dentro da ListaView, este teste seria impossível.
    listarTarefas.mockReturnValue(new Promise(() => {}))
    const store = useTarefasStore()

    store.carregar()
    const resumo = mount(SobreView, { global: GLOBAL })
    await flushPromises()

    expect(store.carregando).toBe(true)
    // A tela ainda mostra zero — e sabe por quê.
    expect(resumo.text()).toContain('0% concluído')
  })
})
