export const caseFile = {
  id: 'SRV-01',
  ticket: 'INC-4728',
  customer: 'Norte Estudio · cuenta ficticia',
  subject: 'La estación de trabajo muestra un error al iniciar',
  message: 'Desde esta mañana la estación no completa el arranque. Adjunto una foto del código que aparece en pantalla.',
  equipment: 'Estación de trabajo · WS-204',
  error: 'E-104',
  manual: 'KB-284 · Diagnóstico de alimentación',
  part: 'PSU-65 · módulo de alimentación',
  qualityCriteria: [
    'Clasificación y equipo identificados',
    'Diagnóstico vinculado a un manual',
    'Cobertura SLA verificada antes de actuar',
    'Resolución o visita registrada en la traza'
  ],
  exampleCost: 'USD 0,18'
};

export const agentSteps = [
  {
    agent: 'Agente orquestador',
    role: 'Clasifica la solicitud y prepara el contexto mínimo.',
    output: 'Incidente de hardware · prioridad alta · equipo WS-204 · código E-104.',
    evidence: 'Email de soporte + foto adjunta',
    trace: 'Clasificación: hardware · prioridad alta · WS-204 · E-104'
  },
  {
    agent: 'Agente técnico',
    role: 'Busca el procedimiento pertinente en los manuales.',
    output: 'KB-284 vincula E-104 con el módulo PSU-65. Propone diagnóstico remoto; si el error persiste, reemplazo del módulo.',
    evidence: 'KB-284 · Diagnóstico de alimentación',
    trace: 'Manual KB-284 consultado · componente sugerido: PSU-65'
  },
  {
    agent: 'Agente de contratos',
    role: 'Verifica cobertura y prioridad antes de preparar el siguiente paso.',
    output: 'Cobertura vigente en el contrato de soporte. La prioridad alta está dentro del SLA; la acción queda sujeta a confirmación.',
    evidence: 'Contrato ficticio · SLA prioritario vigente',
    trace: 'Cobertura vigente · prioridad confirmada · sin acción externa'
  }
];

export const outcomes = {
  remote: {
    label: 'Resolver en remoto',
    title: 'Diagnóstico guiado completado',
    detail: 'La comprobación remota simulada restablece el servicio. No hace falta una visita técnica.',
    trace: 'Resolución remota registrada · servicio disponible'
  },
  visit: {
    label: 'Agendar técnico',
    title: 'Visita preparada con el repuesto correcto',
    detail: 'Se prepara una visita técnica simulada y se asigna el módulo PSU-65 indicado por el manual.',
    trace: 'Visita simulada preparada · repuesto asignado: PSU-65'
  }
};

export function initialState() {
  return {
    step: 0,
    outcome: null,
    trace: [{ actor: 'Canal de soporte', detail: 'Email recibido con foto del error E-104 · INC-4728' }]
  };
}

export function advance(state) {
  if (state.outcome) throw new Error('El caso ya tiene un resultado.');
  if (state.step >= agentSteps.length) throw new Error('Los agentes ya completaron el análisis.');
  const current = agentSteps[state.step];
  return {
    ...state,
    step: state.step + 1,
    trace: [...state.trace, { actor: current.agent, detail: current.trace }]
  };
}

export function completeCase(state, outcomeId) {
  const outcome = outcomes[outcomeId];
  if (state.step !== agentSteps.length) throw new Error('Completá la validación de los agentes antes de elegir una acción.');
  if (!outcome) throw new Error('Elegí una acción disponible.');
  if (state.outcome) throw new Error('El caso ya tiene un resultado.');
  return {
    ...state,
    outcome: outcomeId,
    trace: [...state.trace, { actor: 'Gestión de soporte', detail: outcome.trace }]
  };
}
