// O roteador é uma tabela: endereço → componente de tela.
// Quem lê essa tabela e desenha a tela certa é o <RouterView /> do App.vue.

import { createRouter, createWebHistory } from 'vue-router'

// A tela inicial continua com import NORMAL: ela é a primeira coisa que a
// pessoa vê, e separá-la do pacote principal só faria o navegador pedir dois
// arquivos antes de desenhar qualquer coisa.
import ListaView from '../views/ListaView.vue'

// MUDOU NESTA ETAPA: as outras telas viram `() => import(...)`.
//
// A diferença aparece no BUILD, não aqui. Com import normal, o Vite põe todas
// as telas num arquivo só: quem abre a lista baixa também o resumo, a tela de
// tarefa e a de endereço não encontrado, sem usar nenhuma delas. Com a função,
// cada tela sai num arquivo próprio, e o navegador só a pede quando a pessoa
// navega para lá.
//
// É o mesmo `import()` do JavaScript, que devolve uma promessa. O Vue Router
// aceita essa função no lugar do componente e cuida de esperar.
const router = createRouter({
  // createWebHistory usa a History API do navegador: o endereço muda sem recarregar a página.
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'lista', component: ListaView },
    { path: '/resumo', name: 'resumo', component: () => import('../views/SobreView.vue') },

    // :id é um PARÂMETRO: casa com /tarefa/1, /tarefa/42, /tarefa/abc.
    // O que vier ali chega em route.params.id — sempre como texto.
    { path: '/tarefa/:id', name: 'tarefa', component: () => import('../views/TarefaView.vue') },

    // Curinga: tem de ser a ÚLTIMA regra, porque a primeira que casa vence.
    {
      path: '/:caminho(.*)*',
      name: 'nao-encontrada',
      component: () => import('../views/NaoEncontradaView.vue'),
    },
  ],
})

export default router
