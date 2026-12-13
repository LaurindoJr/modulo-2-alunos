// Teste de COMPONENTE: o meio da pirâmide.
//
// A diferença em relação à etapa 24 não é a ferramenta, é o ponto de vista.
// O teste unitário pergunta "esta função devolve o quê?". O teste de
// componente pergunta "o que a PESSOA vê e consegue fazer?".
//
// Lembre o SFC em três camadas (Unidade 4): script é comportamento, template é
// estrutura, style é apresentação. O teste de componente exercita as duas
// primeiras juntas — e é por isso que ele pega erros que o teste de função
// não pega: um `@submit` sem `.prevent`, um `:disabled` ligado ao campo
// errado, uma mensagem que existe no script e nunca aparece no template.
//
// REGRA DESTE ARQUIVO: nenhuma asserção olha o estado interno do componente.
// Só o que está na tela e o que sai dele por eventos. Teste que espia o
// `ref` por dentro quebra quando o componente é reescrito sem mudar de
// comportamento — e aí o teste é um custo, não uma rede de proteção.

import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'

import TarefaForm from '../TarefaForm.vue'

// Helper: monta e devolve os pedaços que todo teste usa.
// Serve ao DRY e documenta a interface do componente num lugar só.
function montar(props = {}) {
  const tela = mount(TarefaForm, {
    props: { titulosExistentes: [], salvando: false, ...props },
  })
  return {
    tela,
    campo: tela.get('input[type="text"]'),
    formulario: tela.get('form'),
    botao: tela.get('button[type="submit"]'),
    erro: () => tela.get('#erro-tarefa').text(),
  }
}

describe('TarefaForm', () => {
  it('emite criar com o título digitado', async () => {
    // Arrange
    const { tela, campo, formulario } = montar()

    // Act: setValue + trigger imitam a pessoa. Os dois são assíncronos
    // porque o Vue atualiza a tela num lote, depois do evento.
    await campo.setValue('Escrever o teste de componente')
    await formulario.trigger('submit')

    // Assert: o componente não cria a tarefa — ele PEDE que o pai crie.
    expect(tela.emitted('criar')).toEqual([['Escrever o teste de componente']])
  })

  it('limpa o campo depois de emitir', async () => {
    const { campo, formulario } = montar()

    await campo.setValue('Tarefa')
    await formulario.trigger('submit')

    expect(campo.element.value).toBe('')
  })

  it('tira os espaços das pontas antes de emitir — v-model.trim', async () => {
    const { tela, campo, formulario } = montar()

    await campo.setValue('   Com espaços   ')
    await formulario.trigger('submit')

    expect(tela.emitted('criar')).toEqual([['Com espaços']])
  })

  // ---- os caminhos de erro: o que a pessoa vê quando erra ----
  it('mostra a mensagem e NÃO emite quando o título está vazio', async () => {
    const { tela, formulario, erro } = montar()

    await formulario.trigger('submit')

    expect(erro()).toBe('Escreva um título para a tarefa.')
    expect(tela.emitted('criar')).toBeUndefined()
  })

  it('mostra a mensagem e NÃO emite quando o título já existe', async () => {
    const { tela, campo, formulario, erro } = montar({ titulosExistentes: ['Estudar Vue'] })

    await campo.setValue('estudar vue')
    await formulario.trigger('submit')

    expect(erro()).toBe('Já existe uma tarefa com esse título.')
    expect(tela.emitted('criar')).toBeUndefined()
  })

  it('marca o campo como inválido para o leitor de tela', async () => {
    // aria-invalid é a parte do erro que não aparece na tela. Sem teste,
    // ninguém percebe quando ela para de funcionar.
    const { campo, formulario } = montar()

    expect(campo.attributes('aria-invalid')).toBe('false')

    await formulario.trigger('submit')

    expect(campo.attributes('aria-invalid')).toBe('true')
  })

  it('apaga a mensagem quando a pessoa corrige e envia', async () => {
    const { campo, formulario, erro } = montar()

    await formulario.trigger('submit')
    expect(erro()).not.toBe('')

    await campo.setValue('Agora vai')
    await formulario.trigger('submit')

    expect(erro()).toBe('')
  })

  // ---- o estado que vem do pai ----
  it('bloqueia campo e botão enquanto a requisição não volta', () => {
    const { campo, botao } = montar({ salvando: true })

    expect(campo.attributes('disabled')).toBeDefined()
    expect(botao.attributes('disabled')).toBeDefined()
    expect(botao.text()).toBe('Salvando…')
  })

  it('volta a aceitar digitação quando salvando termina', async () => {
    const { tela, campo } = montar({ salvando: true })

    await tela.setProps({ salvando: false })

    expect(campo.attributes('disabled')).toBeUndefined()
  })

  it('põe o foco no campo ao ser montado', () => {
    // onMounted com useTemplateRef. attachTo liga o componente ao documento
    // de verdade do jsdom — sem isso não existe elemento focado.
    const tela = mount(TarefaForm, {
      props: { titulosExistentes: [] },
      attachTo: document.body,
    })

    expect(document.activeElement).toBe(tela.get('input[type="text"]').element)

    tela.unmount()
  })
})
