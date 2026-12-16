import { test } from 'node:test'
import assert from 'node:assert/strict'
import { examenes, resolverParcial2 } from './parcial2.js'

for (const { tipo, DL1, DL2, respuestas_esperadas: e } of examenes) {
  test(`${tipo}: el cálculo coincide con las respuestas del JSON`, () => {
    const r = resolverParcial2(DL1, DL2)
    assert.equal(r.distancia, e.distancia)
    assert.deepEqual(r.cruz, e.vector_perpendicular)
    assert.deepEqual(r.cruzInversa, e.vector_perpendicular.map((c) => -c || 0))
    assert.ok(Math.abs(r.anguloGrados - e.angulo_grados) < 1e-9)
    assert.equal(r.area, e.area)
  })
}
