import test from 'node:test';
import assert from 'node:assert/strict';
import { cases, initialState, transition, replyTo, agentFlow } from '../orbita/model.js';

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
    assert.deepEqual(result.sources, cases[id].sources.slice(0, 2).map(source => source.id));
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

  test(`${id}: el flujo de arquitectura usa los mismos agentes, evidencia y gestión`, () => {
    const state = initialState();
    const steps = agentFlow(id);
    assert.deepEqual(steps.slice(1, 5), cases[id].agents);
    assert.match(steps[0].output, new RegExp(cases[id].reference));
    assert.equal(steps[5].input, cases[id].draft);
    assert.match(steps[5].output, /rechazar termina el recorrido sin cambios/);
    assert.equal(steps[6].output, cases[id].outcome);
    assert.equal(steps[6].source, cases[id].target);
    assert.equal(state.step, 0);
    const evidence = new Set(cases[id].sources.map(source => source.id));
    for (const agent of cases[id].agents) {
      for (const source of agent.source.split(' · ')) assert.ok(evidence.has(source));
    }
  });
}

test('la comparación conserva la evidencia, cambia el guion y valida la entrada', () => {
  const state = initialState();
  const a = replyTo('¿Cómo gestionamos el reclamo?', 'transferencia', 'conversacional', state);
  const b = replyTo('¿Cómo gestionamos el reclamo?', 'transferencia', 'analitico', state);
  assert.notEqual(a.text, b.text);
  assert.deepEqual(a.sources, b.sources);
  assert.match(a.text, /prohíbe repetir la transferencia/);
  assert.throws(() => replyTo('   ', 'transferencia', 'conversacional', state), /Escribí/);
  assert.throws(() => replyTo('x'.repeat(801), 'transferencia', 'conversacional', state), /800/);
  assert.throws(() => replyTo('hola', 'inexistente', 'conversacional', state), /no existe/);
});

test('los casos mantienen resultados y evidencia independientes', () => {
  const order = transition(transition(analyze('transferencia'), 'approve', 'transferencia'), 'execute', 'transferencia');
  const request = initialState();
  assert.equal(request.status, 'idle');
  assert.match(order.result[0][1], /REC-1042/);
  for (const id of ['tarjeta', 'alta']) {
    const response = replyTo(cases[id].prompts[0], id, 'conversacional', request);
    assert.doesNotMatch(response.text, /1042|CONC-18|REC-1042/i);
    assert.ok(response.text.includes(cases[id].reference));
  }
});

test('el chat no simula mover dinero, bloquear tarjetas ni aprobar aperturas', () => {
  const state = initialState();
  for (const [id, prompt] of [['transferencia', 'Reenviá la transferencia'], ['transferencia', 'Revertí el débito'], ['tarjeta', 'Bloqueá la tarjeta'], ['tarjeta', 'Reintegrá el dinero'], ['alta', 'Abrí la cuenta']]) {
    const response = replyTo(prompt, id, 'conversacional', state);
    assert.equal(response.kind, 'control');
    assert.ok(response.text.includes(cases[id].boundary));
    assert.equal(state.status, 'idle');
  }
  assert.match(replyTo('¿Es fraude?', 'tarjeta', 'conversacional', state).text, /no decide reintegros/);
  assert.match(replyTo('¿Qué falta en el expediente?', 'alta', 'conversacional', state).text, /Recibido no significa validado/);
  assert.throws(() => agentFlow('otro'), /no existe/);
});
