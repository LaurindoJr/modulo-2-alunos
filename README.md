# Módulos 2 a 9 — pacote didático: slides e construção guiada

Material de acompanhamento dos Módulos 2 a 9. Uma única aplicação, a Todo List, atravessa o curso
inteiro, do arquivo HTML à pasta publicada:

- **Módulo 2** — ambiente, ferramentas e dependências: uma página HTML, dados no Node, uma pasta
  com dependências e o primeiro projeto Vue.
- **Módulo 3** — o Vue parte por parte: reatividade, diretivas, formulários, `computed`, `watch`,
  componentes, `v-model` e slots.
- **Unidades 5 a 9** — a mesma aplicação ganha rotas (5), dados de uma API (6), estado com Pinia
  (7), testes (8) e, por fim, build e publicação (9).

## Comece por aqui

| Para… | Abra |
|---|---|
| Preparar o ambiente (antes da primeira aula) | `materiais/roteiro-de-instalacao.md` |
| Acompanhar os slides | `slides/index.html` no navegador (funciona offline, direto do disco) |
| Saber o que cada etapa monta e quando ela está concluída | `etapas/README.md` e o `README.md` de cada etapa |
| Estudar por competência | `materiais/mapa-dev-frontend-modulo-3.md` |
| Registrar uma consulta à IA | `materiais/registro-de-investigacao-ia.md` |
| Revisão e avaliação | `materiais/exercicios-revisados.md`, `materiais/exercicios-revisados-modulo-3.md` e `materiais/avaliacao.md` |

Atalhos nos slides: <kbd>→</kbd>/<kbd>←</kbd> navegam,
<kbd>L</kbd> abre o modo leitura (todos os slides em sequência), <kbd>T</kbd> alterna o tema,
<kbd>?</kbd> mostra a ajuda.

## Como rodar uma etapa

Cada pasta de `etapas/` é um estado completo e independente da aplicação: quem perdeu uma aula
continua a partir da pasta seguinte. `node_modules/` não vem no pacote — `npm ci` instala as
versões exatas do `package-lock.json`.

| Etapas | Como rodar |
|---|---|
| `01`, `02`, `06`, `07` | Sem instalação: abra o `index.html`. Para ver as requisições no Network (01, 02 e 06): `node ../ferramentas/servidor-local.mjs` de dentro da pasta |
| `03` | Sem instalação: `node tarefas.js` e os outros comandos do `README.md` da etapa |
| `04` | `npm ci` e `npm start` |
| `05`, `08` a `17` | `npm ci` e `npm run dev` |
| `18` a `23` | `npm ci` e **dois terminais**: `npm run api` (a API, na porta 3000) e `npm run dev` |
| `24` a `26` | `npm ci` e `npx vitest run` (ou `npm run test:unit`, em modo contínuo); na 26, também `npm run test:coverage`. Os testes **não** precisam da API no ar |
| `27` e `28` | `npm ci` e `npm run build` (roda os testes antes e só gera `dist/` se todos passarem); na 28, `node ../ferramentas/servidor-local.mjs dist --spa` |

Exemplo, numa etapa com API:

```bash
cd etapas/18-api-primeiro-get
npm ci
npm run api    # terminal 1: a API em http://localhost:3000
npm run dev    # terminal 2: a aplicação
```

## Estrutura

```text
modulo-2-alunos/
  slides/        244 slides: Módulo 2 em 5 blocos (1–60), Módulo 3 em 9 etapas (61–132),
                 as Unidades 5 a 8 em 3 etapas cada (133–228) e a Unidade 9 em 2 (229–244)
    capturas/    telas, saídas de terminal, registros do navegador e diffs
  etapas/        28 etapas numeradas: 01–05 (Módulo 2), 06–14 (Módulo 3), 15–17 (rotas),
                 18–20 (APIs), 21–23 (estado), 24–26 (testes) e 27–28 (build e deploy)
    ferramentas/ servidor local para observar requisições e testar a publicação
  materiais/     instalação, registro de investigação com IA, exercícios revisados, rubricas
```

## Módulos e unidades

| Parte | Slides | Formato | Etapas |
|---|---|---|---|
| Módulo 2 | 1–60 | 5 blocos de 100 minutos | `01` a `05` |
| Módulo 3 | 61–132 | 9 etapas de 40 minutos: conhecer, executar, entender, pesquisar | `06` a `14` |
| Unidade 5 | 133–156 | 3 etapas de 40 minutos, mesmo formato | `15` a `17` |
| Unidade 6 | 157–180 | 3 etapas de 40 minutos, mesmo formato | `18` a `20` |
| Unidade 7 | 181–204 | 3 etapas de 40 minutos, mesmo formato | `21` a `23` |
| Unidade 8 | 205–228 | 3 etapas de 40 minutos, mesmo formato | `24` a `26` |
| Unidade 9 | 229–244 | 2 etapas de 40 minutos, mesmo formato | `27` e `28` |

Os slides alternam demonstração, previsão, explicação, prática, consulta à IA e verificação sem
IA; cada um indica o tipo de atividade e o tempo previsto.

## Versões verificadas (macOS, Linux e Windows)

Node.js 24 LTS · npm 11 · create-vue 3.24 · Vue 3.5 · Vite 8 · ESLint 10 · Vitest 4.1.
As versões exatas de cada etapa estão nos `package-lock.json`.
