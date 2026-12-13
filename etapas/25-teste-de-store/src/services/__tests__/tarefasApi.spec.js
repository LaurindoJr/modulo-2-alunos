// Segundo arquivo de teste — e ele testa SÓ caminhos de erro.
//
// mensagemDeErro é a função mais fácil de testar do projeto: entra um objeto
// de falha, sai uma frase. Nenhuma rede, nenhuma tela. E é a função que mais
// importa quando algo dá errado, que é justamente quando ninguém testou.
//
// Repare que não há um único teste de "deu certo" aqui. Não existe caso de
// sucesso: esta função só é chamada quando algo falhou.

import { describe, expect, it } from 'vitest'

import { mensagemDeErro } from '../tarefasApi'

describe('mensagemDeErro', () => {
  it('explica o tempo esgotado quando o axios aborta a conexão', () => {
    // Arrange: a forma da falha é a que o axios realmente produz.
    const falha = { code: 'ECONNABORTED' }

    // Act
    const mensagem = mensagemDeErro(falha, 'carregar as tarefas')

    // Assert
    expect(mensagem).toBe('A API demorou demais para responder ao tentar carregar as tarefas.')
  })

  it('cita o código quando a API respondeu com erro', () => {
    const falha = { response: { status: 404 } }

    expect(mensagemDeErro(falha, 'remover a tarefa')).toBe(
      'A API respondeu 404 ao tentar remover a tarefa.',
    )
  })

  it('diz como subir a API quando o pedido saiu e não voltou nada', () => {
    // Sem `response` e com `request`: a requisição partiu, ninguém atendeu.
    // É o caso de esquecer o `npm run api` — o mais comum na aula.
    const falha = { request: {} }

    expect(mensagemDeErro(falha)).toMatch(/npm run api/)
  })

  it('tem uma frase de reserva para a falha que não se encaixa em nenhum caso', () => {
    // Erro de programação nosso, por exemplo, cai aqui. A pessoa não pode
    // ficar sem mensagem só porque a falha era inesperada.
    expect(mensagemDeErro({}, 'salvar')).toBe('Não foi possível salvar.')
  })

  it('usa uma ação genérica quando ninguém informa qual era a ação', () => {
    expect(mensagemDeErro({})).toBe('Não foi possível completar a ação.')
  })
})
