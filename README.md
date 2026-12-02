# Catálogo de demos IA · V2

Un punto de acceso en español a Órbita, Fábrica en marcha, Planta Conectada, ATLAS Studio, Pharma, DocuGestión y Reporting & AI Hub. La interfaz del catálogo no recrea, incrusta ni modifica las demos: cada enlace abre la aplicación independiente en una nueva pestaña, con su diseño, sus colores, sus interacciones y su arquitectura.

Fábrica en marcha es una aplicación independiente de manufactura y continuidad operativa, con una escena industrial original, cinco estaciones, decisiones con impacto calculado sobre pedidos y arquitectura de referencia. Sus datos, documentos y asistencia son simulados; no reutiliza la app, el código ni los mockups de un cliente.

## Alcance

Solo incluye demos existentes con enlaces directos y capturas reales de sus pantallas. La página de acceso no contiene recorridos recreados, asistentes propios ni integraciones de IA. Cada aplicación documenta su alcance y sus límites por separado. Planta Conectada permite acompañar a Alex por cuatro sectores de una planta industrial, gestionar tareas con checklist y observaciones y consultar a Nexo, un asistente contextual de demostración con fuentes locales y avisos confirmados. Sus datos son ficticios y no usa un modelo de IA conectado. Conserva diez capas de arquitectura Microsoft y seis perfiles funcionales con sus roles y permisos. El catálogo original permanece sin cambios.

## Órbita · Laboratorio de agentes

Aplicación independiente alojada en `orbita/`, accesible desde la nueva ficha sin cambiar la identidad de las demos anteriores. Simula dos procesos de Distribuidora Horizonte, una organización ficticia: recuperar un pedido demorado y gestionar una solicitud de acceso temporal. Incluye chat, comparación del mismo mensaje con dos guiones de respuesta, cuatro responsabilidades agénticas con herramientas y evidencia, evento de entrada, aprobación o rechazo, ejecución separada y resultado descargable en JSON. El estado de ambos casos se conserva al navegar durante la sesión y se reinicia al recargar; «Reiniciar caso» afecta solo el caso seleccionado.

Los nombres GPT-4.1 mini y GPT-4.1 son referencias ilustrativas: **los textos están escritos a mano, no son salidas de esos modelos ni demuestran diferencias de calidad, costo o rendimiento**. El chat reconoce temas del caso y declara su límite en consultas no soportadas. No usa APIs, claves, telemetría ni recursos de Azure. Tampoco reserva stock, envía mensajes, asigna permisos ni aplica caducidades reales. Los roles del selector y las aprobaciones son simulaciones locales, no controles de seguridad.

La pestaña Arquitectura muestra la propuesta web/evento → API autorizadora → Microsoft Foundry Agent Service, coordinador, modelos y especialistas → conocimiento y APIs de consulta → decisión humana → ejecutor autorizado → sistemas del negocio. Incluye Entra ID, Key Vault, observabilidad, evaluaciones y responsabilidades de backend: autorización, datos mínimos, validación, aprobación durable, idempotencia y vencimiento. No representa infraestructura desplegada ni una garantía normativa. Referencia: [Microsoft Foundry Agent Service](https://learn.microsoft.com/azure/foundry/agents/overview).

«Guion para presentar» propone un recorrido breve por negocio, evidencia, decisión y arquitectura; no es una presentación PowerPoint. Los archivos `orbita/index.html`, `orbita/style.css`, `orbita/app.js` y `orbita/model.js` están aislados de la interfaz del catálogo. Las pruebas `tests/orbita.test.mjs` cubren ambos procesos, la separación entre aprobación y ejecución, roles, rechazo, trazabilidad y respuestas según el estado.

El botón «Escuchar presentación» lee únicamente el título y el párrafo de bienvenida mediante la síntesis de voz del navegador (`voice.js`). Permite iniciar, detener y repetir el audio; no es un chat, no usa micrófono ni reproduce automáticamente. Se retiró el avatar 3D porque su animación labial aproximada no ofrecía la sincronización esperada. No se descargan modelos, imágenes de personajes ni motores 3D.

La narración no utiliza recursos de una suscripción de Azure ni claves. La voz depende de las opciones en español del navegador o del sistema (algunas pueden necesitar Internet); se prefiere Elena de Argentina cuando está disponible. Si no hay compatibilidad o falla el audio, se muestra un aviso y el catálogo sigue disponible.

## Ejecutar y mantener

Ejecutar `npm run build` y `python -m http.server 8000 --directory dist`, y abrir `http://localhost:8000`. No requiere instalar dependencias. La publicación resultante es estática y no requiere servidor de aplicaciones. Para añadir una demo publicada, agregar su ficha y URL original en `data.js` y una captura en `previews`. La interfaz y estilos están en `app.js`, `index.html` y `style.css`. La búsqueda admite nombres, industrias y temas, con o sin tildes.

Ejecutar `node --test tests/*.test.mjs` para verificar búsqueda, enlaces, ausencia de recorridos dentro de la página de acceso, estados de Órbita y versionado de archivos publicados. El build publica también `dist/orbita/` con nombres versionados para su JavaScript y CSS.

El workflow de GitHub Actions ejecuta las pruebas y `node build.mjs` y publica `dist` en GitHub Pages al actualizar `main`. Cada compilación reemplaza el contenido generado de `dist` para no conservar recursos retirados. Los nombres de los módulos y estilos publicados incluyen una huella de su contenido, para que las actualizaciones del catálogo no reutilicen datos viejos de la caché. Para previsualizar la publicación, ejecutar `node build.mjs` y `python -m http.server 8000 --directory dist`. En la configuración del repositorio, seleccionar GitHub Actions como origen de Pages.
