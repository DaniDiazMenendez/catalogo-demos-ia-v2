export const cases = {
  transferencia: {
    name: 'Transferencia pendiente',
    company: 'Banco Horizonte · ficticio',
    reference: 'TRF-1042',
    title: 'El débito figura, la acreditación todavía no.',
    objective: 'Investigar el estado y escalar el reclamo sin duplicar la transferencia.',
    description: 'Un cliente consulta una transferencia interbancaria debitada que el destinatario todavía no ve acreditada. El operador necesita evidencia antes de responder.',
    event: 'Banca digital · Consulta por transferencia',
    system: 'Core bancario + conciliación',
    target: 'CRM de reclamos',
    boundary: 'Esta gestión no reenvía dinero, no revierte el débito ni confirma la acreditación. No hay un plazo de resolución garantizado.',
    welcome: 'Hay una transferencia pendiente de confirmación. Podemos revisar el movimiento, consultar conciliación y preparar un reclamo trazable sin repetir la operación.',
    summary: 'TRF-1042 registra un débito de 125.000 unidades monetarias ficticias. La conciliación inicial está pendiente y no hay confirmación de acreditación. Eso no prueba pérdida de fondos ni habilita un reenvío.',
    recommendation: 'El circuito propuesto es abrir una investigación en Operaciones de pagos, adjuntar la referencia de conciliación y preparar un aviso sin prometer una fecha. La política ficticia POL-TRF exige revisión humana y prohíbe repetir la transferencia desde este flujo.',
    facts: [
      ['Operación', 'TRF-1042 · cuenta ••4821'],
      ['Importe ilustrativo', '125.000 u.m. · moneda ficticia'],
      ['Core bancario', 'Débito registrado'],
      ['Conciliación', 'Pendiente de confirmación'],
      ['Gestión propuesta', 'Investigación en Operaciones de pagos']
    ],
    sources: [
      { id: 'CORE-42', title: 'Movimiento bancario sintético', detail: 'TRF-1042: débito por 125.000 u.m., cuenta enmascarada ••4821. No contiene una cuenta ni una transacción reales.' },
      { id: 'CONC-18', title: 'Estado de conciliación', detail: 'Referencia de prueba CONC-18: sin confirmación final del banco receptor. El estado pendiente no permite inferir acreditación, reversa ni fraude.' },
      { id: 'POL-TRF', title: 'Circuito ficticio de reclamos', detail: 'Abrir investigación en Operaciones de pagos con revisión humana. No repetir ni revertir la transferencia desde este circuito. No representa regulación ni plazos de una jurisdicción.' }
    ],
    prompts: ['¿Qué pasó con la transferencia TRF-1042?', '¿Cómo gestionamos el reclamo?', '¿En qué fuentes te basás?'],
    agents: [
      { name: 'Coordinador bancario', role: 'Clasifica la consulta y delimita el caso', tool: 'clasificar_caso', input: 'TRF-1042 · consulta autenticada del operador', output: 'Delegar consulta del movimiento y conciliación. No iniciar otra transferencia.', source: 'CORE-42', node: 'orquestacion' },
      { name: 'Agente de pagos', role: 'Consulta el core y la conciliación', tool: 'consultar_transferencia', input: 'TRF-1042 · alcance de lectura del caso', output: 'Débito registrado. CONC-18 sigue pendiente; no hay evidencia de acreditación final.', source: 'CORE-42 · CONC-18', node: 'herramientas' },
      { name: 'Agente de políticas', role: 'Recupera el circuito aplicable', tool: 'buscar_politica_reclamos', input: 'Transferencia pendiente · POL-TRF', output: 'Preparar investigación de pagos. Sin reenvío, reversa ni plazo de resolución prometido.', source: 'POL-TRF', node: 'conocimiento' },
      { name: 'Agente de resolución', role: 'Prepara el reclamo y el borrador de respuesta', tool: 'preparar_propuesta', input: 'TRF-1042 + CORE-42 + CONC-18 + POL-TRF', output: 'Propuesta: abrir reclamo en Operaciones de pagos y preparar aviso. Requiere aprobación humana.', source: 'CORE-42 · CONC-18 · POL-TRF', node: 'aprobacion' }
    ],
    action: 'Registrar reclamo de transferencia',
    draft: 'Crear REC-1042 en el CRM, asignarlo a Operaciones de pagos y adjuntar CORE-42 y CONC-18. Preparar un aviso de investigación pendiente, sin confirmar acreditación ni prometer un plazo.',
    outcome: 'Reclamo REC-1042 registrado en el CRM simulado y asignado a Operaciones de pagos. El aviso quedó en borrador. La transferencia continúa pendiente: no se movió dinero ni se confirmó la acreditación.',
    result: [['Reclamo', 'REC-1042 · TRF-1042'], ['Responsable', 'Operaciones de pagos'], ['Estado financiero', 'Pendiente de confirmación · sin cambios'], ['Comunicación', 'MSG-1042 · borrador, no enviado']]
  },
  tarjeta: {
    name: 'Consumo desconocido',
    company: 'Banco Horizonte · ficticio',
    reference: 'TAR-208',
    title: 'Un consumo que el cliente no reconoce.',
    objective: 'Ordenar la evidencia y derivar la disputa sin declarar fraude ni prometer un reintegro.',
    description: 'El cliente desconoce un consumo en su tarjeta. El equipo de atención necesita preparar el expediente y derivarlo al área especializada.',
    event: 'Atención digital · Consumo desconocido',
    system: 'Procesador de tarjetas + CRM',
    target: 'CRM de disputas',
    boundary: 'Registrar la disputa no prueba fraude, no reintegra fondos ni bloquea la tarjeta. Las medidas de protección requieren un circuito específico y autorizado, fuera de esta demo.',
    welcome: 'Hay un consumo desconocido por revisar. Podemos consultar el movimiento enmascarado, recuperar el procedimiento y preparar una disputa para el equipo especializado.',
    summary: 'TAR-208 corresponde a un consumo contabilizado de 38.500 u.m. en Comercio Demo 17, tarjeta ••6042. El cliente no lo reconoce; ese reporte no constituye por sí solo evidencia concluyente de fraude.',
    recommendation: 'Se propone crear un expediente de disputa y derivarlo al equipo de Tarjetas, con la evidencia disponible y un aviso de recepción en borrador. POL-TAR es una política ficticia: no decide reintegros, contracargos ni bloqueos automáticos.',
    facts: [
      ['Caso', 'TAR-208 · tarjeta ••6042'],
      ['Importe ilustrativo', '38.500 u.m. · moneda ficticia'],
      ['Comercio', 'Comercio Demo 17 · sintético'],
      ['Movimiento', 'Contabilizado · desconocido por el cliente'],
      ['Gestión propuesta', 'Expediente de disputa para Tarjetas']
    ],
    sources: [
      { id: 'MOV-208', title: 'Movimiento de tarjeta sintético', detail: 'Consumo de prueba contabilizado por 38.500 u.m. en Comercio Demo 17. Solo se muestra ••6042; no se almacena PAN completo, CVV ni credenciales.' },
      { id: 'CRM-62', title: 'Reporte del cliente', detail: 'El cliente ficticio declara no reconocer el consumo. Es un reporte inicial para investigar, no un dictamen de fraude ni de responsabilidad.' },
      { id: 'POL-TAR', title: 'Circuito ficticio de disputas', detail: 'Preparar expediente con revisión humana y derivar al área de Tarjetas. Reintegros, contracargos y medidas de protección son procesos separados. No representa reglas de una red de tarjetas ni normativa local.' }
    ],
    prompts: ['¿Qué reportó el cliente en TAR-208?', '¿Cómo gestionamos la disputa?', '¿En qué fuentes te basás?'],
    agents: [
      { name: 'Coordinador bancario', role: 'Clasifica el reporte, sin concluir fraude', tool: 'clasificar_caso', input: 'TAR-208 · consumo desconocido', output: 'Delegar lectura del movimiento y del reporte; separar disputa de reintegro o bloqueo.', source: 'MOV-208', node: 'orquestacion' },
      { name: 'Agente de tarjetas', role: 'Reúne la evidencia del movimiento', tool: 'consultar_consumo', input: 'TAR-208 · referencia tokenizada · lectura', output: 'Movimiento contabilizado por 38.500 u.m. y reporte del cliente disponibles. No hay conclusión de fraude.', source: 'MOV-208 · CRM-62', node: 'herramientas' },
      { name: 'Agente de políticas', role: 'Identifica el circuito de disputa', tool: 'buscar_politica_disputa', input: 'Consumo desconocido · POL-TAR', output: 'Preparar expediente para Tarjetas. No autorizar reintegros ni medidas sobre la tarjeta desde este flujo.', source: 'POL-TAR', node: 'conocimiento' },
      { name: 'Agente de resolución', role: 'Prepara la derivación y la respuesta', tool: 'preparar_propuesta', input: 'TAR-208 + MOV-208 + CRM-62 + POL-TAR', output: 'Propuesta: crear disputa y asignarla al equipo de Tarjetas, con aprobación humana.', source: 'MOV-208 · CRM-62 · POL-TAR', node: 'aprobacion' }
    ],
    action: 'Registrar expediente de disputa',
    draft: 'Crear DIS-208 en el CRM con MOV-208 y CRM-62, asignarlo al equipo de Tarjetas y preparar el acuse de recepción. Mantener el movimiento en investigación, sin reintegro ni bloqueo desde este circuito.',
    outcome: 'Expediente DIS-208 registrado en el CRM simulado y derivado al equipo de Tarjetas. El acuse quedó en borrador. No se declaró fraude, no se reintegraron fondos y no se bloqueó la tarjeta.',
    result: [['Expediente', 'DIS-208 · TAR-208'], ['Responsable', 'Equipo de Tarjetas'], ['Estado financiero', 'En investigación · sin reintegro'], ['Comunicación', 'MSG-208 · borrador, no enviado']]
  },
  alta: {
    name: 'Alta con documentos faltantes',
    company: 'Banco Horizonte · ficticio',
    reference: 'ALT-315',
    title: 'Un alta detenida por documentación incompleta.',
    objective: 'Detectar qué falta y preparar el pedido correcto sin aprobar la apertura de la cuenta.',
    description: 'Un expediente de alta digital llegó al equipo de Vinculación. Tiene dos documentos recibidos y un comprobante faltante; aún no completó la validación de identidad y debida diligencia.',
    event: 'Alta digital · Expediente incompleto',
    system: 'Gestor documental + plataforma de alta',
    target: 'Plataforma de alta · tareas documentales',
    boundary: 'Completar una lista de documentos no valida identidad ni debida diligencia. Esta gestión no abre cuentas, no aprueba clientes ni decide elegibilidad crediticia.',
    welcome: 'Hay un expediente de alta incompleto. Podemos revisar la lista documental, identificar el faltante y preparar una tarea de seguimiento sin aprobar al cliente.',
    summary: 'ALT-315 tiene dos documentos recibidos y un comprobante de domicilio faltante según la lista ficticia del producto. Recibido no significa validado: identidad y debida diligencia siguen pendientes.',
    recommendation: 'Se propone registrar una tarea documental para Vinculación y preparar un pedido del comprobante faltante por un canal seguro. POL-ALT es una lista ilustrativa, no una exigencia regulatoria universal. La apertura debe permanecer pendiente de las validaciones independientes.',
    facts: [
      ['Expediente', 'ALT-315 · perfil sintético CL-315'],
      ['Recibidos, sin validar', 'Documento de identidad + formulario'],
      ['Faltante de la lista demo', 'Comprobante de domicilio'],
      ['Identidad / debida diligencia', 'Pendientes · no evaluadas por la IA'],
      ['Gestión propuesta', 'Tarea documental para Vinculación']
    ],
    sources: [
      { id: 'EXP-315', title: 'Expediente de alta sintético', detail: 'ALT-315 contiene metadatos de dos documentos recibidos y un faltante. No incluye imágenes, identificaciones ni datos personales reales. Recibido no implica autenticidad ni validación.' },
      { id: 'DOC-09', title: 'Lista documental ilustrativa', detail: 'Para este producto ficticio se muestran documento de identidad, formulario y comprobante de domicilio. La lista no representa requisitos de todos los bancos o países.' },
      { id: 'POL-ALT', title: 'Circuito ficticio de vinculación', detail: 'Registrar el faltante y preparar contacto por canal seguro, con revisión humana. Identidad, debida diligencia y apertura se resuelven por controles independientes; el LLM no los aprueba.' }
    ],
    prompts: ['¿Qué falta en el expediente ALT-315?', '¿Cómo seguimos con el alta?', '¿En qué fuentes te basás?'],
    agents: [
      { name: 'Coordinador bancario', role: 'Identifica un seguimiento documental', tool: 'clasificar_caso', input: 'ALT-315 · expediente incompleto', output: 'Delegar revisión de metadatos y lista documental. No solicitar una decisión de apertura.', source: 'EXP-315', node: 'orquestacion' },
      { name: 'Agente documental', role: 'Contrasta recibidos y faltantes', tool: 'consultar_expediente', input: 'ALT-315 · metadatos autorizados, sin imágenes', output: 'Dos documentos recibidos; falta comprobante de domicilio. Identidad y debida diligencia no validadas.', source: 'EXP-315 · DOC-09', node: 'herramientas' },
      { name: 'Agente de políticas', role: 'Consulta el circuito de vinculación', tool: 'buscar_politica_alta', input: 'Producto ficticio · DOC-09 · POL-ALT', output: 'Solicitar solo el faltante por canal seguro. La lista documental no sustituye validación de identidad ni debida diligencia.', source: 'DOC-09 · POL-ALT', node: 'conocimiento' },
      { name: 'Agente de resolución', role: 'Prepara seguimiento, no aprobación del cliente', tool: 'preparar_propuesta', input: 'ALT-315 + faltante + POL-ALT', output: 'Propuesta: registrar tarea de Vinculación y preparar solicitud documental, con aprobación humana.', source: 'EXP-315 · DOC-09 · POL-ALT', node: 'aprobacion' }
    ],
    action: 'Registrar seguimiento documental',
    draft: 'Crear SEG-315 para Vinculación y preparar un pedido del comprobante faltante por el canal seguro. No adjuntar documentos personales al chat. Mantener pendiente la apertura, identidad y debida diligencia.',
    outcome: 'Tarea SEG-315 registrada en la plataforma de alta simulada. La solicitud del documento quedó en borrador. La cuenta no fue abierta y la validación de identidad y debida diligencia continúa pendiente.',
    result: [['Seguimiento', 'SEG-315 · ALT-315'], ['Responsable', 'Equipo de Vinculación'], ['Apertura de cuenta', 'Pendiente · no autorizada'], ['Comunicación', 'MSG-315 · borrador para canal seguro']]
  }
};

export const models = {
  conversacional: { name: 'GPT-4.1 mini', subtitle: 'Guion A · respuesta directa', description: 'Perfil ilustrativo de respuesta breve. No es una salida generada por este modelo.' },
  analitico: { name: 'GPT-4.1', subtitle: 'Guion B · respuesta estructurada', description: 'Perfil ilustrativo de respuesta estructurada. No es una salida generada por este modelo ni muestra su razonamiento interno.' }
};

export function initialState() {
  return { step: 0, status: 'idle', event: false, trace: [], decision: null, result: null };
}

export function agentFlow(caseId) {
  const scenario = cases[caseId];
  if (!scenario) throw new Error('El caso no existe.');
  return [
    { name: 'Canal y API autorizada', role: 'Identidad, referencia y datos mínimos', input: scenario.event, output: `Validar el alcance de ${scenario.reference} antes de enviar contexto a Foundry. Solo datos sintéticos en esta demo.`, source: scenario.sources[0].id, node: 'api' },
    ...scenario.agents,
    { name: 'Responsable del banco', role: 'Decisión humana fuera del modelo', input: scenario.draft, output: 'Aprobar la gestión habilita al ejecutor; rechazar termina el recorrido sin cambios. No es aprobación de una operación financiera ni del cliente.', source: scenario.sources.at(-1).id, node: 'aprobacion' },
    { name: 'Ejecutor y auditoría', role: scenario.action, input: 'Propuesta aprobada + autorización revalidada + clave de idempotencia', output: scenario.outcome, source: scenario.target, node: 'ejecucion' }
  ];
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
          : state.status === 'analyzing' ? 'El análisis está en curso. Todavía no hay propuesta aprobada ni acción ejecutada.'
            : 'El análisis y la aprobación están pendientes. Todavía no se ejecutó ninguna acción.';
  if (/aproba|aprueb|ejecut|reserva|otorga|asigna|envia|enviar|reenvia|revert|reversa|reintegra|devolv|bloque|desbloque|abri.*cuenta|abrir.*cuenta|abre.*cuenta/.test(query)) {
    answer = 'Puedo ayudarte a preparar la propuesta, pero este chat no aprueba ni ejecuta acciones. Completá el análisis en «Equipo de agentes» y revisá la decisión en «Automatización».';
    answer += `\n\n${scenario.boundary}`;
    kind = 'control';
  } else if (/fuente|evidencia|basa/.test(query)) {
    sources = scenario.sources.map(source => source.id);
    answer = scenario.sources.map(source => `${source.id} — ${source.title}: ${source.detail}`).join('\n\n');
  } else if (/estado|resultado|termin|registro/.test(query) && ['completed', 'rejected', 'approved', 'review'].includes(state.status)) {
    answer = state.status === 'completed' ? scenario.outcome : state.status === 'rejected' ? 'La propuesta fue rechazada. No hay cambios en el negocio ni avisos generados. Reiniciá el caso para explorar otra decisión.' : state.status === 'approved' ? 'La propuesta tiene aprobación, pero la acción todavía no se ejecutó. Podés ejecutarla en Automatización.' : 'El análisis terminó y hay una propuesta pendiente de revisión humana. Todavía no se ejecutó ninguna acción.';
  } else if (/alternativa|recom|resolver|solucion|politica|cumple|riesgo|propon|gestiona|seguimos|siguiente|como.*seguir|fraude|reintegro|plazo|debida diligencia|identidad/.test(query)) {
    sources = scenario.sources.map(source => source.id);
    answer = `${scenario.recommendation}\n\nEstado actual: ${currentStatus}`;
  } else if (/transferencia|trf|1042|tarjeta|tar-|208|consumo|report|alta|315|expediente|falta|document|debito|acredita|concili|pide|paso|hola|resum|situacion|estado/.test(query)) {
    sources = scenario.sources.slice(0, 2).map(source => source.id);
    answer = `${scenario.summary}\n\nEstado actual: ${currentStatus}`;
  } else {
    kind = 'limite';
    answer = `Esta demo no tiene un modelo conectado y no puede responder preguntas generales. Probá las consultas sugeridas sobre ${scenario.reference}, su política, las alternativas o las fuentes. No ingreses información real.`;
  }
  if (modelId === 'analitico' && kind === 'consulta') {
    answer = `Análisis del caso ${scenario.reference}\n\n${answer}\n\nSiguiente paso: ${state.status === 'completed' ? 'consultar el resultado y la trazabilidad.' : 'revisar evidencia y mantener la aprobación humana antes de cualquier cambio.'}`;
  }
  return { text: answer, sources, kind, model: models[modelId].name };
}
