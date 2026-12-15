import test from 'node:test';
import assert from 'node:assert/strict';
import { agentSteps, completeCase, initialState, advance, outcomes } from '../servicios/model.js';

function analyzedCase() {
  let state = initialState();
  for (let index = 0; index < agentSteps.length; index += 1) state = advance(state);
  return state;
}

test('SRV-01 completa el análisis con los tres agentes y conserva la traza', () => {
  const state = analyzedCase();
  assert.equal(state.step, 3);
  assert.equal(state.trace.length, 4);
  assert.match(state.trace[0].detail, /Email recibido con foto/);
  assert.match(state.trace[1].detail, /Clasificación/);
  assert.match(state.trace[2].detail, /KB-284/);
  assert.match(state.trace[3].detail, /Cobertura vigente/);
  assert.throws(() => advance(state), /ya completaron/);
});

test('ambas salidas conservan el componente recomendado en el registro', () => {
  const analyzed = analyzedCase();
  const remote = completeCase(analyzed, 'remote');
  const visit = completeCase(analyzed, 'visit');
  assert.equal(remote.outcome, 'remote');
  assert.match(remote.trace.at(-1).detail, /Resolución remota/);
  assert.equal(visit.outcome, 'visit');
  assert.match(visit.trace.at(-1).detail, /PSU-65/);
  assert.throws(() => completeCase(initialState(), 'remote'), /Completá la validación/);
  assert.throws(() => completeCase(analyzed, 'unknown'), /Elegí una acción/);
  assert.throws(() => completeCase(remote, 'visit'), /ya tiene un resultado/);
});
