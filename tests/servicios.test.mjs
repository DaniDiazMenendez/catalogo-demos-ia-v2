import test from 'node:test';
import assert from 'node:assert/strict';
import {
  architecturePatterns,
  advance,
  caseFile,
  completeCase,
  initialState,
  patternById,
  referenceArchitecture,
  selectPattern
} from '../servicios/model.js';

function analyzedCase(patternId) {
  let state = initialState(patternId);
  for (let index = 0; index < patternById[patternId].steps.length; index += 1) {
    state = advance(state);
  }
  return state;
}

test('SRV-01 compara cuatro patrones y declara sus requisitos de operación', () => {
  assert.deepEqual(architecturePatterns.map(pattern => pattern.id), [
    'secuencial',
    'orquestador',
    'autonomos',
    'externos'
  ]);
  for (const pattern of architecturePatterns) {
    assert.ok(pattern.requirements.length >= 4);
    assert.ok(pattern.nodes.length >= 5);
    assert.ok(pattern.steps.length >= 4);
  }
  assert.match(patternById.externos.requirements.join(' '), /endpoint/);
  assert.match(referenceArchitecture.map(layer => layer.title).join(' '), /Control|Identidad/);
});

test('cada patrón registra el caso, sus handoffs y las evidencias del análisis', () => {
  for (const pattern of architecturePatterns) {
    const state = analyzedCase(pattern.id);
    assert.equal(state.patternId, pattern.id);
    assert.equal(state.index, pattern.steps.length);
    assert.equal(state.trace.length, pattern.steps.length + 1);
    assert.match(state.trace[0].detail, new RegExp(`Email recibido con foto del error ${caseFile.error}`));
    for (const [index, step] of pattern.steps.entries()) {
      assert.equal(state.trace[index + 1].actor, step.actor);
      assert.equal(state.trace[index + 1].evidence, step.evidence);
      assert.equal(state.trace[index + 1].detail, step.result);
    }
    assert.throws(() => advance(state), /ruta ya completó/);
  }
});

test('ambas salidas conservan el componente recomendado en la traza', () => {
  const analyzed = analyzedCase('orquestador');
  const remote = completeCase(analyzed, 'remote');
  const visit = completeCase(analyzed, 'visit');
  assert.equal(remote.outcome, 'remote');
  assert.match(remote.trace.at(-1).detail, /Resolución remota/);
  assert.equal(visit.outcome, 'visit');
  assert.match(visit.trace.at(-1).detail, /PSU-65/);
  assert.throws(() => completeCase(initialState(), 'remote'), /Completá la ruta/);
  assert.throws(() => completeCase(analyzed, 'unknown'), /Elegí una salida/);
  assert.throws(() => completeCase(remote, 'visit'), /ya tiene un resultado/);
});

test('seleccionar un patrón inicia su ruta y rechaza identificadores desconocidos', () => {
  const state = selectPattern('externos');
  assert.equal(state.patternId, 'externos');
  assert.equal(state.index, 0);
  assert.throws(() => initialState('no-existe'), /arquitectura disponible/);
});
