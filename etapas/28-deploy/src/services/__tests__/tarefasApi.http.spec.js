// A SEGUNDA forma de dublar a API: trocar o axios, não o service.
//
// Até aqui sempre substituímos o service inteiro — quatro funções nossas, em
// vez do protocolo HTTP. É o que recomendamos: mais simples, e testa a
// fronteira que interessa ao resto da aplicação.
//
// Mas sobrou um buraco. Quem testa o próprio service? Se `criarTarefa` mandar
// PUT em vez de POST, ou esquecer `concluida: false`, nenhum teste das etapas
// anteriores reclama — eles todos dublaram essa função.
//
// Para fechar o buraco, dublamos uma camada abaixo: o axios. Agora o teste
// verifica o CONTRATO com o servidor — método, caminho e corpo da requisição.
// É mais trabalhoso e mais frágil (conhece detalhes do axios), e por isso fica
// restrito a este arquivo.

import { beforeEach, describe, expect, it, vi } from 'vitest'

// O dublê precisa existir antes de o módulo do service ser importado, porque é
// no import que `axios.create()` roda. O Vitest iça o vi.mock para o topo,
// então a ordem no arquivo não importa — mas a do raciocínio importa.
const requisicao = {
  get: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
}

vi.mock('axios', () => ({
  default: { create: vi.fn(() => requisicao) },
}))

const { alterarTarefa, apagarTarefa, criarTarefa, listarTarefas } = await import('../tarefasApi')

describe('contrato HTTP do service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('listar faz GET em /tarefas e devolve o corpo da resposta', async () => {
    // Arrange: o axios devolve { data }, e o service descasca isso para que
    // o resto da aplicação não precise saber do formato.
    requisicao.get.mockResolvedValue({ data: [{ id: 1, titulo: 'a', concluida: false }] })

    // Act
    const tarefas = await listarTarefas()

    // Assert
    expect(requisicao.get).toHaveBeenCalledWith('/tarefas')
    expect(tarefas).toEqual([{ id: 1, titulo: 'a', concluida: false }])
  })

  it('criar faz POST com concluida falsa e SEM id', async () => {
    // Quem gera o id é o servidor. Mandar um id daqui é como escolher o
    // número da própria senha no banco.
    requisicao.post.mockResolvedValue({ data: { id: 9, titulo: 'Nova', concluida: false } })

    const criada = await criarTarefa('Nova')

    expect(requisicao.post).toHaveBeenCalledWith('/tarefas', {
      titulo: 'Nova',
      concluida: false,
    })
    expect(criada.id).toBe(9)
  })

  it('alterar faz PATCH no caminho da tarefa, mandando só o que mudou', async () => {
    // PATCH e não PUT: PUT substituiria o registro inteiro e apagaria o
    // `titulo`, que não foi enviado.
    requisicao.patch.mockResolvedValue({ data: { id: 3, titulo: 'a', concluida: true } })

    await alterarTarefa(3, { concluida: true })

    expect(requisicao.patch).toHaveBeenCalledWith('/tarefas/3', { concluida: true })
  })

  it('apagar faz DELETE no caminho da tarefa e não devolve nada', async () => {
    requisicao.delete.mockResolvedValue({ status: 200 })

    const resultado = await apagarTarefa(3)

    expect(requisicao.delete).toHaveBeenCalledWith('/tarefas/3')
    expect(resultado).toBeUndefined()
  })

  it('a falha do axios sobe sem ser engolida pelo service', async () => {
    // O service NÃO trata o erro: quem trata é a store, que sabe o que
    // mostrar na tela. Engolir aqui deixaria a store sem saber que falhou.
    requisicao.get.mockRejectedValue({ request: {} })

    await expect(listarTarefas()).rejects.toMatchObject({ request: {} })
  })
})
