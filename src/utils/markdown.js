const fila = (...celdas) => `| ${celdas.join(' | ')} |`

export function tabla(encabezados, filas) {
  return [
    fila(...encabezados),
    fila(...encabezados.map(() => '---')),
    ...filas.map((celdas) => fila(...celdas))
  ].join('\n')
}
