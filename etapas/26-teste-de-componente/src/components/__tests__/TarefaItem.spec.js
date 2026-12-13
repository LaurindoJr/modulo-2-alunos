// Componente pequeno, teste pequeno — mas ele traz o problema novo:
// o TarefaItem usa <RouterLink>, e <RouterLink> só existe quando o roteador
// está instalado. Montar o componente sozinho não instala nada.
//
// Duas saídas:
//   a) instalar um roteador de verdade no teste (mais fiel, mais lento);
//   b) trocar o RouterLink por um dublê (stub).
//
// Aqui usamos (b), porque o que este teste verifica não é a navegação — é o
// que o item mostra e o que ele emite. O endereço montado é conferido com um
// stub que guarda a prop `to`. A navegação de verdade já foi testada na
// Unidade 5, abrindo /tarefa/2 no navegador.

import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'

import TarefaItem from '../TarefaItem.vue'

// Dublê do RouterLink: aceita a prop `to` e desenha um <a> simples.
// Fica visível no HTML, então dá para conferir o que foi passado.
const RouterLinkStub = {
  props: ['to'],
  template: '<a :data-para="JSON.stringify(to)"><slot /></a>',
}

function montar(tarefa) {
  const tela = mount(TarefaItem, {
    props: { tarefa },
    global: { components: { RouterLink: RouterLinkStub } },
  })
  return {
    tela,
    caixa: tela.get('input[type="checkbox"]'),
    link: tela.get('a'),
  }
}

const TAREFA = { id: 7, titulo: 'Testar o item', concluida: false }

describe('TarefaItem', () => {
  it('mostra o título da tarefa', () => {
    const { tela } = montar(TAREFA)

    expect(tela.text()).toContain('Testar o item')
  })

  it('deixa a caixa desmarcada para tarefa pendente', () => {
    const { caixa } = montar(TAREFA)

    expect(caixa.element.checked).toBe(false)
  })

  it('deixa a caixa marcada e risca o título para tarefa concluída', () => {
    const { tela, caixa } = montar({ ...TAREFA, concluida: true })

    expect(caixa.element.checked).toBe(true)
    // A classe é o que liga o estado ao risco no CSS.
    expect(tela.get('li').classes()).toContain('concluida')
  })

  it('emite alternar com o id quando a caixa muda', async () => {
    const { tela, caixa } = montar(TAREFA)

    await caixa.setValue(true)

    expect(tela.emitted('alternar')).toEqual([[7]])
  })

  it('emite remover com o id ao clicar em Remover', async () => {
    const { tela } = montar(TAREFA)

    await tela.get('button').trigger('click')

    expect(tela.emitted('remover')).toEqual([[7]])
  })

  it('monta o endereço da tarefa pelo nome da rota e pelo id', () => {
    const { link } = montar(TAREFA)

    expect(JSON.parse(link.attributes('data-para'))).toEqual({
      name: 'tarefa',
      params: { id: 7 },
    })
  })

  it('descreve as ações para quem usa leitor de tela', () => {
    // Três botões "Remover" numa lista são indistinguíveis sem aria-label.
    const { tela } = montar(TAREFA)

    expect(tela.get('button').attributes('aria-label')).toBe('Remover tarefa: Testar o item')
    expect(tela.get('a').attributes('aria-label')).toBe('Abrir tarefa: Testar o item')
  })

  it('trata o título como TEXTO, não como HTML', () => {
    // A interpolação do Vue escapa o conteúdo. Este teste é o que impede
    // alguém de "melhorar" o componente com v-html e abrir uma brecha.
    const { tela } = montar({ ...TAREFA, titulo: '<b>negrito</b>' })

    expect(tela.text()).toContain('<b>negrito</b>')
    expect(tela.find('li b').exists()).toBe(false)
  })
})
