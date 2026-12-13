// Configuração do Vitest, separada da do Vite.
//
// Por que um arquivo só para isso? Porque são duas ferramentas com propósitos
// diferentes: o vite.config.js descreve como SERVIR e CONSTRUIR a aplicação;
// este descreve como EXECUTAR os testes. O Vitest lê os dois e junta —
// por isso os testes entendem os mesmos imports e os mesmos plugins.
//
// mergeConfig faz essa junção de forma explícita, em vez de repetirmos aqui
// os plugins e os atalhos de import do vite.config.js.

import { fileURLToPath } from 'node:url'
import { defineConfig, mergeConfig } from 'vitest/config'

// Com a extensão: sem ela, o Vite avisa que o caminho não vai funcionar
// quando o carregador nativo de configuração virar o padrão.
import viteConfig from './vite.config.js'

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      // Onde procurar: qualquer .spec.js dentro de src/.
      include: ['src/**/*.spec.js'],

      // 'node' porque nesta etapa os testes são de funções puras: não há
      // document, não há window, não há componente montado. A etapa 25 troca
      // isto por 'jsdom', quando o localStorage entrar na história.
      environment: 'node',

      root: fileURLToPath(new URL('./', import.meta.url)),
    },
  }),
)
