// Dois v-model nomeados no mesmo componente: v-model:busca e v-model:situacao.
// Nos testes isso aparece como duas props (`busca`, `situacao`) e dois eventos
// (`update:busca`, `update:situacao`).
//
// O risco que estes testes cobrem é a troca de fios: o campo de busca emitindo
// `update:situacao`, ou o rádio escrevendo na busca. É um erro de uma letra,
// invisível na revisão de código, e imediato no teste.

import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'

import TarefaFiltros from '../TarefaFiltros.vue'

function montar(props = {}) {
  const tela = mount(TarefaFiltros, {
    props: { busca: '', situacao: 'todas', ...props },
  })
  return {
    tela,
    campoBusca: tela.get('input[type="search"]'),
    radios: tela.findAll('input[type="radio"]'),
  }
}

describe('TarefaFiltros', () => {
  it('mostra o termo que recebeu', () => {
    const { campoBusca } = montar({ busca: 'vitest' })

    expect(campoBusca.element.value).toBe('vitest')
  })

  it('emite update:busca com o que foi digitado', async () => {
    const { tela, campoBusca } = montar()

    await campoBusca.setValue('pinia')

    expect(tela.emitted('update:busca')).toEqual([['pinia']])
    // E não mexeu no outro fio:
    expect(tela.emitted('update:situacao')).toBeUndefined()
  })

  it('oferece as três situações, nesta ordem', () => {
    const { tela } = montar()

    expect(tela.findAll('fieldset label').map((rotulo) => rotulo.text())).toEqual([
      'Todas',
      'Pendentes',
      'Concluídas',
    ])
  })

  it('marca o rádio da situação atual', () => {
    const { radios } = montar({ situacao: 'concluidas' })

    expect(radios.map((radio) => radio.element.checked)).toEqual([false, false, true])
  })

  it('emite update:situacao com o valor do rádio escolhido', async () => {
    const { tela, radios } = montar()

    await radios[1].setValue(true)

    expect(tela.emitted('update:situacao')).toEqual([['pendentes']])
    expect(tela.emitted('update:busca')).toBeUndefined()
  })

  it('acompanha quando o pai troca os dois valores', async () => {
    const { tela, campoBusca, radios } = montar()

    await tela.setProps({ busca: 'store', situacao: 'pendentes' })

    expect(campoBusca.element.value).toBe('store')
    expect(radios[1].element.checked).toBe(true)
  })

  it('liga o rótulo ao campo de busca pelo id', () => {
    // Sem o `for`, clicar no rótulo não foca o campo e o leitor de tela
    // anuncia um campo sem nome.
    const { tela, campoBusca } = montar()

    expect(tela.get('label[for="busca"]').exists()).toBe(true)
    expect(campoBusca.attributes('id')).toBe('busca')
  })

  it('agrupa os rádios num fieldset com legenda', () => {
    const { tela } = montar()

    expect(tela.get('fieldset legend').text()).toBe('Mostrar')
  })
})
