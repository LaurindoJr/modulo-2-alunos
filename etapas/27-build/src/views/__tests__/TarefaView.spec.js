// A OUTRA forma de lidar com o roteador no teste.
//
// O TarefaItem.spec trocou o <RouterLink> por um dublê, porque ali a
// navegação não era o assunto. Aqui ela é: a tela existe por causa de um
// parâmetro de rota (`/tarefa/:id`), e trocar isso por um dublê apagaria
// justamente o que precisa ser testado.
//
// Então instalamos o roteador DE VERDADE — o mesmo arquivo que a aplicação
// usa. Duas consequências boas:
//   1. a tabela de rotas é testada junto, inclusive a ordem do curinga;
//   2. `useRoute()` e `router.push()` funcionam sem nenhuma adaptação.
//
// Duas regras ao usar roteador em teste:
//   - navegue ANTES de montar, e espere: `await router.isReady()`;
//   - leve o roteador de volta ao início entre testes, senão o segundo teste
//     começa onde o primeiro parou.

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'

import { apagarTarefa, listarTarefas } from '../../services/tarefasApi'
import router from '../../router'
import { useTarefasStore } from '../../stores/tarefas'

vi.mock('../../services/tarefasApi', async (importarOriginal) => ({
  ...(await importarOriginal()),
  listarTarefas: vi.fn(),
  alterarTarefa: vi.fn(),
  apagarTarefa: vi.fn(),
}))

function criarTarefas() {
  return [
    { id: 1, titulo: 'Escrever o teste', concluida: false },
    { id: 2, titulo: 'Ver o teste falhar', concluida: true },
  ]
}

// Monta a aplicação a partir do RouterView, no endereço pedido.
// `plugins: [router]` é o mesmo `app.use(router)` do main.js.
async function abrir(endereco) {
  await router.push(endereco)
  await router.isReady()

  const { default: App } = await import('../../App.vue')
  const tela = mount(App, { global: { plugins: [router] } })
  await flushPromises()
  return tela
}

describe('TarefaView com o roteador de verdade', () => {
  beforeEach(async () => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    localStorage.clear()
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: false })),
    )
    await router.push('/')
  })

  it('mostra a tarefa do id que está no endereço', async () => {
    listarTarefas.mockResolvedValue(criarTarefas())

    const tela = await abrir('/tarefa/2')

    expect(tela.text()).toContain('Tarefa 2')
    expect(tela.text()).toContain('Ver o teste falhar')
    expect(tela.text()).toContain('concluída')
  })

  it('mostra o botão Concluir para tarefa pendente e Reabrir para concluída', async () => {
    listarTarefas.mockResolvedValue(criarTarefas())

    const pendente = await abrir('/tarefa/1')
    expect(pendente.text()).toContain('Concluir')

    const concluida = await abrir('/tarefa/2')
    expect(concluida.text()).toContain('Reabrir')
  })

  // A distinção que a etapa 17 ensinou: endereço que existe × dado que existe.
  it('o endereço /tarefa/99 casa com a rota e avisa que o dado não existe', async () => {
    listarTarefas.mockResolvedValue(criarTarefas())

    const tela = await abrir('/tarefa/99')

    expect(tela.text()).toContain('Não existe tarefa com o id 99')
    // Não é a tela de endereço não encontrado: a rota casou.
    expect(tela.text()).not.toContain('Endereço não encontrado')
  })

  it('o endereço /inventado cai no curinga, que é outra tela', async () => {
    listarTarefas.mockResolvedValue([])

    const tela = await abrir('/inventado')

    expect(tela.text()).toContain('Endereço não encontrado')
    expect(tela.text()).toContain('/inventado')
  })

  it('o curinga é a última regra: /resumo continua chegando ao Resumo', async () => {
    // Se o curinga estivesse antes na lista, ele venceria todas as rotas —
    // e a aplicação inteira mostraria "endereço não encontrado".
    listarTarefas.mockResolvedValue(criarTarefas())

    const tela = await abrir('/resumo')

    expect(tela.text()).toContain('Resumo')
    expect(tela.text()).not.toContain('Endereço não encontrado')
  })

  it('o id chega como TEXTO, e a comparação com o id numérico funciona', async () => {
    // route.params.id é sempre string. A tarefa vem com id numérico.
    // String(a) === String(b) é o que faz os dois lados casarem.
    listarTarefas.mockResolvedValue([{ id: 1, titulo: 'Numérico', concluida: false }])

    const tela = await abrir('/tarefa/1')

    expect(tela.text()).toContain('Numérico')
  })

  it('remover e voltar leva para a lista', async () => {
    listarTarefas.mockResolvedValue(criarTarefas())
    apagarTarefa.mockResolvedValue(undefined)
    const tela = await abrir('/tarefa/1')

    const botao = tela
      .findAll('button')
      .find((candidato) => candidato.text() === 'Remover e voltar')
    await botao.trigger('click')
    await flushPromises()

    // A navegação programática (router.push) aconteceu de verdade.
    expect(router.currentRoute.value.path).toBe('/')
    expect(useTarefasStore().tarefas).toHaveLength(1)
  })

  it('o link Próxima tarefa aponta para a tarefa seguinte', async () => {
    listarTarefas.mockResolvedValue(criarTarefas())
    const tela = await abrir('/tarefa/1')

    const proxima = tela.findAll('a').find((link) => link.text().includes('Próxima'))

    expect(proxima.attributes('href')).toBe('/tarefa/2')
  })

  it('na última tarefa, Próxima dá a volta para a primeira', async () => {
    listarTarefas.mockResolvedValue(criarTarefas())
    const tela = await abrir('/tarefa/2')

    const proxima = tela.findAll('a').find((link) => link.text().includes('Próxima'))

    expect(proxima.attributes('href')).toBe('/tarefa/1')
  })
})
