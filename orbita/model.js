export const cases = {
  pedido: {
    name: 'Pedido demorado',
    company: 'Distribuidora Horizonte',
    reference: 'PED-1042',
    title: 'Un pedido no llega a tiempo.',
    objective: 'Recuperar la entrega sin prometer stock que no existe.',
    description: 'El equipo comercial necesita resolver la demora de 6 monitores para una sucursal de su cliente.',
    event: 'ERP · Entrega comprometida en riesgo',
    customer: 'Sucursal Centro',
    facts: [
      ['Pedido', 'PED-1042 · 6 monitores'],
      ['Entrega original', 'Hoy · sin despacho'],
      ['Depósito habitual', 'Sin unidades disponibles'],
      ['Depósito alternativo', 'San Martín · 8 unidades'],
      ['Alternativa', 'Entrega mañana, sujeta a confirmación']
    ],
    sources: [
      { id: 'ERP-42', title: 'Inventario y pedido', detail: 'PED-1042: 6 unidades pendientes. San Martín: 8 disponibles. Datos sintéticos de esta sesión.' },
      { id: 'LOG-12', title: 'Ruta de distribución', detail: 'El despacho alternativo puede llegar mañana. La fecha es ilustrativa, no una promesa de transporte real.' },
      { id: 'POL-07', title: 'Política de reprogramación', detail: 'Se puede preparar una reserva si hay stock suficiente. Cambiar la entrega y avisar al cliente requiere aprobación del responsable.' }
    ],
    prompts: ['¿Qué pasó con el pedido PED-1042?', '¿Qué alternativa tenemos?', '¿En qué fuentes te basás?'],
    agents: [
      { name: 'Coordinador', role: 'Entiende el objetivo', tool: 'clasificar_caso', input: 'PED-1042 · entrega demorada', output: 'Consultar stock, validar ruta y pedir aprobación antes de modificar el pedido.', source: 'ERP-42', node: 'orquestacion' },
      { name: 'Agente de inventario', role: 'Consulta datos del negocio', tool: 'consultar_inventario', input: 'SKU MON-24 · cantidad 6', output: 'San Martín tiene 8 unidades. Hay stock para cubrir las 6 solicitadas.', source: 'ERP-42', node: 'herramientas' },
      { name: 'Agente de políticas', role: 'Recupera evidencia', tool: 'buscar_politica_y_ruta', input: 'Reprogramación + ruta alternativa', output: 'Entrega alternativa mañana; POL-07 exige aprobación antes de reservar y notificar.', source: 'POL-07 · LOG-12', node: 'conocimiento' },
      { name: 'Agente de resolución', role: 'Prepara una acción, no la ejecuta', tool: 'preparar_propuesta', input: '6 unidades · San Martín · mañana', output: 'Borrador: reservar 6, reprogramar entrega y preparar aviso. Esperando decisión humana.', source: 'ERP-42 · POL-07', node: 'aprobacion' }
    ],
    action: 'Reservar y reprogramar',
    draft: 'Reservar 6 monitores de San Martín para PED-1042 y proponer entrega mañana. Notificar a Sucursal Centro una vez registrada la aprobación.',
    outcome: 'Reserva RES-1042 registrada: 6 monitores. Pedido reprogramado para mañana y aviso en la bandeja de salida simulada.',
    result: [['Reserva', 'RES-1042 · 6 unidades'], ['Stock restante', '2 unidades en San Martín'], ['Pedido', 'Reprogramado para mañana'], ['Aviso', 'MSG-1042 · preparado en bandeja simulada']]
  },
  solicitud: {
    name: 'Solicitud interna',
    company: 'Distribuidora Horizonte',
    reference: 'SOL-208',
    title: 'Un acceso que no debería resolverse por correo.',
    objective: 'Dar acceso temporal, con el alcance correcto y una decisión trazable.',
    description: 'Una persona del equipo Comercial solicita consultar el tablero de ventas durante una semana.',
    event: 'Portal · Nueva solicitud de acceso',
    customer: 'Equipo Comercial',
    facts: [
      ['Solicitud', 'SOL-208 · tablero de ventas'],
      ['Área solicitante', 'Comercial'],
      ['Permiso solicitado', 'Solo lectura · 7 días'],
      ['Validación', 'Área habilitada por la política'],
      ['Decisión', 'Requiere responsable autorizado']
    ],
    sources: [
      { id: 'SOL-208', title: 'Formulario de acceso', detail: 'Solicitud ficticia del equipo Comercial: tablero de ventas, solo lectura y 7 días. No contiene datos personales reales.' },
      { id: 'CAT-03', title: 'Catálogo de aplicaciones', detail: 'Tablero de ventas: información comercial interna. El rol de consulta no permite exportar ni modificar datos en el diseño propuesto.' },
      { id: 'POL-12', title: 'Política de acceso temporal', detail: 'Comercial puede solicitar lectura por un máximo de 7 días. Un responsable autorizado debe aprobar y el backend debe aplicar y verificar la caducidad.' }
    ],
    prompts: ['¿Qué pide la solicitud SOL-208?', '¿Cumple con la política?', '¿En qué fuentes te basás?'],
    agents: [
      { name: 'Coordinador', role: 'Clasifica la solicitud', tool: 'clasificar_caso', input: 'SOL-208 · acceso a tablero', output: 'Separar validación de elegibilidad, alcance y aprobación del responsable.', source: 'SOL-208', node: 'orquestacion' },
      { name: 'Agente de solicitudes', role: 'Consulta el catálogo', tool: 'consultar_solicitud', input: 'Equipo Comercial · tablero de ventas', output: 'Solicitud completa: lectura durante 7 días. Aplicación identificada en CAT-03.', source: 'SOL-208 · CAT-03', node: 'herramientas' },
      { name: 'Agente de políticas', role: 'Verifica condiciones', tool: 'buscar_politica_acceso', input: 'Área Comercial · lectura · 7 días', output: 'Cumple las condiciones de POL-12. Esto no sustituye la aprobación del responsable.', source: 'POL-12', node: 'conocimiento' },
      { name: 'Agente de resolución', role: 'Prepara el permiso mínimo', tool: 'preparar_propuesta', input: 'Lectura · tablero de ventas · 7 días', output: 'Borrador listo para aprobación. No se asignó ningún permiso todavía.', source: 'POL-12 · CAT-03', node: 'aprobacion' }
    ],
    action: 'Aprobar acceso temporal',
    draft: 'Asignar acceso de lectura al tablero de ventas por 7 días para SOL-208. Registrar aprobación, vencimiento y aviso. Sin permisos de edición ni exportación.',
    outcome: 'Acceso ACC-208 registrado en la simulación con lectura por 7 días. Aviso preparado y vencimiento propuesto; no se modificó ninguna cuenta real.',
    result: [['Registro', 'ACC-208 · SOL-208'], ['Alcance', 'Tablero de ventas · lectura'], ['Vigencia propuesta', '7 días · no hay caducidad real en esta demo'], ['Aviso', 'MSG-208 · preparado en bandeja simulada']]
  }
};

export const models = {
  conversacional: { name: 'GPT-4.1 mini', subtitle: 'Guion A · respuesta directa', description: 'Perfil ilustrativo de respuesta breve. No es una salida generada por este modelo.' },
  analitico: { name: 'GPT-4.1', subtitle: 'Guion B · respuesta estructurada', description: 'Perfil ilustrativo de respuesta estructurada. No es una salida generada por este modelo ni muestra su razonamiento interno.' }
};

export function initialState() {
  return { step: 0, status: 'idle', event: false, trace: [], decision: null, result: null };
}

export function transition(state, event, caseId, role = 'responsable') {
  const scenario = cases[caseId];
  if (!scenario) throw new Error('El caso no existe.');
  if (event === 'trigger') {
    if (state.status !== 'idle' || state.event) throw new Error('El evento ya fue recibido. Reiniciá el caso para repetirlo.');
    return { ...state, event: true, trace: [...state.trace, 'Evento recibido en la cola simulada.'] };
  }
  if (event === 'step') {
    if (!['idle', 'analyzing'].includes(state.status)) throw new Error('El análisis ya terminó. Revisá la propuesta o reiniciá el caso.');
    const agent = scenario.agents[state.step];
    if (!agent) throw new Error('No quedan pasos pendientes.');
    const step = state.step + 1;
    return { ...state, step, status: step === scenario.agents.length ? 'review' : 'analyzing', trace: [...state.trace, `${agent.name}: ${agent.output}`] };
  }
  if (event === 'approve' || event === 'reject') {
    if (state.status !== 'review') throw new Error('Primero completá el análisis y revisá la propuesta.');
    if (role !== 'responsable') throw new Error('El perfil Observador no puede tomar esta decisión. Seleccioná Responsable para simular una aprobación autorizada.');
    return { ...state, status: event === 'approve' ? 'approved' : 'rejected', decision: event, trace: [...state.trace, event === 'approve' ? 'Responsable: propuesta aprobada. Acción habilitada, todavía no ejecutada.' : 'Responsable: propuesta rechazada. No se ejecutó ninguna acción.'] };
  }
  if (event === 'execute') {
    if (state.status !== 'approved' || role !== 'responsable') throw new Error('La acción requiere una aprobación vigente y el perfil Responsable.');
    const result = scenario.result.map(([label, value]) => [label, value]);
    return { ...state, status: 'completed', result, trace: [...state.trace, `Acción simulada completada: ${scenario.action}.`, 'Registro de auditoría y aviso generados en esta sesión.'] };
  }
  throw new Error('La operación solicitada no está disponible.');
}

const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function replyTo(text, caseId, modelId, state) {
  const scenario = cases[caseId];
  if (!scenario || !models[modelId]) throw new Error('El caso o el perfil de respuesta no existe.');
  const query = normalize(text.trim());
  if (!query) throw new Error('Escribí una consulta antes de enviarla.');
  if (query.length > 800) throw new Error('Usá una consulta de hasta 800 caracteres.');
  let answer;
  let sources = [];
  let kind = 'consulta';
  const currentStatus = state.status === 'completed' ? scenario.outcome
    : state.status === 'rejected' ? 'La propuesta fue rechazada. No se ejecutó ninguna acción.'
      : state.status === 'approved' ? 'La propuesta está aprobada, pero todavía no se ejecutó ninguna acción.'
        : state.status === 'review' ? 'El análisis terminó. Falta la decisión humana; todavía no se ejecutó ninguna acción.'
          : 'El análisis y la aprobación están pendientes. Todavía no se ejecutó ninguna acción.';
  if (/aproba|aprueb|ejecut|reserva|otorga|asigna|envia|enviar/.test(query)) {
    answer = 'Puedo ayudarte a preparar la propuesta, pero este chat no aprueba ni ejecuta acciones. Completá el análisis en «Equipo de agentes» y revisá la decisión en «Automatización».';
    kind = 'control';
  } else if (/fuente|evidencia|basa|documento/.test(query)) {
    sources = scenario.sources.map(source => source.id);
    answer = scenario.sources.map(source => `${source.id} — ${source.title}: ${source.detail}`).join('\n\n');
  } else if (/estado|resultado|termin|registro/.test(query) && ['completed', 'rejected', 'approved', 'review'].includes(state.status)) {
    answer = state.status === 'completed' ? scenario.outcome : state.status === 'rejected' ? 'La propuesta fue rechazada. No hay cambios en el negocio ni avisos generados. Reiniciá el caso para explorar otra decisión.' : state.status === 'approved' ? 'La propuesta tiene aprobación, pero la acción todavía no se ejecutó. Podés ejecutarla en Automatización.' : 'El análisis terminó y hay una propuesta pendiente de revisión humana. Todavía no se ejecutó ninguna acción.';
  } else if (/alternativa|recom|resolver|solucion|politica|cumple|riesgo|propon/.test(query)) {
    sources = scenario.sources.map(source => source.id);
    answer = (caseId === 'pedido' ? 'La alternativa usa 6 unidades del depósito San Martín, con 8 disponibles en el inventario inicial, y entrega mañana según LOG-12. Quedarían 2 unidades. POL-07 exige aprobación antes de reservar o notificar.' : 'La solicitud de lectura por 7 días está dentro de POL-12 para Comercial. El alcance propuesto es acceso mínimo al tablero, sin edición ni exportación. La elegibilidad no sustituye la aprobación.') + `\n\nEstado actual: ${currentStatus}`;
  } else if (/pedido|1042|demor|stock|monito|solicitud|208|acceso|pide|paso|hola|resum|situacion/.test(query)) {
    sources = [scenario.sources[0].id];
    answer = (caseId === 'pedido' ? 'Al inicio, PED-1042 tiene 6 monitores pendientes y no salió del depósito habitual porque no hay stock. San Martín tiene 8 unidades en el inventario inicial.' : 'SOL-208 solicita acceso de solo lectura al tablero de ventas durante 7 días para el equipo Comercial.') + `\n\nEstado actual: ${currentStatus}`;
  } else {
    kind = 'limite';
    answer = `Esta demo no tiene un modelo conectado y no puede responder preguntas generales. Probá las consultas sugeridas sobre ${scenario.reference}, su política, las alternativas o las fuentes. No ingreses información real.`;
  }
  if (modelId === 'analitico' && kind === 'consulta') {
    answer = `Análisis del caso ${scenario.reference}\n\n${answer}\n\nSiguiente paso: ${state.status === 'completed' ? 'consultar el resultado y la trazabilidad.' : 'revisar evidencia y mantener la aprobación humana antes de cualquier cambio.'}`;
  }
  return { text: answer, sources, kind, model: models[modelId].name };
}
