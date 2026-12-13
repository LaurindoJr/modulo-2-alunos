# Etapa 26 — Teste de componente, e o topo da pirâmide

**Unidade 8 · slides 221–228 · 40 min.** Fecho da unidade. O teste sobe um degrau: em vez de
perguntar “esta função devolve o quê?”, passa a perguntar **“o que a pessoa vê e consegue fazer?”**.
No fim, a decisão sobre o topo da pirâmide: o que é E2E, por que ele existe e por que o Projeto
Final **não** vai cobrá-lo.

| | |
|---|---|
| Pré-requisitos | Etapa 25 |
| Tempo | 3 abertura · 6 conhecer · 8 demonstração · 12 prática · 4 investigação · 4 E2E · 3 verificação |
| O professor demonstra | `mount` + `flushPromises`; a API falhando e a mensagem aparecendo na tela; duas telas lendo a mesma store; o relatório de cobertura |
| Os alunos implementam | Os testes de `TarefaItem` (eventos) e um teste de ação que falha na `ListaView` |
| Evidência de conclusão | `npm run test:coverage` verde: **134 testes** e cobertura de **93,7%** das instruções (verificado) |

## O que mudou em relação à etapa 25

| Arquivo | Mudança |
|---|---|
| `package.json` | **`@vue/test-utils`** e **`@vitest/coverage-v8`**; script `test:coverage` |
| `vitest.config.js` | Bloco `coverage` com piso de 80% nas quatro métricas |
| `src/components/__tests__/TarefaForm.spec.js` | **Novo.** 10 testes: emitir, validar, bloquear, `aria-invalid`, foco |
| `src/components/__tests__/TarefaItem.spec.js` | **Novo.** 8 testes: props, eventos, `aria-label`, título tratado como texto |
| `src/components/__tests__/AlternarTema.spec.js` | **Novo.** 7 testes: o contrato do `v-model` e a cópia local do `defineModel` |
| `src/components/__tests__/PainelCartao.spec.js` | **Novo.** 7 testes: slots, conteúdo de reserva, `useId` |
| `src/components/__tests__/TarefaFiltros.spec.js` | **Novo.** 9 testes: dois `v-model` nomeados, sem trocar os fios |
| `src/views/__tests__/ListaView.spec.js` | **Novo.** 12 testes: os quatro estados, ações que falham, duas telas numa store |
| `src/views/__tests__/TarefaView.spec.js` | **Novo.** 9 testes com o **roteador de verdade** |
| `src/services/__tests__/tarefasApi.http.spec.js` | **Novo.** 6 testes dublando o **axios**, para testar o contrato HTTP |

## Roteiro

### Conhecer

- **O SFC em três camadas** (Unidade 4): `script` é comportamento, `template` é estrutura, `style` é
  apresentação. O teste de componente exercita as duas primeiras **juntas** — e por isso pega erros
  que o teste de função não pega: um `@submit` sem `.prevent`, um `:disabled` no campo errado, uma
  mensagem que existe no script e nunca aparece no template.
- **`mount` devolve um componente montado de verdade**, dentro do jsdom. `tela.get()` acha
  elementos, `setValue` e `trigger` imitam a pessoa, `emitted()` lê o que o componente avisou.
- **Nenhuma asserção olha o estado interno.** Só o que está na tela e o que sai por eventos. Teste
  que espia o `ref` por dentro quebra quando o componente é reescrito **sem mudar de
  comportamento** — e aí o teste é um custo, não uma rede de proteção.
- **`flushPromises`.** `await trigger(...)` espera o Vue redesenhar, não espera uma requisição.
  Entre clicar e ver a resposta há pelo menos duas voltas da fila de microtarefas.
- **Dublê ou roteador de verdade?** As duas formas estão aqui, de propósito. `TarefaItem.spec` troca
  o `RouterLink` por um dublê, porque navegação não é o assunto dele. `TarefaView.spec` instala o
  roteador real, porque a tela só existe por causa de um parâmetro de rota.

### Executar

```bash
npm ci
npm run test:unit        # 134 testes, 1,56 s (verificado)
npm run test:coverage    # com o relatório e o piso de 80%
```

1. Rodar `test:coverage` e ler a tabela — a coluna que importa é a última, `Uncovered Line #s`.
2. Tentar quebrar o piso: apagar `src/components/__tests__/PainelCartao.spec.js` (7 testes) e rodar
   de novo. A cobertura cai de 93,72% para **93,33%** — e o piso **continua passando**. Discutir por
   quê antes de seguir.
3. Restaurar o arquivo.

> **A primeira execução depois do `npm ci` é lenta** — o Vite ainda está otimizando as
> dependências. Da segunda em diante fica em torno de 1,5 s. Se a primeira demorar muito, não é
> erro seu.

### Entender — o que a cobertura não diz

Cobertura mede quanto do código foi **executado** pelos testes. Não mede se ele está correto.

```js
expect(validarTitulo('x')).toBeDefined() // passa, cobre, não garante nada
```

Os números abaixo foram **medidos nesta pasta**, removendo testes em etapas (registro completo em
`slides/capturas/terminal/u8-e26-cobertura.txt`):

| Removido | Testes | Instruções | Piso de 80% |
|---|---|---|---|
| nada | 134 | 93,72% | passa |
| `PainelCartao.spec.js` (7) | 127 | 93,33% | passa |
| + os 2 specs de store (34) | 93 | **85,49%** | passa |
| + os 2 specs de tela (21) | 72 | 36,07% | **reprova** |

Três leituras, e a terceira é a que vale:

1. Apagar os 34 testes de store — **justamente o que o Projeto Final cobra** — deixa a cobertura em
   85%, acima do piso. O piso não protege contra desleixo; protege contra catástrofe.
2. A queda brutal (85% → 36%) vem dos testes de **tela**: eles montam a aplicação quase inteira, e
   um só “cobre” dezenas de arquivos de passagem, sem afirmar nada sobre a maioria deles.
3. Logo, a cobertura premia o teste que executa **muito** código, e o valor de diagnóstico está no
   que executa **pouco**. Quando um teste de tela reprova, ele diz “algo quebrou”. Quando
   `recusa título vazio` reprova, ele diz **onde**.

Duas decisões de configuração que seguem disso:

- O `include` é `src/**/*.{js,vue}` — **todos** os arquivos, inclusive os que nenhum teste importa.
  Com o padrão do Vitest, a conta considera só o que já é testado, e o número fica alto exatamente
  onde há menos teste. É a estatística mais fácil de maquiar sem querer.
- `src/main.js` está excluído: ele só liga as peças. Testá-lo seria testar o Vue.

### Investigação — a cópia local do `defineModel`

O teste `muda na hora, sem esperar a resposta do pai` contraria o que quase todo mundo supõe
(**verificado**): ao clicar no `AlternarTema`, o botão muda **imediatamente**, mesmo que o pai nunca
responda ao evento. `defineModel` guarda uma cópia local e a atualiza na hora, emitindo o evento em
paralelo.

E há um detalhe mais fino, também verificado: essa cópia local só é substituída quando a prop
**muda de valor**. Reenviar `false` quando já era `false` não desfaz o clique. Antes do
`defineModel` (Vue 3.3 e anteriores), com prop + `emit` manuais, a tela só mudava quando o pai
devolvesse o novo valor. É diferença de comportamento, não de estilo.

### O topo da pirâmide: E2E

Teste ponta a ponta abre um navegador de verdade, sobe a aplicação e a API, e clica como uma pessoa.
Ferramentas: **Cypress** (usado pelo material da Unidade 8) e **Playwright**.

**O Projeto Final não pede E2E, e isso é deliberado.** O enunciado cobra store e mock de API — base
e meio da pirâmide, que é onde um projeto desse tamanho tem o melhor retorno. E2E custa caro:
precisa dos dois servidores no ar, é lento, e falha por motivos que não são defeito do código
(porta ocupada, animação, rede). Saber que existe e onde fica basta por ora.

### Pesquisar

- [Vue Test Utils — guia](https://test-utils.vuejs.org/guide/) · [`mount`](https://test-utils.vuejs.org/api/#mount) · [`flushPromises`](https://test-utils.vuejs.org/api/#flushPromises)
- [Vue — Testing](https://vuejs.org/guide/scaling-up/testing.html) (a pirâmide, na documentação oficial)
- [Vitest — Coverage](https://vitest.dev/guide/coverage.html)
- [Cypress](https://docs.cypress.io/) · [Playwright](https://playwright.dev/docs/intro)

## Exercícios extras

1. **O teste que não deveria passar.** Troque `@submit.prevent` por `@submit` no `TarefaForm`.
   Nenhum teste reprova. Escreva o que pega isso.
2. **A asserção frágil.** Reescreva um teste para olhar o estado interno do componente
   (`tela.vm.titulo`). Depois renomeie o `ref` no componente. Compare o que quebrou.
3. **Cypress.** Instale e escreva **um** teste E2E: abrir a aplicação, criar uma tarefa, recarregar
   e conferir que ela continua lá. Meça quanto tempo leva e compare com os 1,5 s dos 134 testes.
