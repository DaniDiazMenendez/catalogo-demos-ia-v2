export const caseFile = {
  id: 'SRV-01',
  ticket: 'INC-4728',
  customer: 'Cliente de servicios gestionados',
  subject: 'La estación de trabajo no completa el arranque',
  message: 'Desde esta mañana la estación no completa el arranque. Adjunto una foto del código que aparece en pantalla.',
  equipment: 'Estación de trabajo · WS-204',
  error: 'E-104',
  manual: 'KB-284 · Diagnóstico de alimentación',
  part: 'PSU-65 · módulo de alimentación',
  providerAgent: 'Agente de diagnóstico del fabricante',
  qualityCriteria: [
    'Clasificación y equipo identificados',
    'Diagnóstico vinculado a manuales',
    'Cobertura SLA validada antes de actuar',
    'Resultado y fuente registrados en la traza'
  ],
  exampleCost: 'USD 0,18'
};

const node = (id, x, y, label, detail, kind = 'agent') => ({ id, x, y, label, detail, kind });
const step = (nodes, actor, action, evidence, result) => ({ nodes, actor, action, evidence, result });

export const architecturePatterns = [
  {
    id: 'secuencial',
    page: '201',
    name: 'Secuencial',
    stamp: '01 / CADENA',
    summary: 'Cada especialista recibe la salida del paso anterior; el control y la auditoría siguen una ruta predecible.',
    suitable: 'Procesos estables, SLA definidos y necesidad de explicar cada handoff.',
    tradeoff: 'Más simple de gobernar; si una consulta tarda, retrasa los pasos siguientes.',
    requirements: [
      'Definir entradas y salidas tipadas para cada agente.',
      'Orquestar el orden, reintentos y límites de tiempo.',
      'Mantener la búsqueda de manuales y la consulta contractual como herramientas de solo lectura.',
      'Validar la política antes de habilitar una acción remota o una visita.'
    ],
    nodes: [
      node('ticket', 86, 128, 'EMAIL + FOTO', 'Canal / adjunto', 'channel'),
      node('triage', 266, 128, 'ORQUESTADOR', 'Clasifica y enruta'),
      node('technical', 446, 128, 'AG. TÉCNICO', 'Consulta manuales'),
      node('contracts', 626, 128, 'AG. CONTRATOS', 'Valida SLA'),
      node('policy', 806, 128, 'SLA GATE', 'Política / aprobación', 'control'),
      node('action', 986, 128, 'SALIDA', 'Remoto / técnico', 'action')
    ],
    edges: [
      { from: 'ticket', to: 'triage' }, { from: 'triage', to: 'technical' },
      { from: 'technical', to: 'contracts' }, { from: 'contracts', to: 'policy' },
      { from: 'policy', to: 'action' }
    ],
    steps: [
      step(['triage'], 'Agente orquestador', 'Clasifica el email, asocia el equipo WS-204 y normaliza E-104.', 'Email + foto del error', 'Incidente de hardware · prioridad alta · equipo identificado.'),
      step(['technical'], 'Agente técnico', 'Busca el código en la base de manuales y propone un diagnóstico.', 'KB-284 · Diagnóstico de alimentación', 'E-104 apunta al módulo PSU-65; primero se propone una comprobación remota.'),
      step(['contracts'], 'Agente de contratos', 'Consulta cobertura y prioridad en el contrato de soporte.', 'Contrato de soporte · SLA prioritario', 'Cobertura vigente; no se ejecuta ninguna acción todavía.'),
      step(['policy'], 'Policy gate + responsable', 'Verifica el alcance y habilita la elección remota o el despacho con repuesto.', 'Reglas y confirmación humana', 'La política habilita la acción para este caso.')
    ]
  },
  {
    id: 'orquestador',
    page: '202',
    name: 'Orquestador',
    stamp: '02 / SUPERVISOR',
    summary: 'Un supervisor coordina especialistas en paralelo, reúne resultados y aplica una compuerta común antes de actuar.',
    suitable: 'Casos donde datos técnicos y contrato pueden investigarse a la vez.',
    tradeoff: 'Reduce esperas entre consultas; el supervisor debe resolver resultados incompletos o contradictorios.',
    requirements: [
      'Un coordinador con estado durable y delegaciones con propósito acotado.',
      'Técnico y contratos consultan fuentes autorizadas en paralelo.',
      'Poner timeout y política de respuesta parcial para cada rama.',
      'Aplicar una compuerta de autorización fuera de la decisión del modelo.'
    ],
    nodes: [
      node('ticket', 78, 128, 'EMAIL + FOTO', 'Canal / adjunto', 'channel'),
      node('supervisor', 250, 128, 'SUPERVISOR', 'Coordina / sintetiza'),
      node('technical', 444, 62, 'AG. TÉCNICO', 'Manual KB-284'),
      node('contracts', 444, 194, 'AG. CONTRATOS', 'Cobertura SLA'),
      node('policy', 694, 128, 'SLA GATE', 'Política / aprobación', 'control'),
      node('action', 910, 128, 'SALIDA', 'Remoto / técnico', 'action')
    ],
    edges: [
      { from: 'ticket', to: 'supervisor' }, { from: 'supervisor', to: 'technical' },
      { from: 'supervisor', to: 'contracts' }, { from: 'technical', to: 'policy' },
      { from: 'contracts', to: 'policy' }, { from: 'policy', to: 'action' }
    ],
    steps: [
      step(['supervisor'], 'Agente supervisor', 'Clasifica el incidente y delega dos consultas independientes.', 'Email + foto del error', 'Hardware · prioridad alta · dos ramas listas para consulta.'),
      step(['technical', 'contracts'], 'Agentes especialistas · paralelo', 'Consulta manuales y cobertura SLA en paralelo.', 'KB-284 + contrato de soporte', 'Diagnóstico PSU-65 y cobertura vigente vuelven al supervisor.'),
      step(['supervisor'], 'Agente supervisor', 'Compara evidencia, detecta faltantes y prepara la propuesta.', 'Resultados de técnico y contratos', 'La propuesta remota incluye contingencia de visita con PSU-65.'),
      step(['policy'], 'Policy gate + responsable', 'Verifica alcance, permiso y evidencia antes de pasar a la decisión humana.', 'Reglas y confirmación humana', 'La política habilita la acción para este caso.')
    ]
  },
  {
    id: 'autonomos',
    page: '203',
    name: 'Autónomos con límites',
    stamp: '03 / HANDOFF',
    summary: 'Los agentes expertos proponen handoffs entre sí sin un supervisor central; el runtime limita rutas y presupuesto.',
    suitable: 'Trabajo variable que requiere escoger especialistas según evidencia encontrada.',
    tradeoff: 'Más flexible; exige catálogo de capacidades, límites, observabilidad y una política externa al equipo de agentes.',
    requirements: [
      'Registrar capacidades y esquemas permitidos para cada agente.',
      'Limitar herramientas, número de handoffs, tiempo y datos disponibles.',
      'Mantener identidad y permisos por herramienta, nunca por prompt.',
      'Conservar el policy gate y la aprobación humana antes de cambios operativos.'
    ],
    nodes: [
      node('ticket', 78, 128, 'EMAIL + FOTO', 'Canal / adjunto', 'channel'),
      node('triage', 250, 128, 'AG. TRIAGE', 'Primer handoff'),
      node('technical', 456, 62, 'AG. TÉCNICO', 'Puede ceder al experto'),
      node('contracts', 456, 194, 'AG. CONTRATOS', 'Revisa SLA / cobertura'),
      node('policy', 700, 128, 'SLA GATE', 'Límite fuera de agentes', 'control'),
      node('action', 914, 128, 'SALIDA', 'Remoto / técnico', 'action')
    ],
    edges: [
      { from: 'ticket', to: 'triage' }, { from: 'triage', to: 'technical' },
      { from: 'technical', to: 'contracts' }, { from: 'contracts', to: 'technical' },
      { from: 'contracts', to: 'policy' }, { from: 'policy', to: 'action' }
    ],
    steps: [
      step(['triage'], 'Agente de triage', 'Clasifica el incidente y entrega el caso al especialista técnico.', 'Email + foto del error', 'Hardware · prioridad alta · handoff autorizado.'),
      step(['technical'], 'Agente técnico', 'Busca E-104 en los manuales y devuelve hallazgo con fuente.', 'KB-284 · Diagnóstico de alimentación', 'PSU-65 es la pieza asociada; el agente pide validar SLA.'),
      step(['contracts'], 'Agente de contratos', 'Valida cobertura y devuelve condiciones al técnico.', 'Contrato de soporte · SLA prioritario', 'Cobertura vigente; la decisión no se delega al agente.'),
      step(['policy'], 'Policy gate + responsable', 'Aplica la regla externa y solicita confirmación para el siguiente paso.', 'Presupuesto de ejecución + aprobación humana', 'La ruta termina en una acción acotada y auditable.')
    ]
  },
  {
    id: 'externos',
    page: '204',
    name: 'Agente externo',
    stamp: '04 / FEDERADO',
    summary: 'Un adaptador entrega contexto mínimo a un agente de otro proveedor y valida su respuesta antes de usarla.',
    suitable: 'Sumar diagnóstico de fabricante o agentes ya desarrollados por el proveedor del cliente.',
    tradeoff: 'Reutiliza capacidades existentes; añade una frontera de identidad, contrato de datos y observabilidad que hay que operar.',
    requirements: [
      'Acordar endpoint y protocolo con el proveedor antes de integrar.',
      'Autenticar el adaptador, limitar scopes y enviar solo datos aprobados.',
      'Validar esquema, fuente, timeout y errores de la respuesta externa.',
      'Propagar un ID de traza común y registrar costo, latencia y evaluación.',
      'No aceptar que el agente externo autorice una sesión remota o un despacho.'
    ],
    nodes: [
      node('ticket', 68, 128, 'EMAIL + FOTO', 'Canal / adjunto', 'channel'),
      node('adapter', 236, 128, 'ADAPTADOR', 'Identidad + esquema', 'control'),
      node('partner', 426, 62, 'AG. PROVEEDOR', 'Diagnóstico fabricante', 'external'),
      node('technical', 426, 194, 'AG. TÉCNICO', 'Verifica manual propio'),
      node('contracts', 606, 128, 'AG. CONTRATOS', 'Valida SLA'),
      node('policy', 786, 128, 'SLA GATE', 'Control interno', 'control'),
      node('action', 966, 128, 'SALIDA', 'Remoto / técnico', 'action')
    ],
    edges: [
      { from: 'ticket', to: 'adapter' }, { from: 'adapter', to: 'partner', external: true },
      { from: 'partner', to: 'technical', external: true }, { from: 'technical', to: 'contracts' },
      { from: 'contracts', to: 'policy' }, { from: 'policy', to: 'action' }
    ],
    steps: [
      step(['adapter'], 'Adaptador de integración', 'Filtra contexto y valida el contrato antes de invocar un agente de otro proveedor.', 'Contrato de integración · especificación requerida', 'Se comparte solo el código E-104 y el modelo del equipo.'),
      step(['partner'], caseFile.providerAgent, 'Devuelve una hipótesis de diagnóstico con una referencia de evidencia.', 'Respuesta estructurada del proveedor', 'La respuesta se valida contra fuente y esquema antes de usarla.'),
      step(['technical'], 'Agente técnico interno', 'Contrasta la hipótesis externa con el manual autorizado.', 'KB-284 · Diagnóstico de alimentación', 'La recomendación coincide con PSU-65; queda vinculada a KB-284.'),
      step(['contracts'], 'Agente de contratos', 'Valida cobertura y SLA en el sistema contractual interno.', 'Contrato de soporte · SLA prioritario', 'Cobertura vigente. El proveedor externo no ve el contrato.'),
      step(['policy'], 'Policy gate + responsable', 'Aplica autorización interna y confirma la acción permitida.', 'Política interna + confirmación humana', 'Solo la capa interna habilita el siguiente paso.')
    ]
  }
];

export const patternById = Object.fromEntries(architecturePatterns.map(pattern => [pattern.id, pattern]));
export const pageById = Object.fromEntries(architecturePatterns.map(pattern => [pattern.page, pattern.id]));

export const referenceArchitecture = [
  {
    label: '01 · Ingreso',
    title: 'Email + ITSM',
    description: 'Recepción, identidad del cliente, antivirus, extracción de adjunto y apertura o actualización del ticket.',
    kind: 'channel'
  },
  {
    label: '02 · Contexto',
    title: 'Manuales + SLA',
    description: 'Búsqueda con permisos sobre manuales; consulta de cobertura en fuente contractual vigente.',
    kind: 'knowledge'
  },
  {
    label: '03 · Agentes',
    title: 'Runtime + patrón',
    description: 'Orquestación elegida, contratos de herramientas, límites de ejecución y trazabilidad por paso.',
    kind: 'agent'
  },
  {
    label: '04 · Acciones',
    title: 'Remoto / Field Service',
    description: 'Sesión remota o agenda de técnico y repuesto, detrás de autorización, idempotencia y confirmación.',
    kind: 'action'
  },
  {
    label: '05 · Control',
    title: 'Identidad + evaluación',
    description: 'Políticas, auditoría, evaluación de calidad, costo y métricas necesarias para medir la línea base en el PoC.',
    kind: 'control'
  }
];

export const outcomes = {
  remote: {
    label: 'Resolver en remoto',
    title: 'Diagnóstico guiado completado',
    detail: 'La comprobación remota permite restablecer el servicio. No hace falta una visita técnica.',
    trace: 'Resolución remota registrada · servicio disponible',
    node: 'action'
  },
  visit: {
    label: 'Agendar técnico',
    title: 'Visita preparada con el repuesto correcto',
    detail: `Se prepara una visita técnica y se asigna ${caseFile.part}.`,
    trace: 'Visita preparada · repuesto asignado: PSU-65',
    node: 'action'
  }
};

export function initialState(patternId = 'orquestador') {
  if (!patternById[patternId]) throw new Error('Elegí una arquitectura disponible.');
  return {
    patternId,
    index: 0,
    outcome: null,
    trace: [{
      actor: 'Canal de soporte',
      detail: `Email recibido con foto del error ${caseFile.error} · ${caseFile.ticket}`,
      nodes: ['ticket'],
      evidence: 'Email y archivo adjunto'
    }]
  };
}

export function selectPattern(patternId) {
  return initialState(patternId);
}

export function advance(state) {
  if (state.outcome) throw new Error('El caso ya tiene un resultado.');
  const pattern = patternById[state.patternId];
  if (!pattern || state.index >= pattern.steps.length) throw new Error('La ruta ya completó el análisis.');
  const current = pattern.steps[state.index];
  return {
    ...state,
    index: state.index + 1,
    trace: [...state.trace, {
      actor: current.actor,
      detail: current.result,
      nodes: current.nodes,
      evidence: current.evidence
    }]
  };
}

export function completeCase(state, outcomeId) {
  const pattern = patternById[state.patternId];
  const outcome = outcomes[outcomeId];
  if (!pattern || state.index !== pattern.steps.length) throw new Error('Completá la ruta antes de elegir una salida.');
  if (!outcome) throw new Error('Elegí una salida disponible.');
  if (state.outcome) throw new Error('El caso ya tiene un resultado.');
  return {
    ...state,
    outcome: outcomeId,
    trace: [...state.trace, {
      actor: 'Gestión de soporte',
      detail: outcome.trace,
      nodes: [outcome.node],
      evidence: 'Confirmación del responsable'
    }]
  };
}
