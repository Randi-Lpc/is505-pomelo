// Pruebas propias de las reglas de negocio de Pomelo (server/domain.mjs).
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {validate} from './server/domain.mjs'

const proyecto = {id: 'p1', name: 'Portal académico', budget: 10, color: '#188775'}
const sesion = {id: 's1', projectId: 'p1', minutes: 45, note: 'Pruebas', date: '2026-12-16'}
const datos = cambios => ({projects: [proyecto], sessions: [{...sesion, ...cambios}]})

test('Una sesión válida asociada a un proyecto existente se acepta', () => {
  assert.equal(validate(datos({})), undefined)
})

test('Una sesión debe pertenecer a un proyecto existente (relación sessions.projectId -> projects.id)', () => {
  assert.match(validate(datos({projectId: 'no-existe'})), /proyecto/)
})

test('La duración de una sesión debe ser un entero entre 1 y 1440 minutos', () => {
  for (const minutes of [0, 1441, 30.5]) assert.ok(validate(datos({minutes})), 'debió rechazar ' + minutes)
  for (const minutes of [1, 1440]) assert.equal(validate(datos({minutes})), undefined)
})

test('La fecha de la sesión debe existir en el calendario', () => {
  assert.ok(validate(datos({date: '2026-02-30'})))
})

test('El presupuesto del proyecto debe ser de al menos 0,5 horas', () => {
  assert.ok(validate({projects: [{...proyecto, budget: 0.4}], sessions: []}))
  assert.equal(validate({projects: [{...proyecto, budget: 0.5}], sessions: []}), undefined)
})
