const TITULO_MAXIMO = 80

// A MESMA função, sem a guarda de tipo.
function validarTitulo(titulo, titulosExistentes = []) {
  if (titulo === '') return 'Escreva um título para a tarefa.'
  if (titulo.length > TITULO_MAXIMO) return `Use no máximo ${TITULO_MAXIMO} caracteres.`
  const repetido = titulosExistentes.some((e) => e.toLowerCase() === titulo.toLowerCase())
  if (repetido) return 'Já existe uma tarefa com esse título.'
  return ''
}

for (const entrada of [123, null, undefined, { titulo: 'x' }, [], true]) {
  let resultado
  try {
    resultado = JSON.stringify(validarTitulo(entrada))
  } catch (erro) {
    resultado = `${erro.constructor.name}: ${erro.message}`
  }
  const rotulo = String(JSON.stringify(entrada)).padEnd(16)
  console.log(`validarTitulo(${rotulo}) -> ${resultado}`)
}

console.log()
console.log('E a conversão, que é a outra metade do problema:')
console.log(`Number('abc')        -> ${Number('abc')}`)
console.log(`Number('abc') > 80   -> ${Number('abc') > 80}`)
console.log(`Number('abc') < 80   -> ${Number('abc') < 80}`)
console.log(`'2' + 3              -> ${JSON.stringify('2' + 3)}`)
