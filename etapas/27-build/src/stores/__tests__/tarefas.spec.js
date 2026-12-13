// Testes da STORE — o teste que o Projeto Final vai cobrar.
//
// Três problemas novos aparecem aqui, e cada um tem uma solução:
//
//   1. A store precisa de um Pinia ativo.  →  setActivePinia(createPinia())
//   2. A store fala com a API.             →  vi.mock no SERVICE
//   3. Um teste não pode ver o outro.      →  Pinia novo em cada beforeEach
//
// Sobre o item 2: substituímos o SERVICE, não o axios. É mais simples (quatro
// funções em vez do protocolo HTTP inteiro) e testa a fronteira que nos
// interessa — "a store se comporta bem quando a API responde X?". Como a
// resposta chega pela rede é problema do service, e ele já tem teste próprio.

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

import {
  alterarTarefa,
  apagarTarefa,
  criarTarefa,
  listarTarefas,
} from '../../services/tarefasApi'
import { useTarefasStore } from '../tarefas'

// vi.mock troca o módulo inteiro por dublês. É içado para o topo do arquivo
// pelo Vitest, então vale mesmo estando escrito depois dos imports.
// Repare que mensagemDeErro NÃO é mockada: ela é pura e queremos a frase real.
vi.mock('../../services/tarefasApi', async (importarOriginal) => {
  const original = await importarOriginal()
  return {
    ...original,
    listarTarefas: vi.fn(),
    criarTarefa: vi.fn(),
    alterarTarefa: vi.fn(),
    apagarTarefa: vi.fn(),
  }
})

// Fábrica: cada teste pede os dados de que precisa, em vez de todos
// compartilharem um array no topo do arquivo — que um teste poderia alterar
// para o seguinte. Teste que depende da ordem é teste que mente.
function criarTarefas() {
  return [
    { id: 1, titulo: 'Escrever o teste', concluida: false },
    { id: 2, titulo: 'Ver o teste falhar', concluida: true },
  ]
}

describe('store de tarefas', () => {
  beforeEach(() => {
    // Pinia NOVO antes de cada teste: stores são singletons dentro de um
    // Pinia, e sem esta linha o segundo teste herdaria o estado do primeiro.
    setActivePinia(createPinia())

    // Dublês limpos: sem isto, `toHaveBeenCalledTimes(1)` acumularia as
    // chamadas dos testes anteriores.
    vi.clearAllMocks()
    localStorage.clear()
  })

  describe('carregar', () => {
    it('guarda na store o que a API devolveu', async () => {
      // Arrange
      listarTarefas.mockResolvedValue(criarTarefas())
      const store = useTarefasStore()

      // Act
      await store.carregar()

      // Assert
      expect(store.tarefas).toHaveLength(2)
      expect(store.erro).toBe('')
      expect(listarTarefas).toHaveBeenCalledTimes(1)
    })

    it('liga o carregando antes da resposta e desliga depois', async () => {
      // Arrange: uma promessa que NÓS resolvemos quando quisermos. É assim
      // que se observa o estado no meio de uma operação assíncrona.
      let responder
      listarTarefas.mockReturnValue(
        new Promise((resolve) => {
          responder = resolve
        }),
      )
      const store = useTarefasStore()

      // Act: sem await — queremos olhar a store com a requisição no ar.
      const emAndamento = store.carregar()

      // Assert (durante)
      expect(store.carregando).toBe(true)

      // Act (a resposta chega)
      responder(criarTarefas())
      await emAndamento

      // Assert (depois)
      expect(store.carregando).toBe(false)
      expect(store.tarefas).toHaveLength(2)
    })

    // O TESTE QUE VALE: a API fora do ar.
    it('guarda a mensagem de erro e esvazia a lista quando a API falha', async () => {
      // Arrange: a forma da falha é a que o axios produz quando ninguém atende.
      listarTarefas.mockRejectedValue({ request: {} })
      const store = useTarefasStore()

      // Act
      await store.carregar()

      // Assert
      expect(store.erro).toMatch(/npm run api/)
      expect(store.tarefas).toEqual([])
      expect(store.carregando).toBe(false) // o finally rodou mesmo com falha
    })

    it('apaga o erro anterior ao tentar de novo', async () => {
      // Sem isto, a mensagem de falha fica na tela depois do sucesso.
      listarTarefas.mockRejectedValueOnce({ request: {} })
      listarTarefas.mockResolvedValueOnce(criarTarefas())
      const store = useTarefasStore()

      await store.carregar()
      expect(store.erro).not.toBe('')

      await store.carregar()
      expect(store.erro).toBe('')
    })
  })

  describe('adicionar', () => {
    it('acrescenta a tarefa que a API devolveu, com o id do servidor', async () => {
      criarTarefa.mockResolvedValue({ id: 99, titulo: 'Nova', concluida: false })
      const store = useTarefasStore()

      await store.adicionar('Nova')

      expect(store.tarefas).toHaveLength(1)
      expect(store.tarefas[0].id).toBe(99)
      expect(criarTarefa).toHaveBeenCalledWith('Nova')
    })

    it('mantém a lista intacta quando a criação falha', async () => {
      listarTarefas.mockResolvedValue(criarTarefas())
      criarTarefa.mockRejectedValue({ response: { status: 500 } })
      const store = useTarefasStore()
      await store.carregar()

      await store.adicionar('Não vai entrar')

      expect(store.tarefas).toHaveLength(2) // nada foi adicionado
      expect(store.erro).toBe('A API respondeu 500 ao tentar criar a tarefa.')
      expect(store.salvando).toBe(false)
    })
  })

  describe('alternar', () => {
    it('troca a tarefa pela versão que a API devolveu', async () => {
      listarTarefas.mockResolvedValue(criarTarefas())
      alterarTarefa.mockResolvedValue({ id: 1, titulo: 'Escrever o teste', concluida: true })
      const store = useTarefasStore()
      await store.carregar()

      await store.alternar(1)

      expect(store.tarefas[0].concluida).toBe(true)
      expect(store.concluidas).toBe(2)
    })

    it('não chama a API para um id que não está na lista', async () => {
      listarTarefas.mockResolvedValue(criarTarefas())
      const store = useTarefasStore()
      await store.carregar()

      await store.alternar(404)

      expect(alterarTarefa).not.toHaveBeenCalled()
      expect(store.erro).toBe('')
    })

    it('encontra a tarefa com id em texto — o json-server devolve os dois formatos', async () => {
      listarTarefas.mockResolvedValue([{ id: '1', titulo: 'Texto', concluida: false }])
      alterarTarefa.mockResolvedValue({ id: '1', titulo: 'Texto', concluida: true })
      const store = useTarefasStore()
      await store.carregar()

      await store.alternar(1) // número contra id em texto

      expect(store.tarefas[0].concluida).toBe(true)
    })
  })

  describe('remover', () => {
    it('tira a tarefa da lista depois da confirmação da API', async () => {
      listarTarefas.mockResolvedValue(criarTarefas())
      apagarTarefa.mockResolvedValue(undefined)
      const store = useTarefasStore()
      await store.carregar()

      await store.remover(1)

      expect(store.tarefas).toHaveLength(1)
      expect(store.titulos).toEqual(['Ver o teste falhar'])
    })

    it('mantém a tarefa na lista quando a remoção falha', async () => {
      listarTarefas.mockResolvedValue(criarTarefas())
      apagarTarefa.mockRejectedValue({ response: { status: 404 } })
      const store = useTarefasStore()
      await store.carregar()

      await store.remover(1)

      expect(store.tarefas).toHaveLength(2)
      expect(store.erro).toMatch(/404/)
    })
  })

  describe('getters', () => {
    it('conta concluídas e pendentes a partir da lista, sem contador guardado', async () => {
      listarTarefas.mockResolvedValue(criarTarefas())
      const store = useTarefasStore()
      await store.carregar()

      expect(store.concluidas).toBe(1)
      expect(store.pendentes).toBe(1)

      // Depois de remover, os dois acompanham sozinhos. Um contador guardado
      // no state precisaria ser atualizado aqui — e seria esquecido.
      apagarTarefa.mockResolvedValue(undefined)
      await store.remover(2)

      expect(store.concluidas).toBe(0)
      expect(store.pendentes).toBe(1)
    })
  })

  describe('isolamento entre testes', () => {
    // Estes dois testes provam que o beforeEach funciona. Se o Pinia fosse
    // compartilhado, o segundo veria as tarefas do primeiro.
    it('primeiro teste: deixa duas tarefas na store', async () => {
      listarTarefas.mockResolvedValue(criarTarefas())
      const store = useTarefasStore()
      await store.carregar()

      expect(store.tarefas).toHaveLength(2)
    })

    it('segundo teste: encontra a store vazia', () => {
      const store = useTarefasStore()

      expect(store.tarefas).toEqual([])
      expect(store.erro).toBe('')
      expect(store.carregando).toBe(false)
    })
  })

  describe('desestruturar a store sem storeToRefs', () => {
    // A falha mais silenciosa do Pinia, provada por teste em vez de contada.
    it('deixa a cópia presa no valor antigo', async () => {
      listarTarefas.mockResolvedValue(criarTarefas())
      const store = useTarefasStore()

      // Isto parece inofensivo e é o que todo mundo escreve para encurtar:
      const { tarefas } = store

      await store.carregar()

      // A store mudou…
      expect(store.tarefas).toHaveLength(2)
      // …e a cópia não. Nenhum erro, nenhum aviso no console.
      expect(tarefas).toHaveLength(0)
    })

    it('acompanha a store quando a desestruturação passa por storeToRefs', async () => {
      const { storeToRefs } = await import('pinia')
      listarTarefas.mockResolvedValue(criarTarefas())
      const store = useTarefasStore()

      const { tarefas } = storeToRefs(store)

      await store.carregar()

      // storeToRefs devolve refs: o valor está em .value e acompanha.
      expect(tarefas.value).toHaveLength(2)
    })
  })
})
