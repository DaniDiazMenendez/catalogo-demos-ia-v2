import {
  architecturePatterns,
  advance,
  caseFile,
  completeCase,
  initialState,
  patternById,
  referenceArchitecture
} from './model.js';

const root = document.querySelector('#service-app');
const viewer = document.querySelector('#photo-viewer');
const states = Object.fromEntries(architecturePatterns.map(pattern => [pattern.id, initialState(pattern.id)]));
let patternId = 'orquestador';
let selectedNode = null;
let revealed = false;
let held = false;
let playing = false;
let playTimer = null;

const currentPattern = () => patternById[patternId];
const currentState = () => states[patternId];
const currentStep = () => currentPattern().steps[currentState().index];
const escape = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);

function setStatus(message) {
  const status = document.querySelector('#live-status');
  status.textContent = message;
  status.dataset.error = 'false';
}

function stopPlayback() {
  clearTimeout(playTimer);
  playTimer = null;
  playing = false;
}

function choosePattern(id) {
  if (!patternById[id]) return;
  stopPlayback();
  patternId = id;
  selectedNode = null;
  render();
  setStatus(`Patrón seleccionado: ${currentPattern().name}.`);
}

function routeSvg(pattern, state) {
  const completed = new Set(state.trace.flatMap(entry => entry.nodes || []));
  const next = pattern.steps[state.index];
  const active = new Set(next?.nodes || []);
  const externalNode = pattern.nodes.find(item => item.kind === 'external');
  const boundary = externalNode ? `
    <rect class="provider-boundary" x="${externalNode.x - 72}" y="${externalNode.y - 47}" width="144" height="94" rx="2"/>
    <text class="boundary-label" x="${externalNode.x}" y="${externalNode.y - 54}" text-anchor="middle">AGENTE DE OTRO PROVEEDOR</text>` : '';
  const edges = pattern.edges.map(edge => {
    const from = pattern.nodes.find(item => item.id === edge.from);
    const to = pattern.nodes.find(item => item.id === edge.to);
    const x1 = from.x + (to.x > from.x ? 64 : -64);
    const x2 = to.x - (to.x > from.x ? 64 : -64);
    const midpoint = (x1 + x2) / 2;
    const path = from.y === to.y
      ? `M ${x1} ${from.y} H ${x2}`
      : `M ${x1} ${from.y} C ${midpoint} ${from.y}, ${midpoint} ${to.y}, ${x2} ${to.y}`;
    const passed = completed.has(edge.from) && completed.has(edge.to);
    return `<path class="wire ${passed ? 'passed' : ''} ${edge.external ? 'outside' : ''}" d="${path}" marker-end="url(#arrow)"/>`;
  }).join('');
  const nodes = pattern.nodes.map(item => {
    const status = active.has(item.id) ? 'active' : completed.has(item.id) ? 'passed' : '';
    const labelParts = item.label.split(' ');
    const firstLine = labelParts.length > 2 ? labelParts.slice(0, -1).join(' ') : item.label;
    const secondLine = labelParts.length > 2 ? labelParts.at(-1) : item.detail;
    return `<g class="route-node ${item.kind} ${status} ${selectedNode === item.id ? 'selected' : ''}" data-node="${item.id}" role="button" tabindex="0" aria-label="${escape(item.label)}: ${escape(item.detail)}" aria-pressed="${selectedNode === item.id}">
      <rect x="${item.x - 64}" y="${item.y - 27}" width="128" height="54" rx="2"/>
      <text class="node-title" x="${item.x}" y="${item.y - 4}" text-anchor="middle">${escape(firstLine)}</text>
      <text class="node-detail" x="${item.x}" y="${item.y + 13}" text-anchor="middle">${escape(secondLine)}</text>
      ${status === 'active' ? `<circle class="signal" cx="${item.x}" cy="${item.y - 34}" r="5"/>` : ''}
    </g>`;
  }).join('');

  return `<svg class="route-map" viewBox="0 0 1060 250" role="group" aria-labelledby="graph-title graph-description">
    <title id="graph-title">${escape(pattern.name)} · topología de agentes</title>
    <desc id="graph-description">${escape(pattern.summary)}</desc>
    <defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 8 4 0 8z"/></marker></defs>
    ${boundary}${edges}${nodes}
  </svg>`;
}

function renderPatternPicker() {
  return `<div class="pattern-picker" role="group" aria-label="Elegir arquitectura">
    ${architecturePatterns.map(pattern => `<button class="pattern-option ${patternId === pattern.id ? 'selected' : ''}" data-action="pattern" data-pattern="${pattern.id}" aria-pressed="${patternId === pattern.id}">
      <span>${pattern.page}</span><strong>${escape(pattern.name)}</strong>
    </button>`).join('')}
  </div>`;
}

function renderCardStack() {
  const pattern = currentPattern();
  const state = currentState();
  const cards = [
    { title: 'Solicitud', detail: 'Email + imagen', node: 'ticket', done: true },
    ...pattern.steps.map((step, index) => ({
      title: step.actor,
      detail: step.evidence,
      node: step.nodes[0],
      done: index < state.index || Boolean(state.outcome),
      active: index === state.index && state.index < pattern.steps.length && !state.outcome
    }))
  ];
  return `<div class="stack-index">
    <div class="stack-index-heading"><span>Tarjetas del recorrido</span><small>${String(state.trace.length).padStart(2, '0')} eventos</small></div>
    <div class="stack-cards" role="group" aria-label="Tarjetas de cada handoff">
      ${cards.map((card, index) => `<button class="stack-card ${card.done ? 'done' : ''} ${card.active ? 'active' : ''} ${selectedNode === card.node ? 'selected' : ''}" data-node="${escape(card.node)}" aria-pressed="${selectedNode === card.node}">
        <span>${String(index + 1).padStart(2, '0')}</span><strong>${escape(card.title)}</strong><small>${escape(card.detail)}</small>
      </button>`).join('')}
    </div>
  </div>`;
}

function renderControls() {
  const finished = currentState().index >= currentPattern().steps.length;
  return `<div class="flow-controls">
    <button class="button button-primary" data-action="run" ${playing || finished ? 'disabled' : ''}>${playing ? 'Ejecutando ruta…' : held ? 'Reanudar ruta' : 'Ejecutar ruta'}</button>
    <button class="button button-secondary" data-action="step" ${playing || finished ? 'disabled' : ''}>Un paso</button>
    <button class="button button-tertiary ${held ? 'active' : ''}" data-action="hold" aria-pressed="${held}">${held ? 'Continuar' : 'Pausar'}</button>
    <button class="button button-tertiary ${revealed ? 'active' : ''}" data-action="reveal" aria-pressed="${revealed}">${revealed ? 'Ocultar evidencia' : 'Ver evidencia'}</button>
    <button class="text-button" data-action="reset">Reiniciar caso</button>
  </div>`;
}

function renderIncident() {
  return `<aside class="incident-panel" aria-labelledby="incident-title">
    <div class="panel-topline"><span class="case-type">${caseFile.ticket} · Email</span><span class="priority-pill">Prioridad alta</span></div>
    <h2 id="incident-title">${escape(caseFile.subject)}</h2>
    <div class="request-meta"><span>${escape(caseFile.customer)}</span><span>Email · ${caseFile.ticket}</span></div>
    <p class="email-message">${escape(caseFile.message)}</p>
    <button class="attachment-preview" data-action="zoom" aria-label="Ampliar imagen del error ${caseFile.error}">
      <img src="error-equipo.svg" alt="Imagen de referencia del error E-104 en una estación de trabajo">
      <span>Ver imagen adjunta <b aria-hidden="true">↗</b></span>
    </button>
    <div class="equipment-details">
      <div><span>Equipo</span><strong>${escape(caseFile.equipment)}</strong></div>
      <div><span>Código reportado</span><strong class="error-code">${escape(caseFile.error)}</strong></div>
    </div>
    ${revealed ? `<div class="evidence-reveal"><span>Fuente técnica</span><strong>${escape(caseFile.manual)}</strong><span>Repuesto sugerido</span><strong>${escape(caseFile.part)}</strong></div>` : ''}
    <div class="customer-value"><span>Objetivo del servicio</span><p>Resolver en el primer contacto cuando sea posible; si requiere visita, llevar el repuesto correcto.</p></div>
  </aside>`;
}

function renderRoutePanel() {
  const pattern = currentPattern();
  const state = currentState();
  const next = currentStep();
  const selected = selectedNode && pattern.nodes.find(item => item.id === selectedNode);
  const complete = state.index >= pattern.steps.length;
  return `<section class="route-panel" aria-labelledby="route-title">
    <div class="route-heading">
      <div><h2 id="route-title">${escape(pattern.name)}</h2><p>${escape(pattern.summary)}</p></div>
      <span class="route-status ${playing ? 'is-running' : ''}"><i></i>${playing ? 'En ejecución' : state.outcome ? 'Caso resuelto' : complete ? 'Decisión pendiente' : state.index ? 'En curso' : 'Listo para iniciar'}</span>
    </div>
    ${renderPatternPicker()}
    ${renderCardStack()}
    <div class="diagram-shell">${routeSvg(pattern, state)}</div>
    <div class="diagram-legend"><span><i class="legend-agent"></i>Agente</span><span><i class="legend-control"></i>Control</span><span><i class="legend-external"></i>Integración externa</span></div>
    <div class="step-inspector" aria-live="polite">
      <div class="step-marker">${complete ? '✓' : String(state.index + 1).padStart(2, '0')}</div>
      <div><span>${selected ? 'Tarjeta seleccionada' : complete ? 'Siguiente decisión' : 'Tarjeta activa'}</span>
        <strong>${escape(selected?.label || next?.actor || 'Elegí una salida')}</strong>
        <p>${escape(selected?.detail || next?.action || 'El análisis terminó. Elegí resolver en remoto o preparar una visita técnica.')}</p>
        ${revealed && next ? `<small>Fuente: ${escape(next.evidence)}</small>` : ''}
      </div>
    </div>
    ${renderControls()}
    ${complete && !state.outcome ? `<div class="resolution-choice"><div><strong>¿Cómo continúa el servicio?</strong><p>La autorización y confirmación preceden a cualquier acción operativa.</p></div>
      <button class="button button-primary" data-action="complete" data-outcome="remote">Resolver en remoto</button>
      <button class="button button-secondary" data-action="complete" data-outcome="visit">Preparar visita · PSU-65</button>
    </div>` : ''}
    ${state.outcome ? `<div class="resolution-result"><span>Resolución preparada</span><strong>${escape(patternById[patternId] && state.outcome === 'remote' ? 'Diagnóstico guiado completado' : 'Visita preparada con PSU-65')}</strong><a href="#control-plane">Ver traza y evaluación ↓</a></div>` : ''}
    <div class="pattern-requirements">
      <div><span>Cuándo conviene</span><p>${escape(pattern.suitable)}</p></div>
      <div><span>Qué requiere</span><ul>${pattern.requirements.map(item => `<li>${escape(item)}</li>`).join('')}</ul></div>
      <div><span>Compromiso</span><p>${escape(pattern.tradeoff)}</p></div>
    </div>
  </section>`;
}

function renderArchitecture() {
  return `<section class="architecture-section" id="architecture" aria-labelledby="architecture-title">
    <div class="section-heading">
      <div><h2 id="architecture-title">Los agentes son una parte de la arquitectura.</h2></div>
      <p>La topología cambia; identidad, conocimiento, políticas y control operacional siguen siendo necesarios.</p>
    </div>
    <div class="architecture-track">
      ${referenceArchitecture.map((layer, index) => `<article class="architecture-stage ${layer.kind}">
        <span class="stage-index">${String(index + 1).padStart(2, '0')}</span><div><h3>${escape(layer.title)}</h3><p>${escape(layer.description)}</p></div><span class="stage-label">${escape(layer.label)}</span>
      </article>`).join('')}
    </div>
    <div class="integration-note"><span class="integration-mark">+</span><div><strong>Agentes existentes del proveedor</strong><p>El patrón externo muestra dónde integrar capacidades de terceros. Endpoint, esquema, identidad, permisos y trazabilidad se acuerdan con cada proveedor antes de habilitarlo.</p></div></div>
  </section>`;
}

function renderControlPlane() {
  const state = currentState();
  const outcome = state.outcome;
  return `<section class="control-section" id="control-plane" aria-labelledby="control-title">
    <div class="section-heading">
      <div><h2 id="control-title">Cada paso queda visible en el Control Plane.</h2></div>
      <span class="control-case">${caseFile.ticket} · ${escape(currentPattern().name)}</span>
    </div>
    ${outcome ? `<div class="control-result"><span>Resultado del caso</span><strong>${escape(outcome === 'remote' ? 'Diagnóstico guiado completado' : 'Visita preparada con el repuesto correcto')}</strong><p>${escape(outcome === 'remote' ? 'La comprobación remota permite restablecer el servicio.' : `Se prepara una visita técnica con ${caseFile.part}.`)}</p></div>` : `<div class="control-empty"><strong>La traza está lista para completarse.</strong><p>Ejecutá la ruta y elegí una resolución para revisar el registro del caso.</p></div>`}
    <div class="control-grid">
      <section class="trace-panel"><div class="control-panel-heading"><h3>Traza del caso</h3><span>${String(state.trace.length).padStart(2, '0')} eventos</span></div>
        <ol class="trace-list">${state.trace.map((entry, index) => `<li><span class="trace-index">${String(index + 1).padStart(2, '0')}</span><div><strong>${escape(entry.actor)}</strong><p>${escape(entry.detail)}</p><small>Fuente · ${escape(entry.evidence)}</small></div><b>${outcome || index < state.trace.length - 1 ? 'Revisado' : 'Registrado'}</b></li>`).join('')}</ol>
      </section>
      <aside class="quality-panel"><div class="control-panel-heading"><h3>Evaluación de calidad</h3><span>CRITERIOS</span></div>
        <strong class="quality-score">${outcome ? 'APTO' : 'PENDIENTE'} <small>${outcome ? `${caseFile.qualityCriteria.length}/${caseFile.qualityCriteria.length}` : 'Sin evaluación'}</small></strong>
        <ul>${caseFile.qualityCriteria.map((item, index) => `<li class="${outcome || index < state.trace.length - 1 ? 'passed' : ''}">${escape(item)}</li>`).join('')}</ul>
      </aside>
      <aside class="cost-panel"><div class="control-panel-heading"><h3>Costo por caso</h3><span>REFERENCIA</span></div>
        <strong>${escape(caseFile.exampleCost)}</strong><p>Valor de referencia para recorrer el flujo. El costo real se calcula con el consumo de modelos, herramientas e infraestructura.</p>
      </aside>
    </div>
    <div class="business-hypotheses">
      <div><span>Impacto operativo a validar</span><p>Menos visitas técnicas, más resolución en el primer contacto y mejor cumplimiento del SLA.</p></div>
      <div><span>Oportunidad comercial</span><p>Una oferta de IA gestionada que el proveedor puede revender a su cartera.</p></div>
      <div><span>Línea base</span><p>Las cifras se definen y miden durante el PoC.</p></div>
    </div>
  </section>`;
}

function render() {
  root.innerHTML = `
    <header class="site-header">
      <div class="header-inner">
        <a class="brand" href="../" aria-label="Volver al catálogo"><span class="brand-mark">SRV</span><span><strong>Stack de soporte</strong><small>Servicios de TI · caso ${caseFile.ticket}</small></span></a>
        <nav class="section-nav" aria-label="Secciones de la demo"><a href="#architecture">Arquitectura</a><a href="#control-plane">Control Plane</a></nav>
        <span class="demo-badge"><i></i>Demo interactiva</span>
      </div>
    </header>
    <main id="main-content" class="page-shell">
      <section class="hero">
        <div><h1>Del error reportado a una resolución con evidencia.</h1><p>SRV-01 para servicios de TI: explorá cómo los agentes clasifican el incidente, consultan conocimiento técnico y validan el SLA antes de resolver o preparar una visita.</p></div>
        <div class="case-stamp"><span>Caso de soporte</span><strong>${caseFile.ticket}</strong><small>${caseFile.equipment} · ${caseFile.error}</small></div>
      </section>
      <section class="workspace-grid" aria-label="Caso y flujo de agentes">
        ${renderIncident()}
        ${renderRoutePanel()}
      </section>
      ${renderArchitecture()}
      ${renderControlPlane()}
    </main>
    <footer class="site-footer"><span>SRV-01 · Servicios de TI y servicios gestionados</span><span>Los indicadores de impacto se establecen en el PoC.</span></footer>`;
}

function advanceOnce() {
  if (currentState().index >= currentPattern().steps.length) return;
  states[patternId] = advance(currentState());
  render();
}

function playRoute() {
  if (currentState().outcome || currentState().index >= currentPattern().steps.length) return;
  held = false;
  playing = true;
  setStatus(`Ejecutando la ruta ${currentPattern().name}.`);
  const tick = () => {
    if (held) {
      stopPlayback();
      render();
      setStatus('Ruta pausada.');
      return;
    }
    if (currentState().index >= currentPattern().steps.length) {
      stopPlayback();
      render();
      setStatus('Análisis completo. Elegí una salida para el caso.');
      return;
    }
    states[patternId] = advance(currentState());
    render();
    if (currentState().index >= currentPattern().steps.length) {
      stopPlayback();
      render();
      setStatus('Análisis completo. Elegí una salida para el caso.');
      return;
    }
    playTimer = setTimeout(tick, 820);
  };
  tick();
}

root.addEventListener('click', event => {
  const nodeButton = event.target.closest('[data-node]');
  if (nodeButton) {
    selectedNode = nodeButton.dataset.node;
    render();
    return;
  }
  const button = event.target.closest('button');
  if (!button) return;
  const action = button.dataset.action;
  try {
    if (action === 'pattern') choosePattern(button.dataset.pattern);
    if (action === 'run') playRoute();
    if (action === 'step') {
      stopPlayback();
      held = true;
      advanceOnce();
    }
    if (action === 'hold') {
      if (playing) {
        held = true;
        stopPlayback();
        render();
        setStatus('Ruta pausada.');
      } else if (held) playRoute();
      else {
        held = true;
        render();
        setStatus('Ruta pausada. Ejecutá o avanzá cuando quieras.');
      }
    }
    if (action === 'reveal') {
      revealed = !revealed;
      render();
      setStatus(revealed ? 'Fuentes y contexto ampliados.' : 'Vista resumida.');
    }
    if (action === 'reset') {
      stopPlayback();
      for (const pattern of architecturePatterns) states[pattern.id] = initialState(pattern.id);
      patternId = 'orquestador';
      selectedNode = null;
      revealed = false;
      held = false;
      render();
      setStatus('Caso reiniciado.');
    }
    if (action === 'complete') {
      stopPlayback();
      states[patternId] = completeCase(currentState(), button.dataset.outcome);
      render();
      setStatus('Resultado y traza disponibles en el Control Plane.');
      document.querySelector('#control-plane').scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
      });
    }
    if (action === 'zoom') viewer.showModal();
  } catch (error) {
    setStatus(error.message);
    document.querySelector('#live-status').dataset.error = 'true';
  }
});

root.addEventListener('keydown', event => {
  const target = event.target.closest('[data-node]');
  if (target && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    selectedNode = target.dataset.node;
    render();
  }
});

document.querySelector('#photo-viewer-close').addEventListener('click', () => viewer.close());
document.querySelector('#live-status').dataset.error = 'false';
render();
