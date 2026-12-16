import examenData from '../data/examen_parcial2.json' with { type: 'json' }

export const { metadata, ejercicio, examenes } = examenData

export const obtenerExamenParcial2 = (id) => examenes.find((ex) => ex.id === Number(id)) ?? null

const punto = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2]
const magnitud = (u) => Math.sqrt(punto(u, u))
const cruz = (u, v) => [
  u[1] * v[2] - u[2] * v[1],
  u[2] * v[0] - u[0] * v[2],
  u[0] * v[1] - u[1] * v[0]
]

export function resolverParcial2(A, B) {
  const diferencia = B.map((b, i) => b - A[i])
  const AxB = cruz(A, B)
  const magA = magnitud(A)
  const magB = magnitud(B)
  const productoPunto = punto(A, B)
  const magnitudCruz = magnitud(AxB)
  return {
    diferencia,
    distancia: magnitud(diferencia),
    cruz: AxB,
    cruzInversa: AxB.map((c) => -c || 0), // `|| 0` evita mostrar -0
    magnitudCruz,
    punto: productoPunto,
    magA,
    magB,
    anguloGrados: (Math.acos(productoPunto / (magA * magB)) * 180) / Math.PI,
    area: magnitudCruz / 2
  }
}
