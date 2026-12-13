// O PRIMEIRO arquivo de teste do curso.
//
// Convenção: o teste mora ao lado do que ele testa, numa pasta __tests__,
// com o mesmo nome do arquivo + .spec.js. O Vitest acha sozinho.
//
// Cada teste tem três partes, sempre na mesma ordem:
//   Arrange — prepara a entrada
//   Act     — chama a função UMA vez
//   Assert  — compara o resultado com o esperado
//
// O nome do teste descreve o COMPORTAMENTO, não a função. Quem lê a saída
// do Vitest sem abrir o código precisa entender o que quebrou.

import { describe, expect, it } from 'vitest'

import { resumir, TITULO_MAXIMO, validarTitulo } from '../tarefas'

describe('validarTitulo', () => {
  // ---- o caminho que dá certo: um teste, e só ----
  it('aceita um título novo e devolve mensagem vazia', () => {
    // Arrange
    const titulo = 'Escrever o primeiro teste'

    // Act
    const mensagem = validarTitulo(titulo, ['Outra tarefa'])

    // Assert
    expect(mensagem).toBe('')
  })

  // ---- os caminhos que dão errado: o resto do arquivo ----
  // "Testar é executar um programa com a intenção de encontrar erros."
  // Sem estes, o arquivo só confirmaria o que já sabíamos.
  it('recusa título vazio', () => {
    expect(validarTitulo('')).toBe('Escreva um título para a tarefa.')
  })

  it('recusa título acima do limite de caracteres', () => {
    const longo = 'a'.repeat(TITULO_MAXIMO + 1)

    expect(validarTitulo(longo)).toBe(`Use no máximo ${TITULO_MAXIMO} caracteres.`)
  })

  it('aceita título exatamente no limite', () => {
    // O limite é um lugar clássico de erro: < onde devia ser <=.
    const noLimite = 'a'.repeat(TITULO_MAXIMO)

    expect(validarTitulo(noLimite)).toBe('')
  })

  it('recusa título repetido ignorando maiúsculas e minúsculas', () => {
    expect(validarTitulo('estudar vue', ['Estudar Vue'])).toBe(
      'Já existe uma tarefa com esse título.',
    )
  })

  it('funciona sem receber a lista de títulos existentes', () => {
    expect(validarTitulo('Qualquer coisa')).toBe('')
  })

  // ---- a guarda de tipo ----
  // toThrow é o que prova que a função RECUSA entrada inválida.
  // Sem a guarda, validarTitulo(123) devolveria '' — título válido! —
  // porque 123 não tem .length. Este teste é o que impede isso de voltar.
  it.each([
    ['número', 123],
    ['nulo', null],
    ['indefinido', undefined],
    ['objeto', { titulo: 'x' }],
  ])('lança TypeError quando o título é %s', (_nome, entrada) => {
    expect(() => validarTitulo(entrada)).toThrow(TypeError)
  })
})

describe('resumir', () => {
  it('conta total, concluídas e pendentes', () => {
    // Arrange
    const tarefas = [
      { id: 1, titulo: 'a', concluida: true },
      { id: 2, titulo: 'b', concluida: false },
      { id: 3, titulo: 'c', concluida: true },
    ]

    // Act
    const resumo = resumir(tarefas)

    // Assert
    expect(resumo).toEqual({ total: 3, concluidas: 2, pendentes: 1 })
  })

  it('devolve tudo zero para lista vazia', () => {
    expect(resumir([])).toEqual({ total: 0, concluidas: 0, pendentes: 0 })
  })

  it('trata concluida ausente como pendente', () => {
    // A API pode devolver o campo faltando. toEqual compara o objeto inteiro,
    // então um campo a mais ou a menos reprova o teste.
    expect(resumir([{ id: 1, titulo: 'a' }])).toEqual({
      total: 1,
      concluidas: 0,
      pendentes: 1,
    })
  })

  it('lança TypeError quando não recebe um array', () => {
    expect(() => resumir(null)).toThrow(/espera um array/)
  })
})
