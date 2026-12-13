// Testes da store de FILTROS. Dois assuntos novos:
//
//   1. O localStorage. Ele é lido na CRIAÇÃO da store, então o teste tem de
//      gravar antes de chamar useFiltrosStore(). Depois de criada, mudar o
//      localStorage não muda nada — é a assimetria da etapa 23, agora
//      virando teste.
//   2. Uma store que lê outra. Para testar `visiveis`, preenchemos a store de
//      tarefas primeiro.
//
// O localStorage aqui é o do jsdom, não o do seu navegador: cada arquivo de
// teste roda num ambiente próprio. Mesmo assim limpamos no beforeEach, porque
// os testes do MESMO arquivo compartilham esse ambiente.

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

import { listarTarefas } from '../../services/tarefasApi'
import { useFiltrosStore } from '../filtros'
import { useTarefasStore } from '../tarefas'

vi.mock('../../services/tarefasApi', async (importarOriginal) => ({
  ...(await importarOriginal()),
  listarTarefas: vi.fn(),
}))

const CHAVE = 'todo-list:filtros'

function criarTarefas() {
  return [
    { id: 1, titulo: 'Estudar Vitest', concluida: false },
    { id: 2, titulo: 'Estudar Pinia', concluida: true },
    { id: 3, titulo: 'Dormir', concluida: false },
  ]
}

describe('store de filtros', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    localStorage.clear() // sem isto, o que um teste grava chega ao seguinte
  })

  it('começa sem busca e mostrando todas', () => {
    const filtros = useFiltrosStore()

    expect(filtros.busca).toBe('')
    expect(filtros.situacao).toBe('todas')
    expect(filtros.ativo).toBe(false)
  })

  it('lê a busca e a situação gravadas antes da criação da store', () => {
    // Arrange: gravar PRIMEIRO. A store lê uma vez, ao ser criada.
    localStorage.setItem(CHAVE, JSON.stringify({ busca: 'vitest', situacao: 'pendentes' }))

    // Act
    const filtros = useFiltrosStore()

    // Assert
    expect(filtros.busca).toBe('vitest')
    expect(filtros.situacao).toBe('pendentes')
    expect(filtros.ativo).toBe(true)
  })

  // Dado gravado é dado externo: outra versão da aplicação pode ter escrito
  // ali, e a pessoa pode ter editado à mão no DevTools.
  it.each([
    ['JSON inválido', '{isto não é json'],
    ['situação que não existe', '{"busca":"x","situacao":"arquivadas"}'],
    ['busca que não é texto', '{"busca":42,"situacao":"todas"}'],
    ['valor nulo', 'null'],
  ])('não quebra com %s no localStorage', (_nome, gravado) => {
    localStorage.setItem(CHAVE, gravado)

    const filtros = useFiltrosStore()

    // Volta para o padrão em vez de derrubar a aplicação.
    expect(['todas', 'pendentes', 'concluidas']).toContain(filtros.situacao)
    expect(typeof filtros.busca).toBe('string')
  })

  it('limpar devolve os filtros ao padrão', () => {
    localStorage.setItem(CHAVE, JSON.stringify({ busca: 'x', situacao: 'concluidas' }))
    const filtros = useFiltrosStore()

    filtros.limpar()

    expect(filtros.busca).toBe('')
    expect(filtros.situacao).toBe('todas')
    expect(filtros.ativo).toBe(false)
  })

  describe('visiveis — a store que lê a outra store', () => {
    async function comTarefas() {
      listarTarefas.mockResolvedValue(criarTarefas())
      const tarefas = useTarefasStore()
      await tarefas.carregar()
      return useFiltrosStore()
    }

    it('mostra todas quando nenhum filtro está ativo', async () => {
      const filtros = await comTarefas()

      expect(filtros.visiveis).toHaveLength(3)
    })

    it('filtra pelo termo buscado, ignorando maiúsculas', async () => {
      const filtros = await comTarefas()

      filtros.busca = 'ESTUDAR'

      expect(filtros.visiveis.map((tarefa) => tarefa.id)).toEqual([1, 2])
    })

    it('ignora espaços nas pontas do termo', async () => {
      const filtros = await comTarefas()

      filtros.busca = '  dormir  '

      expect(filtros.visiveis).toHaveLength(1)
    })

    it('combina busca e situação', async () => {
      const filtros = await comTarefas()

      filtros.busca = 'estudar'
      filtros.situacao = 'concluidas'

      expect(filtros.visiveis.map((tarefa) => tarefa.id)).toEqual([2])
    })

    it('devolve lista vazia quando nada corresponde', async () => {
      const filtros = await comTarefas()

      filtros.busca = 'xyz'

      expect(filtros.visiveis).toEqual([])
    })

    it('acompanha a store de tarefas quando ela muda', async () => {
      const filtros = await comTarefas()
      const tarefas = useTarefasStore()

      expect(filtros.visiveis).toHaveLength(3)

      tarefas.reiniciar()

      // Ninguém avisou a store de filtros: `visiveis` é derivado, recalcula.
      expect(filtros.visiveis).toHaveLength(0)
    })
  })
})
