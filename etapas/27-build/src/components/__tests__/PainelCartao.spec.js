// Testar um componente de SLOT é testar um buraco: o que importa é o que o
// pai consegue colocar lá dentro, e o que aparece quando ele não coloca nada.
//
// A opção `slots` do mount recebe o conteúdo como texto ou como componente.
// É o equivalente, no teste, de escrever <PainelCartao><template #titulo>…

import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'

import PainelCartao from '../PainelCartao.vue'

describe('PainelCartao', () => {
  it('mostra o conteúdo de reserva quando o pai não envia título', () => {
    // O conteúdo de reserva é o que fica ENTRE as tags do <slot>.
    const tela = mount(PainelCartao)

    expect(tela.get('h1').text()).toBe('Todo List')
  })

  it('troca o título pelo que o pai enviou', () => {
    const tela = mount(PainelCartao, {
      slots: { titulo: 'Minhas tarefas' },
    })

    expect(tela.get('h1').text()).toBe('Minhas tarefas')
  })

  it('desenha o slot padrão dentro da seção', () => {
    const tela = mount(PainelCartao, {
      slots: { default: '<p class="conteudo">corpo do painel</p>' },
    })

    expect(tela.get('.conteudo').text()).toBe('corpo do painel')
  })

  it('aceita os três slots ao mesmo tempo', () => {
    const tela = mount(PainelCartao, {
      slots: {
        titulo: 'Resumo',
        subtitulo: '<p class="sub">três tarefas</p>',
        default: '<ul><li>uma</li></ul>',
      },
    })

    expect(tela.get('h1').text()).toBe('Resumo')
    expect(tela.get('.sub').text()).toBe('três tarefas')
    expect(tela.get('li').text()).toBe('uma')
  })

  it('não desenha nada no lugar do subtítulo quando o pai não envia', () => {
    // Slot sem conteúdo de reserva e sem conteúdo do pai some: não sobra um
    // espaço vazio no layout.
    const tela = mount(PainelCartao)

    expect(tela.get('.painel-cabecalho').text()).toBe('Todo List')
  })

  // Acessibilidade: a seção é anunciada pelo próprio título.
  it('liga a seção ao título por id, para o leitor de tela', () => {
    const tela = mount(PainelCartao, { slots: { titulo: 'Resumo' } })

    const idDoTitulo = tela.get('h1').attributes('id')

    expect(idDoTitulo).toBeTruthy()
    expect(tela.get('section').attributes('aria-labelledby')).toBe(idDoTitulo)
  })

  it('gera ids diferentes para dois painéis na mesma aplicação', () => {
    // É para isto que serve o useId: dois painéis com o mesmo id quebrariam a
    // ligação do aria-labelledby, e o erro é invisível na tela.
    //
    // VERIFICADO, e é uma pegadinha de teste: dois `mount()` separados criam
    // duas APLICAÇÕES Vue, cada uma com o próprio contador — e os dois ids
    // saem 'v-0'. O id é único dentro de uma aplicação, que é onde o
    // problema existiria. Para testar isso de verdade, os dois painéis têm
    // de estar na MESMA montagem.
    const tela = mount({
      components: { PainelCartao },
      template: '<div><PainelCartao /><PainelCartao /></div>',
    })

    const [primeiro, segundo] = tela.findAll('h1').map((titulo) => titulo.attributes('id'))

    expect(primeiro).not.toBe(segundo)
  })
})
