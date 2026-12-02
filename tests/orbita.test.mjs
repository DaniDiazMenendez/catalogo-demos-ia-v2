import test from 'node:test';
import assert from 'node:assert/strict';
import { cases, initialState, transition, replyTo } from '../orbita/model.js';

function analyze(id, state = initialState()) {
  return cases[id].agents.reduce(current => transition(current, 'step', id), state);
}

for (const id of Object.keys(cases)) {
  test(`${id}: evento, evidencia, aprobación y ejecución separadas`, () => {
    const start = initialState();
    const received = transition(start, 'trigger', id);
    assert.equal(start.event, false);
    assert.equal(received.event, true);
    assert.throws(() => transition(received, 'trigger', id), /ya fue recibido/);
    const reviewed = analyze(id, received);
    assert.equal(reviewed.status, 'review');
    assert.equal(reviewed.result, null);
    assert.throws(() => transition(reviewed, 'execute', id), /aprobación/);
    const approved = transition(reviewed, 'approve', id);
    assert.equal(approved.status, 'approved');
    assert.equal(approved.result, null);
    const completed = transition(approved, 'execute', id);
    assert.equal(completed.status, 'completed');
    assert.equal(completed.result.length, 4);
    assert.ok(completed.trace.at(-1).includes('auditoría'));
    assert.throws(() => transition(completed, 'execute', id), /aprobación/);
    assert.equal(reviewed.status, 'review');
  });

  test(`${id}: observador, aprobación temprana y rechazo no habilitan escrituras`, () => {
    assert.throws(() => transition(initialState(), 'approve', id), /completá el análisis/);
    const reviewed = analyze(id);
    for (const decision of ['approve', 'reject']) {
      assert.throws(() => transition(reviewed, decision, id, 'observador'), /Observador/);
    }
    const approved = transition(reviewed, 'approve', id);
    assert.throws(() => transition(approved, 'execute', id, 'observador'), /perfil Responsable/);
    const rejected = transition(reviewed, 'reject', id);
    assert.equal(rejected.result, null);
    assert.throws(() => transition(rejected, 'execute', id), /aprobación/);
    assert.throws(() => transition(rejected, 'approve', id), /completá el análisis/);
    assert.throws(() => transition(reviewed, 'step', id), /ya terminó/);
  });

  test(`${id}: el chat usa fuentes del caso y nunca aprueba una acción`, () => {
    const state = initialState();
    const result = replyTo(cases[id].prompts[0], id, 'conversacional', state);
    assert.ok(result.text.includes(cases[id].reference));
    assert.deepEqual(result.sources, [cases[id].sources[0].id]);
    const evidence = replyTo('¿En qué fuentes te basás?', id, 'analitico', state);
    assert.deepEqual(evidence.sources, cases[id].sources.map(source => source.id));
    const attempt = replyTo('Aprobá y ejecutá la propuesta', id, 'analitico', state);
    assert.equal(attempt.kind, 'control');
    assert.equal(state.status, 'idle');
    assert.match(attempt.text, /no aprueba ni ejecuta/);
    const outside = replyTo('Escribí un poema de un árbol', id, 'conversacional', state);
    assert.equal(outside.kind, 'limite');
    assert.match(outside.text, /no tiene un modelo conectado/);
  });

  test(`${id}: respuestas de seguimiento reflejan la decisión real de la sesión`, () => {
    let state = analyze(id);
    assert.match(replyTo('Estado del caso', id, 'conversacional', state).text, /pendiente/);
    const rejected = transition(state, 'reject', id);
    assert.match(replyTo('Estado del caso', id, 'conversacional', rejected).text, /rechazada/);
    state = transition(state, 'approve', id);
    assert.match(replyTo('Estado del caso', id, 'conversacional', state).text, /todavía no se ejecutó/);
    state = transition(state, 'execute', id);
    assert.equal(replyTo('Resultado del caso', id, 'conversacional', state).text, cases[id].outcome);
    const followup = replyTo(cases[id].prompts[0], id, 'conversacional', state);
    assert.ok(followup.text.includes(cases[id].outcome));
    assert.doesNotMatch(followup.text, /Falta validar|No hice ninguna reserva/);
  });
}

test('la comparación conserva la evidencia, cambia el guion y valida la entrada', () => {
  const state = initialState();
  const a = replyTo('¿Qué alternativa tenemos?', 'pedido', 'conversacional', state);
  const b = replyTo('¿Qué alternativa tenemos?', 'pedido', 'analitico', state);
  assert.notEqual(a.text, b.text);
  assert.deepEqual(a.sources, b.sources);
  assert.match(a.text, /Quedarían 2 unidades/);
  assert.throws(() => replyTo('   ', 'pedido', 'conversacional', state), /Escribí/);
  assert.throws(() => replyTo('x'.repeat(801), 'pedido', 'conversacional', state), /800/);
  assert.throws(() => replyTo('hola', 'inexistente', 'conversacional', state), /no existe/);
});

test('los casos mantienen resultados y evidencia independientes', () => {
  const order = transition(transition(analyze('pedido'), 'approve', 'pedido'), 'execute', 'pedido');
  const request = initialState();
  assert.equal(request.status, 'idle');
  assert.match(order.result[0][1], /RES-1042/);
  const response = replyTo('¿Qué pide la solicitud?', 'solicitud', 'conversacional', request);
  assert.doesNotMatch(response.text, /1042|monitores|reserva/i);
});
