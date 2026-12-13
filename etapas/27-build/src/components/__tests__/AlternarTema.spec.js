// Testar um componente com v-model.
//
// `defineModel()` cria, por baixo, a prop `modelValue` e o evento
// `update:modelValue`. O teste usa esses dois nomes, não a palavra v-model —
// porque v-model é só açúcar de sintaxe para o par prop + evento.
//
// Estes três testes cobrem o contrato inteiro de um v-model:
//   a) o componente MOSTRA o valor que recebeu;
//   b) o componente PEDE a mudança por evento, sem alterar a prop;
//   c) o componente ACOMPANHA quando o pai muda o valor.

import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'

import AlternarTema from '../AlternarTema.vue'

function montar(escuro) {
  const tela = mount(AlternarTema, { props: { modelValue: escuro } })
  return { tela, botao: tela.get('button') }
}

describe('AlternarTema', () => {
  it('mostra o ícone da lua e aria-pressed verdadeiro no tema escuro', () => {
    const { tela, botao } = montar(true)

    expect(botao.attributes('aria-pressed')).toBe('true')
    expect(tela.text()).toContain('☾')
  })

  it('mostra o ícone do sol e aria-pressed falso no tema claro', () => {
    const { tela, botao } = montar(false)

    expect(botao.attributes('aria-pressed')).toBe('false')
    expect(tela.text()).toContain('☀')
  })

  it('pede a troca por evento, com o valor invertido', async () => {
    const { tela, botao } = montar(false)

    await botao.trigger('click')

    // O componente não muda a prop — ele avisa o pai. Props são somente leitura.
    expect(tela.emitted('update:modelValue')).toEqual([[true]])
  })

  // VERIFICADO, e contraria o que a maioria supõe: o botão muda NA HORA,
  // mesmo que o pai nunca responda ao evento.
  //
  // `defineModel` guarda uma cópia local do valor e a atualiza na hora,
  // emitindo o evento em paralelo. Antes dele (Vue 3.3 e anteriores), a forma
  // manual era prop + emit puros, e aí a tela só mudava quando o pai
  // devolvesse o novo valor. É uma diferença de comportamento, não de estilo.
  it('muda na hora, sem esperar a resposta do pai — a cópia local do defineModel', async () => {
    const { tela, botao } = montar(false)

    await botao.trigger('click')

    expect(botao.attributes('aria-pressed')).toBe('true')
    // E o evento saiu igual: quem manda no valor de verdade continua sendo o pai.
    expect(tela.emitted('update:modelValue')).toEqual([[true]])
  })

  // VERIFICADO, e mais fino ainda: a cópia local só é substituída quando a
  // prop MUDA de valor. Repetir o valor que já estava lá não desfaz o clique.
  it('a cópia local sobrevive quando o pai reenvia o mesmo valor', async () => {
    const { tela, botao } = montar(false)

    await botao.trigger('click') // cópia local = true, prop ainda false
    expect(botao.attributes('aria-pressed')).toBe('true')

    await tela.setProps({ modelValue: false }) // nada mudou: era false, é false

    expect(botao.attributes('aria-pressed')).toBe('true')
  })

  it('a cópia local é substituída quando a prop realmente muda', async () => {
    const { tela, botao } = montar(false)

    await botao.trigger('click')
    expect(botao.attributes('aria-pressed')).toBe('true')

    // false → true → false: a segunda troca é uma mudança de verdade,
    // e aí o valor do pai vence.
    await tela.setProps({ modelValue: true })
    await tela.setProps({ modelValue: false })

    expect(botao.attributes('aria-pressed')).toBe('false')
  })

  it('acompanha quando o pai muda o valor', async () => {
    const { tela, botao } = montar(false)

    await tela.setProps({ modelValue: true })

    expect(botao.attributes('aria-pressed')).toBe('true')
    expect(tela.text()).toContain('☾')
  })

  it('é um botão de verdade, alcançável pelo teclado', () => {
    // `type="button"` evita que ele envie um formulário por acidente, e ser
    // um <button> é o que o faz receber foco e responder ao Enter sem código.
    const { botao } = montar(false)

    expect(botao.attributes('type')).toBe('button')
  })
})
