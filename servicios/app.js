import { agentSteps, advance, caseFile, completeCase, initialState, outcomes } from './model.js';

const root = document.querySelector('#experience');
let state = initialState();

function render() {
  const completedSteps = agentSteps.slice(0, state.step);
  const currentStep = agentSteps[state.step];
  const outcome = state.outcome ? outcomes[state.outcome] : null;

  root.innerHTML = `
    <section class="ticket" aria-labelledby="ticket-heading">
      <div class="section-heading"><div><p class="eyebrow">SOLICITUD ENTRANTE · ${caseFile.ticket}</p><h2 id="ticket-heading">${caseFile.subject}</h2></div><span class="priority">Prioridad alta</span></div>
      <p class="customer">${caseFile.customer} <span>·</span> Email recibido</p>
      <p class="email-copy">${caseFile.message}</p>
      <div class="attachment"><img src="error-equipo.svg" alt="Foto simulada de la pantalla del equipo con código de error E-104"><div><strong>error-estacion.jpg</strong><span>Foto adjunta · fixture local</span></div><span class="error-code">${caseFile.error}</span></div>
    </section>

    <div class="journey" aria-label="Flujo de atención">
      ${['Clasificar', 'Buscar solución', 'Validar SLA', 'Resolver o agendar'].map((label, index) => `<div class="journey-step ${index < state.step || outcome && index === 3 ? 'done' : index === state.step && !outcome ? 'current' : ''}"><span>${index < state.step || outcome && index === 3 ? '✓' : index + 1}</span>${label}</div>`).join('')}
    </div>

    <section class="work-card">
      ${!outcome && currentStep ? `
        <div class="section-heading"><div><p class="eyebrow">PASO ${state.step + 1} DE ${agentSteps.length}</p><h2>${currentStep.agent}</h2></div><span class="agent-mark" aria-hidden="true">${state.step + 1}</span></div>
        <p class="agent-role">${currentStep.role}</p>
        ${state.step > 0 ? `<div class="completed-summary"><strong>Resultado anterior · ${completedSteps.at(-1).agent}</strong><p>${completedSteps.at(-1).output}</p><span>Fuente: ${completedSteps.at(-1).evidence}</span></div>` : ''}
        <p class="next-hint">La ejecución es un recorrido local con datos de ejemplo. No consulta sistemas reales.</p>
        <button class="primary" data-action="advance">${state.step === 0 ? 'Iniciar clasificación' : 'Continuar con el siguiente agente'} <span aria-hidden="true">→</span></button>
      ` : !outcome ? `
        <div class="section-heading"><div><p class="eyebrow">ANÁLISIS COMPLETO</p><h2>Elegí cómo continuar</h2></div><span class="ready">SLA validado</span></div>
        <p class="agent-role">El equipo encontró el procedimiento y verificó la cobertura. Elegí la salida para este caso ficticio.</p>
        <div class="outcome-options">
          ${Object.entries(outcomes).map(([id, option]) => `<button class="outcome-option" data-action="complete" data-outcome="${id}"><strong>${option.label}</strong><span>${id === 'remote' ? 'Seguir el diagnóstico guiado y confirmar la recuperación.' : `Preparar visita con el repuesto ${caseFile.part}.`}</span><b aria-hidden="true">→</b></button>`).join('')}
        </div>
      ` : `
        <div class="section-heading"><div><p class="eyebrow">CASO COMPLETADO · ${caseFile.id}</p><h2>${outcome.title}</h2></div><span class="ready">Traza disponible</span></div>
        <p class="agent-role">${outcome.detail}</p>
        <div class="control-plane">
          <div class="section-heading"><div><p class="eyebrow">VISTA DE DEMOSTRACIÓN</p><h3>Control Plane</h3></div><span class="simulated">Simulado</span></div>
          <ol class="trace">${state.trace.map((item, index) => `<li><span class="trace-index">${String(index + 1).padStart(2, '0')}</span><div><strong>${item.actor}</strong><p>${item.detail}</p></div><span class="trace-status">Registrado</span></li>`).join('')}</ol>
          <div class="metrics">
            <article><span>Evaluación de calidad</span><strong>Apto · ${caseFile.qualityCriteria.length}/${caseFile.qualityCriteria.length}</strong><ul>${caseFile.qualityCriteria.map(item => `<li>${item}</li>`).join('')}</ul></article>
            <article><span>Costo por caso</span><strong>${caseFile.exampleCost}</strong><p>Valor ilustrativo para mostrar el indicador. No es un costo medido ni una cifra de impacto.</p></article>
          </div>
          <p class="baseline-note">Trazas, evaluación y costo son ejemplos locales, no resultados de una integración. La línea base y el impacto se medirían durante el PoC.</p>
        </div>
        <button class="secondary" data-action="reset">Reiniciar demo</button>
      `}
    </section>`;
}

root.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  try {
    if (button.dataset.action === 'advance') state = advance(state);
    if (button.dataset.action === 'complete') state = completeCase(state, button.dataset.outcome);
    if (button.dataset.action === 'reset') state = initialState();
    render();
  } catch (error) {
    const alert = document.querySelector('#error');
    alert.textContent = error.message;
    alert.hidden = false;
  }
});

render();
