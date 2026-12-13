# Etapa 24 — O primeiro teste

**Unidade 8 · slides 205–212 · 40 min.** A aplicação está inteira e ninguém garante que ela continua
funcionando depois da próxima mudança. Aqui entra o Vitest, e com ele uma definição que organiza a
unidade: **testar é executar o programa com a intenção de encontrar erros** — não de confirmar que
ele funciona. O primeiro teste nasce de uma regra que sai do componente para poder ser testada.

| | |
|---|---|
| Pré-requisitos | Etapa 23 |
| Tempo | 3 abertura · 6 conhecer · 7 demonstração · 10 prática · 4 investigação · 5 modelo · 3 pesquisa · 2 verificação |
| O professor demonstra | `npm run test:unit` em modo contínuo; o teste que fica vermelho e depois verde; a função sem guarda devolvendo “título válido” para o número 123 |
| Os alunos implementam | `resumir()` em `utils/tarefas.js` e os testes dela, incluindo o caminho de erro |
| Evidência de conclusão | `npx vitest run` com todos os testes passando, **e pelo menos um deles usando `toThrow`** |

## O que mudou em relação à etapa 23

| Arquivo | Mudança |
|---|---|
| `package.json` | **`vitest`** em `devDependencies`; script `test:unit` |
| `vitest.config.js` | **Novo.** Junta a configuração do Vite com a dos testes (`mergeConfig`) |
| `src/utils/tarefas.js` | **Novo.** `validarTitulo` e `resumir`, com guarda de tipo |
| `src/utils/__tests__/tarefas.spec.js` | **Novo.** 13 testes: caminho normal, limites e entrada inválida |
| `src/services/__tests__/tarefasApi.spec.js` | **Novo.** 5 testes, todos de caminho de erro |
| `src/components/TarefaForm.vue` | A função `validar` saiu daqui e virou `validarTitulo` importado |

## Roteiro

### Conhecer

- **A pirâmide.** Unitários na base (muitos, rápidos, de uma função só), de componente no meio,
  ponta a ponta no topo (poucos, lentos, do fluxo inteiro). Esta etapa é a base.
- **O que é um teste unitário.** Entra uma entrada, sai um resultado, compara-se com o esperado.
  Nenhuma rede, nenhuma tela, nenhum servidor. Por isso são rápidos: 19 testes em 104 ms (verificado).
- **AAA — Arrange, Act, Assert.** Prepara, chama uma vez, compara. Teste que chama a função três
  vezes e compara no fim não diz qual chamada quebrou.
- **O nome do teste descreve o comportamento.** `recusa título vazio` em vez de `testa validarTitulo`.
  Quem lê a saída vermelha do Vitest sem abrir o código precisa entender o que quebrou.
- **Testar muda o desenho do código.** A validação estava dentro do `TarefaForm.vue`. De lá, para
  testá-la, seria preciso montar o componente, achar o campo, digitar e ler a mensagem — muito
  trabalho para checar uma regra de texto. Ela saiu para `utils/`, e o componente ficou menor.

### Executar

```bash
npm ci
npm run test:unit     # modo contínuo: salva o arquivo, o teste roda de novo
```

Para rodar uma vez e sair — é o que uma esteira automatizada faz:

```bash
npx vitest run
```

1. Rodar `npm run test:unit` e deixar aberto num terminal ao lado do editor.
2. Quebrar de propósito: trocar `TITULO_MAXIMO` de 80 para 8 em `utils/tarefas.js`. Dois testes
   ficam vermelhos, e a saída mostra **esperado × recebido**.
3. Desfazer. Os testes voltam ao verde sem recarregar nada.

### Entender — a função que aceita qualquer coisa

Apague a chamada de `exigirTexto` dentro de `validarTitulo` e rode os testes. Os quatro testes de
`toThrow` ficam vermelhos — mas o que importa é **o que a função passa a responder**:

```js
validarTitulo(123)   // '' — ou seja: "título válido"
```

Não dá erro. Não aparece aviso. `123` não tem `.length`, e `undefined > 80` é `false`, então a
validação simplesmente não acontece. **Falha em silêncio é pior que erro:** o erro aparece na tela,
o silêncio só aparece no banco de dados, semanas depois.

O mesmo acontece com a conversão: `Number('abc')` devolve `NaN`, e `NaN` atravessa qualquer conta
sem reclamar. Guarda de tipo não é preciosismo — é o que transforma silêncio em erro.

### Pesquisar

- [Vitest — Getting Started](https://vitest.dev/guide/)
- [Vitest — expect](https://vitest.dev/api/expect.html) · [`toThrow`](https://vitest.dev/api/expect.html#tothrow)
- [Vitest — Test API: `it.each`](https://vitest.dev/api/#test-each)
- [MDN — TypeError](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypeError)

## Exercícios extras

1. **O limite.** Troque `>` por `>=` na checagem de `TITULO_MAXIMO`. Qual teste pega? Se nenhum
   pegasse, qual faltava?
2. **`resumir` com dado estranho.** Escreva o teste para `resumir([{ concluida: 'sim' }])`. Decida
   antes o que *deveria* acontecer, depois veja o que acontece.
3. **Cobertura sem valor.** Escreva um teste que passa e não serve para nada
   (`expect(validarTitulo('x')).toBeDefined()`). Discuta por que ele aumenta a cobertura e não
   aumenta a confiança.
