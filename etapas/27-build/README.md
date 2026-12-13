# Etapa 27 — O que o build faz com o código

**Unidade 9 · slides 229–236 · 40 min.** A aplicação roda em `npm run dev` desde o Módulo 2 e
**nunca foi construída para valer**. Nesta etapa o comando `build` deixa de ser uma linha herdada do
modelo de projeto e passa a ser entendido: o `.vue` desaparece, os nomes embaralham, o código se
divide, e é isso — e só isso — que chega ao navegador.

| | |
|---|---|
| Pré-requisitos | Etapa 26 |
| Tempo | 3 abertura · 6 conhecer · 8 demonstração · 10 prática · 5 medição · 5 investigação · 3 verificação |
| O professor demonstra | `npm run build`; a pasta `dist/` aberta; o `SobreView.vue` compilado; o build que não acontece porque um teste reprovou |
| Os alunos implementam | O carregamento tardio das rotas e a medição do antes e depois |
| Evidência de conclusão | `dist/` com quatro arquivos JS e nenhum `.vue`; o aluno sabe dizer o que existe lá dentro e por quê |

## O que mudou em relação à etapa 26

| Arquivo | Mudança |
|---|---|
| `package.json` | `build` virou `run-s test:ci build-only`: **o build roda os testes antes** |
| `src/router/index.js` | Três telas passaram a `() => import(...)` — carregamento tardio |

## Roteiro

### Conhecer

- **O navegador nunca vê Vue.** Não existe `.vue` em `dist/`. O compilador do Vue transforma cada
  `<template>` em chamadas de função JavaScript, e é isso que é entregue. Mesmo mal-entendido que o
  Módulo 2 enfrentou com o Node: **o Node é a oficina, não a vitrine** — e o Vite também.
- **Três coisas que o build faz:** transforma (`.vue` → JS, Sass → CSS), junta (centenas de módulos
  em poucos arquivos) e encurta (nomes de variáveis, espaços, comentários).
- **Por que o nome tem hash.** `index-BZw_eA_I.js` muda de nome quando o conteúdo muda. Isso permite
  ao servidor dizer “guarde para sempre”: nome novo, arquivo novo. Com nome fixo, a escolha seria
  entre guardar e mostrar a versão nova.
- **`dist/` não vai para o git.** Está no `.gitignore`, como `node_modules`. É resultado, não fonte:
  quem tem o código gera de novo, e um `dist/` versionado gera conflito em cada commit.
- **O build pode reprovar.** Com `build: run-s test:ci build-only`, teste vermelho significa build
  nenhum. Código de saída 1 é o que uma esteira automatizada lê.

### Executar

```bash
npm ci
npm run build       # roda os 134 testes, depois constrói
npm run preview     # serve a pasta dist/, em http://localhost:4173
```

1. `npm run build` e **ler a lista de arquivos** na saída (capturada em
   `slides/capturas/terminal/u9-e27-build.txt`).
2. Abrir `dist/` no editor. Procurar um `.vue`: não há.
3. Abrir `dist/assets/SobreView-*.js`. São 139 linhas de SFC transformadas em **uma linha** de 1157
   caracteres.
4. Quebrar de propósito: trocar `TITULO_MAXIMO` de 80 para 8 e rodar `npm run build`. Oito testes
   reprovam em três arquivos, e **`dist/` não é criada**.
5. `npm run preview` e abrir `/resumo` direto no endereço: responde 200.

### Entender — a medição que contraria a expectativa

O carregamento tardio das rotas é a técnica correta e, **nesta aplicação, quase não paga**
(verificado — a tabela completa está em `slides/capturas/terminal/u9-e27-eager-vs-lazy.txt`):

| | import normal | tardio | diferença |
|---|---|---|---|
| JS inicial | 170,95 kB | 170,26 kB | **−0,4%** |
| JS comprimido | 64,14 kB | 64,26 kB | **+0,12 kB (piorou)** |
| CSS inicial | 8,28 kB | 7,20 kB | −13% |

As três telas somadas pesam 3,2 kB. O resto dos 170 kB é Vue, Pinia, Vue Router e axios — e essas
vão no pacote principal de qualquer forma, porque a primeira tela precisa delas. O comprimido até
piorou: três arquivos pequenos comprimem pior que um grande.

A lição não é “não use”. É **meça antes**. Carregamento tardio paga quando uma tela traz algo pesado
consigo — um editor de texto rico, uma biblioteca de gráficos, um mapa. “Dividir o pacote melhora o
desempenho” é uma frase sem número; com número, vira uma decisão.

### Investigação — o `preview` que passa numa prova que a produção reprova

`/resumo` respondeu **200** no `preview`, e não existe arquivo chamado `resumo` em `dist/`. O
`vite preview` tem um *fallback* embutido: para qualquer caminho que não seja arquivo, devolve o
`index.html`.

Um servidor estático de hospedagem **não** faz isso por padrão — ele responde 404, como a etapa 16
já mostrou com o servidor mínimo do curso. Então:

| O `preview` pega | O `preview` esconde |
|---|---|
| Caminho absoluto quebrado (opção `base` errada) | O 404 em rota interna |
| Variável de ambiente ausente no build | A origem da API em produção |
| Código que só funcionava pelo recarregamento do Vite | |
| Peso real dos arquivos, já minificados | |

O que ele esconde é a etapa 28.

### Pesquisar

- [Vite — Building for Production](https://vite.dev/guide/build.html) · [Preview](https://vite.dev/guide/cli.html#vite-preview)
- [Vue Router — Lazy Loading Routes](https://router.vuejs.org/guide/advanced/lazy-loading.html)
- [Vue — Rendering Mechanism](https://vuejs.org/guide/extras/rendering-mechanism.html) (o que o `<template>` vira)
- [MDN — `import()` dinâmico](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import)

## Exercícios extras

1. **O hash.** Rode `npm run build` duas vezes sem mudar nada: os nomes são iguais. Mude uma letra
   num `.vue` e construa de novo. Quais nomes mudaram, e por que não todos?
2. **Medir de verdade.** Abra o `preview` com o Network aberto, aba vazia, e anote quantos arquivos
   e quantos bytes a primeira tela custa. Depois navegue para `/resumo` e anote o que foi pedido a
   mais.
3. **Onde o tardio pagaria.** Encontre uma biblioteca de gráficos no npm, veja o tamanho dela, e
   calcule o que aconteceria se uma única tela da Todo List a usasse.
