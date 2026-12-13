// Regras de tarefa que não dependem de tela nem de servidor.
//
// Por que este arquivo existe? Porque a validação estava DENTRO do
// TarefaForm.vue, e de lá não dava para testá-la sem montar o componente,
// achar o campo, digitar e ler a mensagem. Muito trabalho para checar uma
// regra de texto.
//
// Esta é a primeira lição da unidade de testes, e ela é sobre DESENHO:
// código fácil de testar é código com as responsabilidades separadas.
// Não mudamos nada para "ficar testável" — tiramos daqui o que nunca foi
// do componente.

export const TITULO_MAXIMO = 80

// Guarda de tipo. Sem ela, validarTitulo(123) devolveria '' — ou seja,
// "título válido" —, porque 123 não tem .length, e `undefined > 80` é false.
// Falha em silêncio é pior que erro: o erro aparece, o silêncio não.
function exigirTexto(valor) {
  if (typeof valor !== 'string') {
    throw new TypeError(`Título deve ser texto, recebeu ${typeof valor}.`)
  }
}

/**
 * Devolve a mensagem de erro do título, ou '' quando o título é aceitável.
 *
 * @param {string} titulo texto digitado, já sem espaços nas pontas
 * @param {string[]} titulosExistentes títulos já cadastrados
 * @returns {string} mensagem para a pessoa, ou '' se estiver tudo bem
 */
export function validarTitulo(titulo, titulosExistentes = []) {
  exigirTexto(titulo)

  if (titulo === '') return 'Escreva um título para a tarefa.'
  if (titulo.length > TITULO_MAXIMO) return `Use no máximo ${TITULO_MAXIMO} caracteres.`

  const repetido = titulosExistentes.some(
    (existente) => existente.toLowerCase() === titulo.toLowerCase(),
  )
  if (repetido) return 'Já existe uma tarefa com esse título.'

  return ''
}

/**
 * Conta as tarefas por situação. Derivado, nunca guardado:
 * se dá para calcular a partir da lista, não se guarda um contador.
 *
 * @param {{ concluida?: boolean }[]} tarefas
 * @returns {{ total: number, concluidas: number, pendentes: number }}
 */
export function resumir(tarefas) {
  if (!Array.isArray(tarefas)) {
    throw new TypeError(`resumir espera um array, recebeu ${typeof tarefas}.`)
  }

  const concluidas = tarefas.filter((tarefa) => tarefa.concluida === true).length
  return {
    total: tarefas.length,
    concluidas,
    pendentes: tarefas.length - concluidas,
  }
}
