# Construção guiada da Todo List — etapas numeradas

Esta pasta reúne as atividades práticas que a turma constrói ao longo dos Módulos 2 e 3.

Cada etapa é um estado executável e independente. Quem perder uma aula pode continuar a partir da
pasta seguinte. Cada `README.md` separa **o que o professor demonstra** do **que os alunos
implementam** e indica a evidência observável de conclusão.

## Módulo 2 — ambientes, ferramentas e dependências

| Etapa | Bloco / slides | O que a turma monta | Evidência de conclusão |
|---|---|---|---|
| `01-pagina-estatica` | Bloco 1 (1–12) | Alterar título e tarefas de uma página HTML/CSS/JS | Texto alterado após salvar e recarregar; explicação de onde a mudança existe |
| `02-erros-controlados` | Bloco 2 (13–24) | Localizar três defeitos com Network, Console e breakpoint | Registro hipótese → evidência → correção para cada defeito |
| `03-node-tarefas` | Bloco 3 (25–36) | Executar o mesmo cálculo no navegador e no Node; módulos | Mesma contagem nos dois ambientes; erro de `document` explicado |
| `04-dependencias-scripts` | Bloco 4 (37–48) | Manifesto, dependência, ferramenta local, scripts, `npm ci` | Pasta restaurada sem `node_modules` com `npm ci` e `npm start` funcionando |
| `05-vue-inicial` | Bloco 5 (49–60) | Projeto create-vue, `App.vue` estático, build | Lista visível no navegador; `dist/` gerado e explicado |

## Módulo 3 — do DOM ao Vue, parte por parte (etapas de 40 min)

Cada etapa segue o roteiro **Conhecer → Executar → Entender → Pesquisar** (checklist em
`../materiais/mapa-dev-frontend-modulo-3.md`).

| Etapa | Slides | O que a turma monta | Evidência de conclusão |
|---|---|---|---|
| `06-dom-imperativo` | 61–68 | Lista desenhada a partir de um array em JS puro; Flexbox | Ação nova com estado + `render()`; defeito de sincronia explicado com o Console |
| `07-vue-na-pagina` | 69–76 | Vue montado em parte da página, sem build | Lista e resumo atualizados sem chamada de redesenho |
| `08-projeto-sfc` | 77–84 | Leitura do projeto: `index.html → main.js → App.vue`; global × `scoped` | As duas regras de estilo apontadas no Elements; tela em branco diagnosticada |
| `09-template-reatividade` | 85–92 | `ref`, interpolação, `v-bind`, `v-on` | Botões mudam o estado e a tela acompanha; uso de `.value` explicado |
| `10-listas-eventos` | 93–100 | `v-for` + `:key`, `v-if`/`v-show`, `:class`, eventos | Estado vazio e restauração; `v-if` × `v-show` no Elements |
| `11-formularios-computed` | 101–108 | Formulário com validação acessível; busca e filtro com `computed` | Mensagens e `aria-invalid` corretos; filtros combinados |
| `12-watchers-ciclo-de-vida` | 109–116 | Tema salvo com `watch`; foco com `onMounted` | Tema mantido após recarregar; `computed` × `watch` justificado |
| `13-componentes-props-eventos` | 117–124 | `TarefaForm` e `TarefaItem` com props e eventos | Mesmo comportamento da etapa 12; árvore com props ↓ e eventos ↑ |
| `14-v-model-slots` | 125–132 | `AlternarTema` e `TarefaFiltros` com `v-model`; `PainelCartao` com slots | Tema e filtros por `v-model`; prop × slot explicados |

## Unidade 5 — roteamento (etapas de 40 min)

| Etapa | Slides | O que a turma monta | Evidência de conclusão |
|---|---|---|---|
| `15-rotas-spa` | 133–140 | Segunda tela trocada à mão com um `ref` e `v-if` | As duas telas funcionam; o aluno lista três coisas que quebram sem roteador |
| `16-vue-router` | 141–148 | `createRouter`, `RouterLink`, `RouterView` e estado num composable | Navegar muda o endereço com zero requisições de documento; F5 em `/resumo` funciona |
| `17-rotas-dinamicas` | 149–156 | `/tarefa/:id` com `useRoute`, rota curinga e navegação programática | `/tarefa/2` abre a tarefa 2 depois do F5; id inexistente e endereço inexistente dão mensagens diferentes |

## Unidade 6 — interação com APIs (etapas de 40 min)

Estas três etapas precisam de **dois terminais**: `npm run api` e `npm run dev`.

| Etapa | Slides | O que a turma monta | Evidência de conclusão |
|---|---|---|---|
| `18-api-primeiro-get` | 157–164 | json-server, Axios e a busca com `async`/`await` | Editar o `db.json` muda a tela; `GET /tarefas → 200` no Network |
| `19-estados-carregando-erro` | 165–172 | Carregando, com dados, vazio e falhou | Com a API desligada, a mensagem certa e o botão “Tentar de novo” |
| `20-crud-modularizacao` | 173–180 | `POST`, `PATCH`, `DELETE` e a camada `services/` | As três ações sobrevivem ao F5 |

## Unidade 7 — gerenciamento de estado (etapas de 40 min)

Também precisam de dois terminais.

| Etapa | Slides | O que a turma monta | Evidência de conclusão |
|---|---|---|---|
| `21-pinia-primeira-store` | 181–188 | `defineStore`, `createPinia`, `storeToRefs` | Tudo funciona igual; a store aparece no DevTools |
| `22-state-getters-actions` | 189–196 | Getters, `$patch` e `reiniciar()` | O `$patch` vira uma entrada na Timeline |
| `23-varias-stores` | 197–204 | Três stores por assunto e `$subscribe` | Busca e tema sobrevivem ao F5 |

## Unidade 8 — testes de frontend (etapas de 40 min)

| Etapa | Slides | O que a turma monta | Evidência de conclusão |
|---|---|---|---|
| `24-primeiro-teste` | 205–212 | Vitest configurado; testes de `validarTitulo` e `resumir`, com limites e `toThrow` | `npx vitest run` com 19 testes verdes, 14 deles de caminho de erro; a regra fora do componente |
| `25-teste-de-store` | 213–220 | `setActivePinia` por teste, `vi.mock` do service, cada action nos dois desfechos | 67 testes verdes **com o json-server desligado**; teste de falha confere mensagem **e** dados |
| `26-teste-de-componente` | 221–228 | `mount`, `flushPromises`, roteador de verdade numa view, cobertura com piso de 80% | 134 testes em ~1,6 s; `npm run test:coverage` acima do piso; nenhuma asserção usa `tela.vm` |

Estas três etapas **não precisam da API no ar**: os testes trocam o service por um dublê. A suíte
é cumulativa (19 → 67 → 134). A etapa 24 roda em `environment: 'node'`; da 25 em diante, em
`jsdom`, por causa do `localStorage`.

## Unidade 9 — build e deploy (etapas de 40 min)

| Etapa | Slides | O que a turma monta | Evidência de conclusão |
|---|---|---|---|
| `27-build` | 229–236 | `npm run build` como portão (`run-s test:ci build-only`); carregamento tardio de três telas, medido | `dist/` aberta e explicada; os dois builds comparados **com números no papel**; com teste vermelho, `dist/` não existe |
| `28-deploy` | 237–244 | `render.yaml` com `rewrite`, `.env.example` e as três saídas para a API | Rota interna respondendo **200** num servidor que não é o `vite preview`; `import.meta.env` ausente do arquivo publicado |

A etapa 28 resolve o 404 que a **etapa 16** mostrou. Publicar de verdade é **opcional**: o
obrigatório roda inteiro na sua máquina, com `node ../ferramentas/servidor-local.mjs dist --spa`.

## Como usar uma etapa

Etapas 01 a 03, 06 e 07 não têm dependências: abra o `index.html` (ou rode o script) direto da
pasta. Nas etapas 04, 05 e 08 a 28, `node_modules/` não acompanha a pasta:

```bash
cd 08-projeto-sfc
npm ci
npm run dev
```

`npm ci` instala exatamente as versões de `package-lock.json` (verificadas com Node 24 LTS e npm 11).

Nas etapas 24 a 28, os comandos do dia são `npx vitest run` (ou `npm run test:unit`, em modo
contínuo), `npm run test:coverage` a partir da 26 e `npm run build` nas 27 e 28. A primeira
execução depois do `npm ci` é bem mais lenta, porque o Vite ainda está otimizando as dependências.

## Ferramentas

`ferramentas/servidor-local.mjs` — servidor HTTP mínimo (só módulos nativos do Node) para observar
requisições no painel Network nas etapas 01, 02 e 06. Executar de dentro da pasta da etapa:

```bash
node ../ferramentas/servidor-local.mjs
```

Porta padrão 8088. Se estiver ocupada, a mensagem explica como escolher outra.

A partir da **etapa 28** ele aceita uma pasta como argumento e a opção `--spa`:

```bash
node ../ferramentas/servidor-local.mjs dist --spa
```

Sem `--spa` (o padrão), um caminho que não é arquivo recebe **404** — é o que a etapa 16 mostra.
Com `--spa`, um caminho **sem extensão** que não é arquivo recebe o `index.html` com **200**, que é
a regra de reescrita de qualquer hospedagem estática. Caminhos com extensão continuam dando 404.
