# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Audiencia mixta de proveedores de servicios de TI y servicios gestionados: decisores que evalúan una oferta de IA para revender a su cartera, líderes de mesa de soporte y arquitectos de soluciones.

## Product Purpose

Demo interactiva para explorar cómo una solicitud de soporte con una foto de error puede pasar por clasificación, búsqueda de conocimiento técnico, validación contractual y resolución remota o visita con repuesto. El éxito es que la audiencia entienda tanto el resultado de negocio que se quiere validar como la arquitectura agéntica que lo haría posible.

## Positioning

SRV-01 hace visible un caso de soporte de extremo a extremo y permite comparar su flujo con distintos patrones de colaboración agéntica: pasos secuenciales, coordinación por orquestador, colaboración autónoma y delegación a agentes externos. Traza, evaluación y costo por caso forman parte de la explicación, no son resultados medidos.

## Operating Context

El caso de ejemplo comienza con un email y una foto del error del equipo. Agentes de orquestación, soporte técnico y contratos clasifican el incidente, consultan conocimiento técnico y verifican SLA antes de preparar la resolución o el despacho del técnico. La demo debe explicar el valor interno (menos visitas, resolución en primer contacto y cumplimiento SLA) y la oferta que un proveedor puede revender.

## Capabilities and Constraints

- La demo es una simulación web local con casos, datos, trazas, evaluaciones y costos ilustrativos.
- El recorrido debe ser interactivo y animado, con navegación entre topologías y evidencia inspeccionable; las imágenes de evidencia se pueden ampliar.
- No tiene conexión real a email, sistemas de tickets, manuales, contratos, agenda, Control Plane, modelos, Foundry ni agentes de terceros.
- Los patrones de arquitectura y las integraciones externas deben presentarse como opciones de diseño, con límites y contratos visibles; no presentar un patrón como requisito universal ni afirmar interoperabilidad real sin una integración y endpoints verificados.
- No se proporcionaron agentes externos existentes ni sus protocolos, contratos o endpoints. Su integración real queda abierta.
- No se proporcionaron cifras de impacto. La línea base y los resultados se miden en el PoC.
- Los nombres, incidentes, adjuntos, contratos, costos y evaluaciones de la demo son ficticios y no representan clientes ni resultados reales.

## Evidence on Hand

El escenario y sus objetivos están descritos por la persona usuaria en la solicitud. El repositorio contiene una simulación local inicial y una imagen ilustrativa del error. No hay contratos reales, agentes conectados, integraciones desplegadas, mediciones de impacto ni evidencia de resultados comerciales.

## Product Principles

- Demostrar el trabajo de los agentes mediante entradas, evidencias, handoffs y salidas observables.
- Hacer comprensible la arquitectura antes de sugerir que se implemente.
- Mantener explícita la validación del SLA antes de la acción operativa.
- Diferenciar con claridad ejemplos simulados de integraciones y resultados reales.
- Medir impacto y línea base en el PoC, no en la demo.
