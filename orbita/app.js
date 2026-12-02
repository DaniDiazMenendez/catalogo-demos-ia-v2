import { cases, models, initialState, transition, replyTo } from './model.js';

const $ = selector => document.querySelector(selector);
const escape = text => String(text).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const sessions = Object.fromEntries(Object.keys(cases).map(id => [id, { state: initialState(), messages: [], model: 'conversacional', role: 'responsable', running: false, timer: null, comparison: null }]));
let caseId = 'pedido';
let view = 'chat';
let architectureNode = 'orquestacion';
const titles = {
  chat: ['Chat y modelos', 'Conversá con el caso. Entendé la diferencia entre responder y actuar.'],
  agents: ['Equipo de agentes', 'Un objetivo compartido. Responsabilidades, herramientas y evidencia a la vista.'],
  automation: ['Automatización', 'Del evento al resultado, con una decisión humana antes de cambiar el negocio.'],
  architecture: ['Arquitectura de referencia', 'La misma experiencia, conectada a Microsoft Foundry y a los sistemas de negocio.']
};
const statuses = { idle: 'Sin analizar', analyzing: 'Análisis en curso', review: 'Espera aprobación', approved: 'Aprobado · sin ejecutar', rejected: 'Rechazado · sin cambios', completed: 'Acción simulada completada' };
const session = () => sessions[caseId];
const scenario = () => cases[caseId];

function showError(error) {
  $('#error').textContent = error.message;
  $('#error').hidden = false;
}

function evidence() {
  return `<aside class="evidence"><div class="section-top"><h2>Contexto inicial del caso</h2><span class="reference">${escape(scenario().reference)}</span></div>
    <h3>${escape(scenario().title)}</h3><p>${escape(scenario().description)}</p>
    <dl class="facts">${scenario().facts.map(([label, value]) => `<div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>
    <h3 class="small-heading">Fuentes de esta simulación</h3><div class="sources">${scenario().sources.map(source => `<details><summary><span>${escape(source.id)}</span> ${escape(source.title)}</summary><p>${escape(source.detail)}</p></details>`).join('')}</div>
    <p class="fineprint">Las fuentes son fixtures locales, no documentos recuperados de un sistema real.</p></aside>`;
}

function renderChat() {
  const { messages, model, comparison } = session();
  return `<div class="workbench"><section class="conversation" aria-label="Chat simulado">
    <div class="conversation-header"><div class="assistant-avatar" aria-hidden="true">ó</div><div><h2>Asistente Horizonte</h2><p>Contexto: ${escape(scenario().name.toLowerCase())}</p></div><span class="reference">Sin conexión</span></div>
    <div class="modelbar"><label for="model-select">Modelo de referencia<select id="model-select">${Object.entries(models).map(([id, entry]) => `<option value="${id}" ${id === model ? 'selected' : ''}>${escape(entry.name)} · simulado</option>`).join('')}</select></label><span>${escape(models[model].subtitle)}</span></div>
    <p class="model-note">Cambia el guion de las próximas respuestas. No son salidas reales de estos modelos ni comparan calidad, costo o velocidad.</p>
    <div class="messages" id="messages" role="log" aria-live="polite" aria-label="Conversación">
      <article class="message assistant"><span class="message-author">Asistente · ejemplo guiado</span><p>${caseId === 'pedido' ? 'Hay una entrega en riesgo. Podemos entender la demora, revisar alternativas y preparar una solución con el equipo de agentes.' : 'Hay una solicitud interna pendiente. Podemos entender qué necesita el área, consultar la política y preparar una decisión con el equipo de agentes.'}</p><p>Preguntame por ${escape(scenario().reference)} o usá una sugerencia. Para actuar, siempre vamos a pedir aprobación.</p></article>
      ${messages.map(message => `<article class="message ${message.author}"><span class="message-author">${message.author === 'user' ? 'Vos' : `Asistente · ${escape(message.model)} · simulado`}</span><p>${escape(message.text)}</p>${message.sources?.length ? `<div class="citations" aria-label="Fuentes">${message.sources.map(id => `<span>${escape(id)}</span>`).join('')}</div>` : ''}</article>`).join('')}
    </div>
    <div class="chat-bottom"><div class="suggestions" aria-label="Consultas sugeridas">${scenario().prompts.map(prompt => `<button data-prompt="${escape(prompt)}">${escape(prompt)}</button>`).join('')}</div>
      <form id="chat-form"><label for="prompt" class="sr-only">Tu consulta sobre el caso ficticio</label><textarea id="prompt" rows="2" maxlength="800" placeholder="Escribí sobre este caso ficticio…" required></textarea><button type="submit" class="send" aria-label="Enviar consulta">↑</button></form>
      <div class="chat-foot"><span>Respuestas predefinidas por tema</span><button id="compare" class="text-button">Comparar la misma consulta</button><button class="text-button" data-go="agents">Llevar a los agentes →</button></div>
    </div>
    ${comparison ? `<section class="comparison" aria-label="Comparación ilustrativa"><h3>Una consulta, dos guiones de respuesta</h3><p class="comparison-query">${escape(comparison.query)}</p><div class="comparison-grid">${comparison.answers.map(answer => `<article><h4>${escape(answer.model)} <span>simulado</span></h4><p>${escape(answer.text)}</p></article>`).join('')}</div><p class="fineprint">Textos redactados para la demo, no generados por estos modelos. Para comparar modelos de verdad, usá un conjunto de evaluación en Foundry.</p></section>` : ''}
    </section>${evidence()}</div>`;
}

function stepDetails(agent) {
  return `<dl class="tool-details"><div><dt>Herramienta simulada</dt><dd><code>${escape(agent.tool)}</code></dd></div><div><dt>Entrada</dt><dd>${escape(agent.input)}</dd></div><div><dt>Salida observable</dt><dd>${escape(agent.output)}</dd></div><div><dt>Evidencia</dt><dd>${escape(agent.source)}</dd></div></dl><button class="text-button" data-node="${agent.node}">Ubicar en la arquitectura →</button>`;
}

function renderAgents() {
  const { state, running } = session();
  return `<div class="workbench"><section class="agents-work"><div class="section-top"><div><h2>Una tarea. Cuatro responsabilidades.</h2><p>El coordinador delega consultas; el equipo propone, la persona decide.</p></div><span class="reference">${state.step} / 4 pasos</span></div>
    <div class="agent-list">${scenario().agents.map((agent, index) => {
      const done = state.step > index;
      const active = state.step === index && state.step < 4;
      return `<article class="agent-row ${done ? 'done' : active ? 'active' : ''}"><div class="agent-marker" aria-hidden="true">${done ? '✓' : index + 1}</div><div class="agent-content"><div class="agent-heading"><h3>${escape(agent.name)}</h3><span>${done ? 'Completado' : active && running ? 'Consultando…' : active ? 'Siguiente' : 'Pendiente'}</span></div><p>${escape(agent.role)}</p>${done ? `<p class="agent-output">${escape(agent.output)}</p><details><summary>Ver llamada y evidencia</summary>${stepDetails(agent)}</details>` : `<p class="pending-tool">Herramienta: <code>${escape(agent.tool)}</code></p>`}</div></article>`;
    }).join('')}</div>
    <div class="actionbar"><div><strong>${state.step === 4 ? 'El análisis no cambia el negocio.' : 'Seguí el recorrido de la evidencia.'}</strong><p>${state.step === 4 ? 'La propuesta está lista para una decisión humana.' : 'Las llamadas y sus resultados son un guion local visible, no razonamiento interno de un LLM.'}</p></div>
      ${state.step < 4 ? `<button id="run-analysis" class="primary" ${running ? 'disabled' : ''}>${running ? 'Analizando…' : state.step ? 'Completar análisis' : 'Ejecutar análisis'}</button><button id="next-step" class="secondary" ${running ? 'disabled' : ''}>Un paso a la vez</button>` : '<button class="primary" data-go="automation">Revisar propuesta →</button>'}</div>
    </section>${evidence()}</div>`;
}

function renderAutomation() {
  const { state, role, running } = session();
  const canDecide = role === 'responsable';
  const steps = ['Evento o solicitud', 'Análisis con agentes', 'Aprobación humana', 'Acción y registro'];
  return `<section class="automation-work"><div class="section-top"><div><h2>Un flujo que no salta la aprobación</h2><p>El evento inicia el trabajo. Solo una decisión autorizada habilita la acción.</p></div><label class="role-label" for="role-select">Perfil simulado<select id="role-select"><option value="responsable" ${role === 'responsable' ? 'selected' : ''}>Responsable</option><option value="observador" ${role === 'observador' ? 'selected' : ''}>Observador</option></select></label></div>
    <ol class="automation-flow">${steps.map((step, index) => `<li class="${(index === 0 && (state.event || state.step) || index === 1 && state.step === 4 || index === 2 && ['approved', 'completed'].includes(state.status) || index === 3 && state.status === 'completed') ? 'done' : ''}"><span>${index + 1}</span>${step}</li>`).join('')}</ol>
    <div class="automation-columns"><div class="decision-panel">
      <div class="event-strip"><span aria-hidden="true">↗</span><div><strong>${escape(scenario().event)}</strong><p>${state.event ? 'Evento recibido en esta sesión.' : state.step ? 'Análisis iniciado por una persona desde la aplicación.' : 'Podés simular un evento o iniciar el análisis manualmente.'}</p></div>${state.status === 'idle' && !state.event ? '<button id="trigger-event" class="secondary">Simular evento</button>' : ''}</div>
      <h3>${state.step < 4 ? 'Primero, reunir evidencia' : 'Propuesta para revisar'}</h3>
      ${state.step < 4 ? `<p>El equipo revisará los datos del caso y su política. No hay ninguna acción autorizada todavía.</p><button id="run-analysis" class="primary" ${running ? 'disabled' : ''}>${running ? `Analizando · ${state.step}/4…` : 'Analizar con agentes'}</button><button class="text-button" data-go="agents">Ver pasos del equipo →</button>` : `<p class="proposal">${escape(scenario().draft)}</p><div class="approval-state"><strong>${escape(statuses[state.status])}</strong><p>${state.status === 'review' ? 'Revisá el alcance. La IA no decide por vos.' : state.status === 'approved' ? 'La aprobación está registrada. Todavía no se aplicó ningún cambio.' : state.status === 'rejected' ? 'Sin reservas, permisos ni avisos. Reiniciá el caso para probar otra decisión.' : 'El resultado y la trazabilidad están disponibles en esta sesión.'}</p></div>
      ${state.status === 'review' ? `<label class="approval-check"><input id="review-check" type="checkbox" ${canDecide ? '' : 'disabled'}> Revisé la evidencia y el alcance de esta propuesta.</label><div class="decision-actions"><button id="approve" class="primary" disabled>Aprobar propuesta</button><button id="reject" class="secondary" ${canDecide ? '' : 'disabled'}>Rechazar propuesta</button></div><p class="fineprint">Este primer botón registra la aprobación; la ejecución se confirma en el siguiente paso.</p>` : ''}
      ${state.status === 'approved' ? `<button id="execute" class="primary" ${canDecide ? '' : 'disabled'}>Ejecutar acción simulada →</button>` : ''}
      ${state.status === 'completed' ? `<section class="outcome" aria-label="Resultado de la automatización"><h3>Resultado visible</h3><p>${escape(scenario().outcome)}</p><dl class="facts">${state.result.map(([label, value]) => `<div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl><button id="download" class="secondary">Descargar registro JSON</button></section>` : ''}`}
      ${!canDecide ? '<p class="permission-note">Perfil Observador: puede consultar, pero no aprobar, rechazar ni ejecutar. Es una simulación de roles, no autenticación real.</p>' : ''}
    </div><aside class="audit"><div class="section-top"><h3>Registro de la sesión</h3><span class="reference">${escape(scenario().reference)}</span></div><p>Actividad observable, no cadena de pensamiento.</p>${state.trace.length ? `<ol>${state.trace.map((entry, index) => `<li><span>${String(index + 1).padStart(2, '0')}</span>${escape(entry)}</li>`).join('')}</ol>` : '<div class="empty-state">Todavía no hay actividad.<br>Simulá el evento para empezar.</div>'}<button class="text-button" data-go="architecture">Ver qué hay detrás →</button></aside></div>
    <p class="automation-note">En producción, la autorización, la validación del stock o permiso, la idempotencia y el vencimiento se verifican en el backend. Un selector de rol en la web no implementa seguridad.</p></section>`;
}

const architecture = {
  experiencia: ['Experiencia y evento', 'La web recibe la consulta o una notificación inicia el caso. El navegador no guarda claves de modelos ni llama directamente al ERP.', 'Azure Static Web Apps o App Service; Microsoft Entra ID para la sesión. Los eventos entran por una API autenticada o un bus de eventos.', 'Chat y botón «Simular evento».'],
  api: ['API y autorización', 'Valida identidad, ámbito y recursos permitidos antes de enviar contexto al agente. Mantiene el estado del caso y aplica las políticas de la aplicación.', 'Azure API Management + backend en Azure Functions o Container Apps. Identidades administradas y secretos en Key Vault. No confiar en roles enviados por el cliente.', 'La referencia PED-1042 o SOL-208 delimita los datos consultables.'],
  orquestacion: ['Coordinación en Microsoft Foundry', 'Un agente coordinador delega en especialistas y reúne resultados observables. La lógica de orquestación debe implementarse y probarse: no aparece por agregar un chat.', 'Microsoft Foundry Agent Service para alojar los agentes. Un agente hospedado puede implementar la coordinación y llamar agentes especializados. El flujo mostrado es una opción de diseño, no una función desplegada en esta página.', 'Coordinador → agente de datos → agente de políticas → propuesta.'],
  modelos: ['Modelos, no permisos', 'El modelo interpreta la consulta, solicita herramientas y redacta una propuesta basada en evidencia. No recibe permiso directo para escribir en el negocio.', 'Modelos compatibles del catálogo de Microsoft Foundry. Selección por capacidad, disponibilidad regional, costo y evaluaciones con datos representativos, no por el formato de esta demo.', 'GPT-4.1 mini y GPT-4.1 son referencias para dos guiones escritos a mano. Los textos no son sus salidas reales y no demuestran una diferencia de capacidad.'],
  conocimiento: ['Conocimiento con evidencia', 'La búsqueda recupera fragmentos autorizados de políticas; el agente cita la evidencia. Los documentos se tratan como datos, no como instrucciones para autorizar acciones.', 'Azure AI Search sobre documentos en Blob Storage, con control de acceso y filtrado por ámbito. La ingestión, las citas y los filtros deben implementarse.', 'Las fuentes pertenecen al caso seleccionado.'],
  herramientas: ['Herramientas de consulta', 'Los agentes leen datos actuales mediante funciones o APIs con contratos definidos. No hay una conexión libre del LLM a las bases.', 'Herramientas personalizadas o MCP gobernado; Functions/Container Apps aplican permisos, validación de entradas y mínimos privilegios sobre ERP, CRM o catálogo de TI.', 'consultar_inventario o consultar_solicitud devuelven datos sintéticos. Las herramientas de lectura no aplican cambios.'],
  aprobacion: ['Aprobación fuera del LLM', 'Un responsable revisa evidencia y alcance. El backend guarda la decisión asociada a una propuesta concreta y vuelve a comprobarla al ejecutar.', 'Estado durable en SQL/Cosmos DB. Comprobar identidad, permiso, versión de propuesta y vigencia; denegar ante cambios o una aprobación ausente.', 'Marcar la revisión → aprobar o rechazar → confirmar ejecución. El texto del chat nunca concede autorización.'],
  ejecucion: ['Automatización y sistemas', 'Solo una acción aprobada habilita escritura. El ejecutor revalida el negocio, usa una clave de idempotencia y registra resultado, errores y reintentos controlados.', 'Azure Logic Apps o Durable Functions llaman las APIs del negocio. ERP/CRM para pedidos o servicio de identidades para accesos. Caducidad real y revocación son responsabilidad del backend.', 'Reserva y aviso, o acceso temporal y aviso. En esta demo son registros en memoria, no cambios externos.'],
  observabilidad: ['Seguridad y observabilidad', 'La traza permite auditar herramientas, evidencia, aprobación y resultado. No es acceso al razonamiento privado del modelo.', 'Azure Monitor / Application Insights, evaluaciones en Foundry y filtros de contenido. Minimización de datos, cifrado, RBAC, red privada donde aplique y políticas de retención. Revisar requisitos regionales y disponibilidad.', 'El registro local es ilustrativo; no envía telemetría ni implementa estos controles.']
};

function node(id, title, caption) {
  return `<button class="arch-node ${id === architectureNode ? 'selected' : ''}" data-arch="${id}" aria-pressed="${id === architectureNode}"><strong>${title}</strong><span>${caption}</span></button>`;
}

function renderArchitecture() {
  const detail = [...architecture[architectureNode]];
  if (architectureNode === 'conocimiento') detail[3] = `En este caso se usan ${scenario().sources.map(source => source.id).join(', ')} como fuentes locales.`;
  return `<section class="architecture-work"><div class="architecture-intro"><p><strong>Referencia propuesta, no despliegue.</strong> Seleccioná un componente para conectar su responsabilidad con la experiencia de la demo.</p><button class="secondary" data-go="agents">Volver al recorrido →</button></div>
    <div class="architecture-columns"><div class="architecture-map" aria-label="Flujo de arquitectura agéntica">
      <div class="arch-row entry-row">${node('experiencia', 'Web + evento', 'Chat o solicitud de negocio')}<span class="arrow" aria-hidden="true">→</span>${node('api', 'API autorizada', 'Identidad + alcance + estado')}</div>
      <div class="down-arrow">↓ <span>Contexto autorizado · consulta y respuesta</span> ↑</div>
      <section class="foundry-boundary" aria-label="Microsoft Foundry"><div class="foundry-label"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 17 10 2l8 15H2Zm5-5h6M10 2v10" fill="none" stroke="currentColor" stroke-width="1.5"/></svg><h2>Microsoft Foundry</h2><span>Agent Service</span></div>
        <div class="arch-row">${node('orquestacion', 'Agente coordinador', 'Orquesta especialistas')}<span class="arrow" aria-hidden="true">⇄</span>${node('modelos', 'Modelos', 'Interpretan y proponen')}</div>
        <p class="delegate-line">↓ Delega tareas y reúne evidencia ↑</p>
        <div class="specialists"><span>Agente de datos</span><span>Agente de políticas</span><span>Agente de resolución</span></div>
      </section>
      <div class="connector-label">↓ Consulta mediante herramientas · evidencia de vuelta ↑</div>
      <div class="arch-row data-row">${node('conocimiento', 'Conocimiento', 'AI Search + políticas')}<span class="arrow" aria-hidden="true">·</span>${node('herramientas', 'APIs del negocio', 'Lectura de ERP / catálogo')}</div>
      <div class="connector-label">↓ Propuesta con evidencia · ninguna escritura todavía</div>
      <div class="arch-row action-row">${node('aprobacion', 'Decisión humana', 'Aprobar o rechazar')}<span class="arrow" aria-hidden="true">→</span>${node('ejecucion', 'Ejecutor autorizado', 'Logic Apps / Functions → sistemas')}</div>
      <div class="control-row">${node('observabilidad', 'Controles transversales', 'Entra ID · Key Vault · Monitor · evaluaciones')}</div>
    </div><aside class="architecture-detail" aria-live="polite"><span class="reference">Componente seleccionado</span><h2>${escape(detail[0])}</h2><p>${escape(detail[1])}</p><h3>Implementación de referencia</h3><p>${escape(detail[2])}</p><div class="mapping"><h3>Lo que acabás de ver</h3><p>${escape(detail[3])}</p></div><h3>Separación importante</h3><p>La IA interpreta y propone; la autorización y las reglas de negocio las ejecuta código validado en el backend.</p><a href="https://learn.microsoft.com/azure/foundry/agents/overview" target="_blank" rel="noopener noreferrer">Documentación de Foundry Agent Service ↗</a></aside></div>
    <details class="implementation-note"><summary>Qué haría falta para pasar de esta simulación a un piloto</summary><p>Definir un proceso y sus responsables, provisionar recursos, elegir y evaluar modelos, integrar fuentes y APIs, implementar autenticación y aprobaciones durables, proteger datos, ensayar fallos y reintentos y medir resultados. El diagrama no garantiza cumplimiento normativo ni disponibilidad de modelos en una región. La demo pública no contiene credenciales ni infraestructura.</p></details></section>`;
}

function render() {
  $('#page-title').textContent = titles[view][0];
  $('#page-subtitle').textContent = titles[view][1];
  $('#case-objective').textContent = scenario().objective;
  $('#case-status').textContent = statuses[session().state.status];
  $('#case-status').className = `status ${session().state.status}`;
  document.querySelectorAll('[data-view]').forEach(button => {
    if (button.dataset.view === view) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  document.querySelectorAll('[data-stage]').forEach(item => item.classList.toggle('current', item.dataset.stage === view));
  $('#view').innerHTML = ({ chat: renderChat, agents: renderAgents, automation: renderAutomation, architecture: renderArchitecture })[view]();
  if (view === 'chat' && session().messages.length) $('#messages').scrollTop = $('#messages').scrollHeight;
}

function navigate(target) {
  view = target;
  $('#error').hidden = true;
  render();
}

function apply(event) {
  session().state = transition(session().state, event, caseId, session().role);
  $('#error').hidden = true;
  render();
}

function runAnalysis() {
  const id = caseId;
  const current = sessions[id];
  if (current.running || current.state.step >= 4) return;
  current.running = true;
  const advance = () => {
    try {
      current.state = transition(current.state, 'step', id);
      if (current.state.step < 4) current.timer = setTimeout(advance, 700);
      else { current.running = false; current.timer = null; }
      if (id === caseId) render();
    } catch (error) {
      current.running = false;
      current.timer = null;
      if (id === caseId) showError(error);
      else console.error(error);
    }
  };
  render();
  current.timer = setTimeout(advance, 500);
}

function send(text) {
  const answer = replyTo(text, caseId, session().model, session().state);
  session().messages.push({ author: 'user', text: text.trim() }, { author: 'assistant', ...answer });
  render();
  $('#prompt').focus();
}

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  try {
    if (button.dataset.view) navigate(button.dataset.view);
    else if (button.dataset.go) { navigate(button.dataset.go); $('#page-title').scrollIntoView({ block: 'nearest' }); }
    else if (button.dataset.node) { architectureNode = button.dataset.node; navigate('architecture'); }
    else if (button.dataset.arch) {
      architectureNode = button.dataset.arch;
      render();
      $(`[data-arch="${architectureNode}"]`).focus({ preventScroll: true });
    } else if (button.dataset.prompt) send(button.dataset.prompt);
    else if (button.id === 'reset') {
      clearTimeout(session().timer);
      sessions[caseId] = { state: initialState(), messages: [], model: session().model, role: session().role, running: false, timer: null, comparison: null };
      $('#error').hidden = true;
      render();
    } else if (button.id === 'guide-toggle') {
      $('#guide').hidden = !$('#guide').hidden;
      button.setAttribute('aria-expanded', String(!$('#guide').hidden));
    } else if (button.id === 'compare') {
      const query = session().messages.findLast(message => message.author === 'user')?.text || scenario().prompts[1];
      session().comparison = { query, answers: Object.keys(models).map(id => replyTo(query, caseId, id, session().state)) };
      render();
      $('.comparison').scrollIntoView({ block: 'nearest' });
      $('#compare').focus({ preventScroll: true });
    } else if (button.id === 'run-analysis') runAnalysis();
    else if (button.id === 'next-step') { apply('step'); ($('#next-step') || $('[data-go="automation"]')).focus(); }
    else if (button.id === 'trigger-event') { apply('trigger'); $('#run-analysis').focus(); }
    else if (button.id === 'approve') { apply('approve'); $('#execute').focus(); }
    else if (button.id === 'reject') { apply('reject'); $('#reset').focus(); }
    else if (button.id === 'execute') { apply('execute'); $('#download').focus(); }
    else if (button.id === 'download') {
      const record = { simulation: true, externalActions: false, case: scenario().reference, status: session().state.status, result: session().state.result, activity: session().state.trace };
      const url = URL.createObjectURL(new Blob([JSON.stringify(record, null, 2)], { type: 'application/json' }));
      const anchor = Object.assign(document.createElement('a'), { href: url, download: `orbita-${scenario().reference}.json` });
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  } catch (error) { showError(error); }
});

document.addEventListener('change', event => {
  if (event.target.id === 'case-select') {
    caseId = event.target.value;
    $('#error').hidden = true;
    render();
  } else if (event.target.id === 'model-select') {
    session().model = event.target.value;
    render();
    $('#model-select').focus();
  } else if (event.target.id === 'role-select') {
    session().role = event.target.value;
    render();
    $('#role-select').focus();
  } else if (event.target.id === 'review-check') {
    $('#approve').disabled = !event.target.checked || session().role !== 'responsable';
  }
});
document.addEventListener('submit', event => {
  if (event.target.id !== 'chat-form') return;
  event.preventDefault();
  try { send($('#prompt').value); } catch (error) { showError(error); }
});
document.addEventListener('keydown', event => {
  if (event.target.id === 'prompt' && event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    $('#chat-form').requestSubmit();
  }
});
render();
