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

      // 'jsdom' a partir desta etapa: a store de filtros lê o localStorage,
      // que não existe no Node. O jsdom é uma implementação do DOM em
      // JavaScript — document, window e localStorage de mentira, bons o
      // bastante para teste e muito mais rápidos que abrir um navegador.
      //
      // O preço: cada arquivo de teste monta o próprio ambiente, então os
      // testes ficam mais lentos que os da etapa 24. Use 'node' onde o DOM
      // não for necessário.
      environment: 'jsdom',

      root: fileURLToPath(new URL('./', import.meta.url)),

      // Cobertura: quanto do código foi EXECUTADO pelos testes.
      // Não é quanto do código está correto — um teste que roda a função e
      // não compara nada aumenta a cobertura e não aumenta a confiança.
      // Serve para achar o que ninguém olhou, não para dar nota.
      coverage: {
        provider: 'v8',
        include: ['src/**/*.{js,vue}'],
        // main.js só liga as peças; testá-lo seria testar o Vue.
        exclude: ['src/**/__tests__/**', 'src/main.js'],
        // O piso. Abaixo disto o comando falha, e é de propósito:
        // esteira automatizada não discute, ela reprova.
        thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
      },
    },
  }),
)
