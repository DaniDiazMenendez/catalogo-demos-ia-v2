export const demos = [
  {
    id: 'srv-01',
    name: 'SRV-01 · Soporte de TI con agentes',
    category: 'Servicios de TI y servicios gestionados',
    description: 'Recorré un caso de soporte con cuatro patrones agénticos; inspeccioná sus requisitos, evidencias y rutas de resolución. El Control Plane reúne traza, evaluación y costo por caso.',
    tags: ['Soporte técnico', 'Servicios gestionados', 'SLA', 'Agentes', 'Control Plane', 'Field service', 'Arquitectura agéntica'],
    url: 'https://danidiazmenendez.github.io/catalogo-demos-ia-v2/servicios/',
    preview: 'previews/servicios.svg',
    previewAlt: 'SRV-01 en estilo HyperCard Stack: tarjeta de incidente, pila de handoffs agénticos, topología y Control Plane.',
    accent: 'servicios'
  },
  {
    id: 'orbita',
    name: 'Órbita · Agentes para banca',
    category: 'Banca · Atención y operaciones',
    description: 'Transferencia pendiente, consumo desconocido y alta documental: tres casos bancarios ficticios con chat, agentes, gestión aprobada y trazabilidad. Explorá su flujo agéntico y arquitectura con Microsoft Foundry.',
    tags: ['Banca', 'Chat', 'Modelos', 'Agentes', 'Automatización', 'Foundry', 'Arquitectura'],
    url: 'https://danidiazmenendez.github.io/catalogo-demos-ia-v2/orbita/',
    preview: 'previews/orbita.jpg',
    previewAlt: 'Órbita Banca: transferencia TRF-1042, chat con modelos simulados, evidencia bancaria y acceso al flujo de arquitectura de agentes.',
    accent: 'orbita'
  },
  {
    id: 'fabrica',
    name: 'Fábrica en marcha',
    category: 'Manufactura · Continuidad operativa',
    description: 'Una planta interactiva para anticipar una parada: evidencia de mantenimiento, repuestos, alternativas y su impacto calculado en los pedidos. Incluye arquitectura de referencia.',
    tags: ['Mantenimiento', 'Simulación', 'Arquitectura'],
    url: 'https://danidiazmenendez.github.io/fabrica-en-marcha-demo/',
    preview: 'previews/fabrica.jpg',
    previewAlt: 'Aplicación original de Fábrica en marcha: planta industrial 3D con cinco estaciones y panel para iniciar el incidente.',
    accent: 'fabrica'
  },
  {
    id: 'operador',
    name: 'Planta Conectada',
    category: 'Manufactura · Operación asistida',
    description: 'Acompañá al operador Alex por una planta industrial 3D, gestioná tareas del turno y conversá con Nexo, su asistente de demostración. Con perfiles y arquitectura Microsoft Cloud.',
    tags: ['Tareas', 'Asistente IA', 'Arquitectura', 'Perfiles', 'Roles y permisos'],
    url: 'https://danidiazmenendez.github.io/operador5-arquitectura-perfiles/',
    preview: 'previews/planta-conectada-turno.jpg',
    previewAlt: 'Planta Conectada: Alex con su tablet frente a Cinta 3 y el panel interactivo de tareas del turno.',
    accent: 'operador'
  },
  {
    id: 'atlas',
    name: 'ATLAS Studio',
    category: 'Desarrollo y productividad',
    description: 'Una fábrica corporativa de soluciones: crear prototipos con IA, explorar distintos modos de trabajo y recorrer su evolución gobernada.',
    tags: ['Desarrollo con IA', 'Gobierno', 'Arquitectura'],
    url: 'https://danidiazmenendez.github.io/atlas-studio-demo/',
    preview: 'previews/atlas.jpg',
    previewAlt: 'Pantalla original de ATLAS Studio: navegación azul oscuro, espacio de trabajo y proyectos.',
    accent: 'atlas'
  },
  {
    id: 'farmacia',
    name: 'Pharma · Del pedido a la entrega',
    category: 'Industria farmacéutica',
    description: 'La cadena farmacéutica en una historia 3D: personas, agentes y decisiones, desde el pedido hasta la entrega, con su mapa técnico.',
    tags: ['Historia 3D', 'Agentes', 'Mapa técnico'],
    url: 'https://danidiazmenendez.github.io/pharma-agentic-3d/',
    preview: 'previews/farmacia.jpg',
    previewAlt: 'Pantalla original de Pharma: planta 3D, recorrido del pedido y aplicación del equipo.',
    accent: 'pharma'
  },
  {
    id: 'documental',
    name: 'DocuGestión',
    category: 'Gestión documental · Transversal',
    description: 'La aplicación de gestión documental: documentos, carga, validación, búsqueda inteligente, auditoría y su vista de arquitectura.',
    tags: ['Documentos', 'Validación', 'Búsqueda inteligente'],
    url: 'https://danidiazmenendez.github.io/gestion-documental-demo/',
    preview: 'previews/documental.jpg',
    previewAlt: 'Panel original de DocuGestión: indicadores, documentos pendientes y actividad reciente.',
    accent: 'documental'
  },
  {
    id: 'reporting',
    name: 'Reporting & AI Hub · Demo POC',
    category: 'Analítica y reporting · Transversal',
    description: 'Un hub de reportes con asistente de IA, acceso por roles y simulador de permisos. Incluye vistas de arquitectura actual e ideal y seguridad.',
    tags: ['Reportes', 'Asistente de IA', 'Roles y permisos'],
    url: 'https://danidiazmenendez.github.io/reporting-ai-hub-demo/',
    preview: 'previews/reporting.jpg',
    previewAlt: 'Pantalla original de Reporting & AI Hub: inicio del usuario simulado, reportes disponibles y navegación de arquitectura y seguridad.',
    accent: 'reporting'
  }
];

export function filterDemos(query) {
  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es');
  const terms = normalize(query.trim()).split(/\s+/).filter(Boolean);
  return demos.filter(demo => {
    const text = normalize([demo.name, demo.category, demo.description, ...demo.tags].join(' '));
    return terms.every(term => text.includes(term));
  });
}
