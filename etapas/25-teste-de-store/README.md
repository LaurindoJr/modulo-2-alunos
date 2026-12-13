# Etapa 25 — Testar a store e dublar a API

**Unidade 8 · slides 213–220 · 40 min.** A store é o centro da aplicação e o que o Projeto Final
cobra explicitamente: “testes unitários para a store” e “mock de chamadas à API”. Três problemas
novos aparecem juntos — a store precisa de um Pinia ativo, ela fala com um servidor que não existe
no teste, e um teste não pode ver o estado deixado pelo outro.

| | |
|---|---|
| Pré-requisitos | Etapa 24 |
| Tempo | 3 abertura · 7 conhecer · 8 demonstração · 12 prática · 4 investigação · 3 pesquisa · 3 verificação |
| O professor demonstra | `vi.mock` no service; `carregando` observado no meio da requisição; o teste que falha quando o `beforeEach` é removido |
| Os alunos implementam | Os testes de `adicionar` e `remover`, cada um com o caminho que dá certo e o que falha |
| Evidência de conclusão | `npx vitest run` verde com **67 testes** (verificado), incluindo um que faz a API falhar de propósito |

## O que mudou em relação à etapa 24

| Arquivo | Mudança |
|---|---|
| `package.json` | **`jsdom`** em `devDependencies` |
| `vitest.config.js` | `environment` passou de `'node'` para `'jsdom'` |
| `src/stores/__tests__/tarefas.spec.js` | **Novo.** 20 testes: ações, getters, isolamento e a desestruturação sem `storeToRefs` |
| `src/stores/__tests__/filtros.spec.js` | **Novo.** 14 testes: `localStorage`, dado gravado inválido e uma store lendo a outra |
| `src/stores/__tests__/tema.spec.js` | **Novo.** 8 testes: efeito na criação, `watch` e `nextTick` |
| `src/utils/__tests__/tema.spec.js` | **Novo.** 10 testes: `localStorage` negado, `matchMedia` ausente, `data-tema` no `<html>` |

## Roteiro

### Conhecer

- **`setActivePinia(createPinia())` em cada `beforeEach`.** Uma store é um *singleton dentro de um
  Pinia*. Com um Pinia só para o arquivo inteiro, o segundo teste herda o estado do primeiro — e
  passa a depender da ordem em que os testes rodam.
- **Dublar o SERVICE, não o axios.** `vi.mock('../../services/tarefasApi')` troca quatro funções
  nossas. Dublar o axios significaria imitar o protocolo HTTP. A pergunta que interessa é “a store
  se comporta bem quando a API responde X?”, e para isso o service é a fronteira certa.
- **`importarOriginal`.** No `vi.mock` mantemos `mensagemDeErro` original — ela é pura e queremos a
  frase de verdade na asserção. Dublar o que não precisa ser dublado esconde erro.
- **Observar o estado no meio da operação.** Para checar que `carregando` fica `true` *durante* a
  requisição, o dublê devolve uma promessa que **nós** resolvemos: `mockReturnValue(new
  Promise((resolve) => { responder = resolve }))`. Sem `await`, olha-se a store; depois resolve-se.
- **`'jsdom'` em vez de `'node'`.** O jsdom é uma implementação do DOM em JavaScript: `document`,
  `window` e `localStorage` de mentira, bons para teste e muito mais rápidos que um navegador. O
  limite: ele **não desenha nada** — não há layout, e a largura de qualquer elemento é 0.

### Executar

```bash
npm ci
npm run test:unit
```

1. Rodar os 67 testes. Duração medida: **553 ms** (verificado).
2. **Apagar a linha `setActivePinia(createPinia())`** do `beforeEach` em `tarefas.spec.js`. Rodar de
   novo: o teste “segundo teste: encontra a store vazia” reprova, porque agora ele vê as duas
   tarefas que o teste anterior deixou.
3. Desfazer.

### Entender — a desestruturação que não acusa nada

Dois testes no fim de `tarefas.spec.js` provam, em vez de contar, o tropeço mais silencioso do Pinia:

```js
const { tarefas } = store        // sem storeToRefs
await store.carregar()
expect(store.tarefas).toHaveLength(2)   // a store mudou
expect(tarefas).toHaveLength(0)         // a cópia, não
```

Nenhum erro. Nenhum aviso no console. A cópia guardou o array que existia no momento da
desestruturação; a action **substituiu** o array, e quem ficou com o antigo não tem como saber.
Com `storeToRefs`, a desestruturação devolve refs, e o valor vive em `.value`.

### Investigação — o `nextTick` que falta

Em `tema.spec.js`, o último teste é escrito para **documentar uma pegadinha**, não para proteger o
código:

```js
tema.alternarTema()
expect(tema.escuro).toBe(true)                               // o estado mudou
expect(document.documentElement.dataset.tema).toBe('claro')  // o efeito, não
```

O estado muda na hora; o `watch` é **agendado**. Sem `await nextTick()`, a asserção corre antes do
efeito — e o teste reprova mostrando o valor antigo, sem nenhuma mensagem que explique por quê.
É a causa mais comum de “o teste falha e o código está certo”.

### Pesquisar

- [Pinia — Testing stores](https://pinia.vuejs.org/cookbook/testing.html)
- [Vitest — `vi.mock`](https://vitest.dev/api/vi.html#vi-mock) · [`vi.spyOn`](https://vitest.dev/api/vi.html#vi-spyon) · [`vi.stubGlobal`](https://vitest.dev/api/vi.html#vi-stubglobal)
- [Vue — `nextTick`](https://vuejs.org/api/general.html#nexttick)
- [Vitest — Test Environment](https://vitest.dev/guide/environment.html)

## Exercícios extras

1. **A API lenta.** Escreva o teste que prova que `salvando` fica `true` durante `adicionar` e
   `false` depois — mesmo quando a criação falha.
2. **O `erro` que não é limpo.** Remova `erro.value = ''` do início de `carregar()`. Qual teste pega?
3. **Dublar o axios.** A etapa 26 traz isso pronto em `tarefasApi.http.spec.js`. Antes de olhar,
   tente: por que `vi.mock('axios')` tem de existir **antes** do import do service?
