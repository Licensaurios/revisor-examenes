import './style.css'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import { initSelectExamen } from './ui/selectExamen.js'
import { formatear } from './utils/examenes.js'
import { tabla } from './utils/markdown.js'
import { ejercicio, examenes, obtenerExamenParcial2, resolverParcial2 } from './utils/parcial2.js'

const select = document.getElementById('examen-id')
const status = document.getElementById('status')

const vec = (v) => `(${v.join(', ')})`
const vecFmt = (v) => `(${v.map(formatear).join(', ')})`
// Los negativos van entre paréntesis para que la sustitución se lea como en el pizarrón.
const n = (x) => (x < 0 ? `(${x})` : String(x))
const fila = (v) => v.map((c) => String(c).padStart(4)).join('')
const sumaCuadrados = (v) => v.map((c) => `${n(c)}²`).join(' + ')
const cuadrados = (v) => v.map((c) => c * c)
const suma = (v) => v.reduce((t, c) => t + c, 0)
const pregunta = (inciso) => ejercicio.incisos.find((i) => i.inciso === inciso)

function incisoA(A, B, r) {
  const d = r.diferencia
  const c = cuadrados(d)
  return [
    `## a) ${pregunta('a').pregunta}`,
    [
      `1. Fórmula: ${pregunta('a').formula}`,
      `2. Restar componente a componente: B − A = (${B[0]} − ${n(A[0])}, ${B[1]} − ${n(A[1])}, ${B[2]} − ${n(A[2])}) = ${vec(d)}`,
      `3. Elevar al cuadrado y sumar: ${sumaCuadrados(d)} = ${c.join(' + ')} = ${suma(c)}`,
      `4. Sacar raíz cuadrada: d = √${suma(c)} = **${formatear(r.distancia)}**`
    ].join('\n')
  ].join('\n\n')
}

function incisoB(A, B, r) {
  const [ax, ay, az] = A
  const [bx, by, bz] = B
  const [cx, cy, cz] = r.cruz
  return [
    `## b) ${pregunta('b').pregunta}`,
    [
      '1. El vector perpendicular a A y B es su producto cruz, calculado con el determinante:',
      '',
      '   ```',
      `   |${fila(['i', 'j', 'k'])} |`,
      `   |${fila(A)} |`,
      `   |${fila(B)} |`,
      '   ```',
      `2. Componente i: (${ay})(${bz}) − (${az})(${by}) = ${ay * bz} − ${n(az * by)} = ${cx}`,
      `3. Componente j: (${az})(${bx}) − (${ax})(${bz}) = ${az * bx} − ${n(ax * bz)} = ${cy}`,
      `4. Componente k: (${ax})(${by}) − (${ay})(${bx}) = ${ax * by} − ${n(ay * bx)} = ${cz}`,
      `5. Resultado: A × B = **${vec(r.cruz)}**, es decir ${cx}i ${cy < 0 ? '−' : '+'} ${Math.abs(cy)}j ${cz < 0 ? '−' : '+'} ${Math.abs(cz)}k`,
      `6. Comprobación (debe dar 0): (A × B)·A = ${r.cruz.map((c, i) => `${n(c)}(${A[i]})`).join(' + ')} = ${suma(r.cruz.map((c, i) => c * A[i]))}; ` +
        `(A × B)·B = ${r.cruz.map((c, i) => `${n(c)}(${B[i]})`).join(' + ')} = ${suma(r.cruz.map((c, i) => c * B[i]))}`,
      `7. También se acepta B × A = ${vec(r.cruzInversa)}: mismo vector con sentido opuesto.`
    ].join('\n')
  ].join('\n\n')
}

function incisoC(A, B, r) {
  const productos = A.map((a, i) => a * B[i])
  return [
    `## c) ${pregunta('c').pregunta}`,
    [
      `1. Fórmula: ${pregunta('c').formula}`,
      `2. Producto punto: A·B = ${A.map((a, i) => `(${a})(${B[i]})`).join(' + ')} = ${productos.join(' + ')} = ${r.punto}`,
      `3. Magnitud de A: |A| = √(${sumaCuadrados(A)}) = √${suma(cuadrados(A))} = ${formatear(r.magA)}`,
      `4. Magnitud de B: |B| = √(${sumaCuadrados(B)}) = √${suma(cuadrados(B))} = ${formatear(r.magB)}`,
      `5. Coseno del ángulo: cos θ = ${r.punto} / (${formatear(r.magA)} × ${formatear(r.magB)}) = ${(r.punto / (r.magA * r.magB)).toFixed(4)}`,
      `6. Ángulo: θ = arccos(${(r.punto / (r.magA * r.magB)).toFixed(4)}) = **${formatear(r.anguloGrados)}°**`
    ].join('\n')
  ].join('\n\n')
}

function incisoD(r) {
  const c = cuadrados(r.cruz)
  return [
    `## d) ${pregunta('d').pregunta}`,
    [
      `1. Fórmula: ${pregunta('d').formula} — ${pregunta('d').nota}`,
      `2. Usar el vector del inciso b): A × B = ${vec(r.cruz)}`,
      `3. Magnitud: |A × B| = √(${sumaCuadrados(r.cruz)}) = √(${c.join(' + ')}) = √${suma(c)} = ${formatear(r.magnitudCruz)}`,
      `4. Dividir entre 2: Área = ${formatear(r.magnitudCruz)} / 2 = **${formatear(r.area)}**`
    ].join('\n')
  ].join('\n\n')
}

function generarReporte(examen) {
  const { DL1: A, DL2: B } = examen
  const r = resolverParcial2(A, B)

  return [
    `# Solución del examen · ${examen.tipo}`,
    [`- **DL1 (A):** ${vec(A)}`, `- **DL2 (B):** ${vec(B)}`, `- ${ejercicio.interpretacion}.`].join('\n'),
    incisoA(A, B, r),
    incisoB(A, B, r),
    incisoC(A, B, r),
    incisoD(r),
    '## Resumen de respuestas (con 2 decimales)',
    tabla(
      ['Inciso', 'Respuesta correcta'],
      [
        ['a) Distancia', formatear(r.distancia)],
        ['b) Vector perpendicular', `A × B = ${vecFmt(r.cruz)} o B × A = ${vecFmt(r.cruzInversa)}`],
        ['c) Ángulo', `${formatear(r.anguloGrados)}°`],
        ['d) Área del triángulo', formatear(r.area)]
      ]
    ),
    // 'El examen no indica unidades.'
  ].join('\n\n')
}

function mostrar() {
  const examen = obtenerExamenParcial2(select.value)
  if (!examen) return
  status.innerHTML = DOMPurify.sanitize(marked.parse(generarReporte(examen)))
  status.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// Las opciones salen del JSON; se agregan antes de initSelectExamen, que construye el menú desde el <select>.
for (const ex of examenes) {
  select.add(new Option(`${ex.tipo} · DL1 ${vec(ex.DL1)}, DL2 ${vec(ex.DL2)}`, ex.id))
}
select.addEventListener('change', mostrar)
initSelectExamen()
