# Módulos 2 a 9 — pacote didático: slides e construção guiada

Material de acompanhamento dos Módulos 2 a 9 (ambientes de desenvolvimento, ferramentas e
dependências) e 3 (linguagens e frameworks frontend, com foco no Vue). A Todo List é o exemplo
contínuo: uma página HTML, dados no Node, uma pasta com dependências, um projeto Vue e, no Módulo 3,
o Vue parte por parte — reatividade, diretivas, formulários, `computed`, `watch`, componentes,
`v-model` e slots. Nas Unidades 5 a 9, a mesma aplicação ganha rotas, API, estado com Pinia,
testes e, por fim, build e publicação.

## Comece por aqui

| Para… | Abra |
|---|---|
| Acompanhar os slides | `slides/index.html` no navegador (funciona offline, direto do disco) |
| Construção guiada | `etapas/README.md` |
| Preparar o ambiente | `materiais/roteiro-de-instalacao.md` |
| Estudar o Módulo 3 por competência | `materiais/mapa-dev-frontend-modulo-3.md` |
| Revisão e avaliação | `materiais/exercicios-revisados.md`, `materiais/exercicios-revisados-modulo-3.md` e `materiais/avaliacao.md` |

Atalhos nos slides: <kbd>→</kbd>/<kbd>←</kbd> navegam,
<kbd>L</kbd> abre o modo leitura (todos os slides em sequência), <kbd>T</kbd> alterna o tema,
<kbd>?</kbd> mostra a ajuda.

## Estrutura

```text
modulo-2/
  slides/        244 slides: Módulo 2 em 5 blocos (1–60), Módulo 3 em 9 etapas (61–132),
                 as Unidades 5 a 8 em 3 etapas cada (133–228) e a Unidade 9 em 2 (229–244)
    capturas/    telas, saídas de terminal, registros do navegador e diffs
  etapas/        28 etapas numeradas: 01–05 (Módulo 2), 06–14 (Módulo 3), 15–17 (rotas),
                 18–20 (APIs), 21–23 (estado), 24–26 (testes) e 27–28 (build e deploy)
  materiais/     instalação, registro de investigação com IA, exercícios revisados, rubricas
```

## Os dois módulos

| Módulo | Slides | Formato | Etapas |
|---|---|---|---|
| 2 | 1–60 | 5 blocos de 100 minutos | `01` a `05` |
| 3 | 61–132 | 9 etapas de 40 minutos: conhecer, executar, entender, pesquisar | `06` a `14` |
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
