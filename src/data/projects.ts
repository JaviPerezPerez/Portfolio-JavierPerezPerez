import type { Project, ProjectImage } from '@/types/content';

/** Galería numerada: /projects/<id>/01.webp, 02.webp… en el orden de `alts` ([es, en]). */
function gallery(id: string, alts: [string, string][]): ProjectImage[] {
  return alts.map(([es, en], i) => ({
    src: `/projects/${id}/${String(i + 1).padStart(2, '0')}.webp`,
    alt: { es, en },
  }));
}

/**
 * Grimorio de proyectos.
 * Para añadir uno: copia un bloque, cambia `id` y rellena ES/EN.
 * Imágenes: /public/projects/<id>/01.webp … (recomendado 1600×900 webp).
 * TODO(Javier): revisa los textos marcados y añade enlaces reales.
 */
export const PROJECTS: Project[] = [
  {
    id: 'hospital-data',
    featured: true,
    status: 'completed',
    context: 'personal',
    period: { from: '2026-12', to: '2026-12' },
    title: { es: 'Hospital-DATA', en: 'Hospital-DATA' },
    tagline: {
      es: 'Gemelo digital 3D para la gestión administrativa hospitalaria',
      en: '3D digital twin for hospital administration',
    },
    summary: {
      es: 'Aplicación web que supervisa la gestión administrativa de las altas hospitalarias: un gemelo digital 3D del campus donde cada edificio es un servicio con su estado, y un panel ejecutivo con KPIs y trazabilidad documental. Funciona con una base de datos SQLite real dentro del navegador.',
      en: 'Web app that monitors the administrative handling of hospital discharges: a 3D digital twin of the campus where each building is a department showing its status, plus an executive dashboard with KPIs and document traceability. It runs on a real SQLite database inside the browser.',
    },
    problem: {
      es: 'Los informes sin cerrar, las historias clínicas perdidas o mal archivadas y los documentos sin firmar se reparten entre muchos servicios, y es difícil ver dónde está el atasco.',
      en: 'Unclosed reports, lost or misfiled medical records and unsigned documents are spread across many departments, making it hard to see where the bottleneck is.',
    },
    solution: {
      es: 'Dos vistas de los mismos datos: una maqueta 3D donde el color de cada edificio señala los problemas de un vistazo y un panel ejecutivo para analizarlos. Las incidencias se resuelven desde cualquiera de las dos.',
      en: 'Two views of the same data: a 3D model where each building’s colour flags problems at a glance, and an executive dashboard to analyse them. Incidents can be resolved from either one.',
    },
    decisions: {
      es: [
        { title: 'Una base de datos real sin servidor', text: 'SQLite se ejecuta en el propio navegador y guarda los cambios en IndexedDB, así que la demo no envía datos a ningún sitio. A cambio, cada navegador tiene su propia copia.' },
        { title: 'La eficiencia se calcula en SQL', text: 'El índice combina tasa de cierre (45 %), tasa de resolución (20 %) y rapidez (35 %), y resta puntos por cada incidencia crítica abierta.' },
        { title: 'Cada acción deja rastro', text: 'Resolver una incidencia corrige el expediente y añade un movimiento a su historial de trazabilidad, con fecha y responsable.' },
        { title: 'Datos de prueba reproducibles', text: 'Un script genera siempre los mismos expedientes ficticios, y un botón devuelve la demo a su estado inicial.' },
      ],
      en: [
        { title: 'A real database with no server', text: 'SQLite runs in the browser itself and saves changes to IndexedDB, so the demo sends no data anywhere. The trade-off is that each browser has its own copy.' },
        { title: 'Efficiency is calculated in SQL', text: 'The index combines closure rate (45%), resolution rate (20%) and speed (35%), and deducts points for every open critical incident.' },
        { title: 'Every action leaves a trace', text: 'Resolving an incident corrects the record and adds an entry to its traceability history, with date and person responsible.' },
        { title: 'Reproducible sample data', text: 'A script always generates the same fictitious records, and a button returns the demo to its initial state.' },
      ],
    },
    highlights: {
      es: [
        'Maqueta 3D interactiva con React Three Fiber: balizas de estado, flujos entre servicios y cámara que enfoca cada edificio.',
        'SQLite compilado a WebAssembly (sql.js) con persistencia en IndexedDB; cada acción ejecuta UPDATE/INSERT y recalcula KPIs al instante.',
        'Índice de Eficiencia Administrativa calculado en SQL a partir de cierres, resoluciones, tiempos e incidencias críticas.',
        'Panel ejecutivo con sparklines, alertas prioritarias, ranking y centro de trazabilidad con buscador; desplegado en Cloudflare Workers.',
      ],
      en: [
        'Interactive 3D model built with React Three Fiber: status beacons, flows between departments and a camera that focuses each building.',
        'SQLite compiled to WebAssembly (sql.js) persisted in IndexedDB; every action runs UPDATE/INSERT and recalculates KPIs instantly.',
        'Administrative Efficiency Index computed in SQL from closures, resolutions, turnaround times and critical incidents.',
        'Executive dashboard with sparklines, priority alerts, ranking and a searchable traceability centre; deployed on Cloudflare Workers.',
      ],
    },
    stack: ['react', 'typescript', 'threejs', 'tailwind', 'sqlite', 'cloudflare', 'git'],
    gallery: gallery('hospital-data', [
      ['Gemelo digital 3D del campus con el estado de cada servicio', '3D digital twin of the campus showing each department’s status'],
      ['Urgencias seleccionado: desglose e incidencias con resolución rápida', 'Emergency department selected: breakdown and quick-fix incidents'],
      ['Panel ejecutivo con KPIs, alertas prioritarias y actividad semanal', 'Executive dashboard with KPIs, priority alerts and weekly activity'],
    ]),
    links: [
      { kind: 'demo', url: 'https://hospital-data.javiperezperez265.workers.dev/' },
      { kind: 'repo', url: 'https://github.com/JaviPerezPerez/Hospital-DATA' },
    ],
  },
  {
    id: 'portfolio-3d',
    featured: true,
    status: 'completed',
    context: 'personal',
    period: { from: '2026-12', to: '2026-12' },
    title: { es: 'Portfolio 3D', en: '3D Portfolio' },
    tagline: {
      es: 'La estancia que estás explorando',
      en: 'The room you are exploring',
    },
    summary: {
      es: 'Esta misma web: una taberna de fantasía sobre una isla flotante donde cada objeto abre una sección. La escena está hecha con React Three Fiber y la mayoría de sus modelos se generan con scripts de Python en Blender. Está en español e inglés y se adapta al móvil.',
      en: 'This very website: a fantasy tavern on a floating island where each object opens a section. The scene is built with React Three Fiber and most of its models are generated by Python scripts in Blender. It is available in Spanish and English and adapts to mobile.',
    },
    problem: {
      es: 'Un portfolio en 3D demuestra lo que cuenta, pero corre el riesgo de ser lento, confuso o de dejar sin contenido a quien no pueda cargar la escena.',
      en: 'A 3D portfolio proves what it claims, but it risks being slow, confusing or leaving anyone who cannot load the scene without content.',
    },
    solution: {
      es: 'Una escena ligera que se adapta al equipo y un menú siempre visible que lleva a cada sección sin tener que explorar. Si el 3D falla, todo el contenido sigue disponible.',
      en: 'A lightweight scene that adapts to the device, plus an always-visible menu that leads to every section without exploring. If the 3D fails, all the content is still available.',
    },
    decisions: {
      es: [
        { title: 'Modelos generados por código', text: 'Los scripts de Python se versionan en Git y se pueden repetir: si cambia un material, se regeneran todos los modelos y quedan coherentes. A cambio, las formas orgánicas cuestan más.' },
        { title: 'Luz horneada en las texturas', text: 'Las sombras ya vienen pintadas en cada modelo, así que bastan materiales baratos y pocas luces en tiempo real.' },
        { title: 'Un solo dueño de la cámara', text: 'GSAP anima un objeto virtual y un único componente mueve la cámara real. Por eso un vuelo se puede interrumpir a la mitad sin saltos.' },
        { title: 'El 3D se descarga aparte', text: 'El nombre y el menú aparecen sin esperar a la escena, que es la parte más pesada.' },
        { title: 'Las traducciones las vigila TypeScript', text: 'Cada texto exige español e inglés: si falta uno, la web no compila y no se publica.' },
      ],
      en: [
        { title: 'Models generated by code', text: 'The Python scripts are versioned in Git and repeatable: if a material changes, every model is regenerated and stays consistent. The trade-off is that organic shapes take more effort.' },
        { title: 'Lighting baked into textures', text: 'Shadows are already painted into each model, so cheap materials and a few real-time lights are enough.' },
        { title: 'A single owner for the camera', text: 'GSAP animates a virtual object and only one component moves the real camera, so a flight can be interrupted halfway without jumps.' },
        { title: 'The 3D is downloaded separately', text: 'The name and menu appear without waiting for the scene, which is the heaviest part.' },
        { title: 'TypeScript guards the translations', text: 'Every text requires Spanish and English: if one is missing, the site does not compile and is not published.' },
      ],
    },
    highlights: {
      es: [
        '18 modelos generados con Python en Blender, con luz y sombras horneadas en una sola textura por modelo y exportados a GLB.',
        'Cámara animada con GSAP que vuela hasta cada objeto y ajusta el encuadre al tamaño de la pantalla y al panel abierto.',
        'Calidad adaptable: si el equipo va justo, bajan la resolución y los efectos.',
        'Enlace propio para cada sección y proyecto, con Atrás y Adelante del navegador.',
        'Formulario de contacto con una función en Cloudflare que envía el mensaje por correo.',
      ],
      en: [
        '18 models generated with Python in Blender, with light and shadows baked into a single texture per model and exported to GLB.',
        'GSAP-animated camera that flies to each object and adapts its framing to the screen size and the open panel.',
        'Adaptive quality: resolution and effects are reduced on slower devices.',
        'A direct link for every section and project, with working browser Back and Forward.',
        'Contact form backed by a Cloudflare function that delivers the message by email.',
      ],
    },
    stack: ['react', 'typescript', 'threejs', 'tailwind', 'blender', 'python', 'cloudflare', 'git', 'aitools'],
    gallery: gallery('portfolio-3d', [
      ['Vista general de la taberna sobre la isla flotante', 'Overview of the tavern on the floating island'],
      ['El grimorio abierto con la lista de proyectos', 'The open grimoire with the list of projects'],
      ['El escritorio con la sección «Sobre mí» en forma de terminal', 'The desk with the “About me” section styled as a terminal'],
      ['Algunos de los modelos generados con Python en Blender', 'Some of the models generated with Python in Blender'],
    ]),
    links: [{ kind: 'repo', url: 'https://github.com/JaviPerezPerez/Portfolio-JavierPerezPerez' }],
    note: {
      es: 'Nube del dragón: «CLOUD», de asimchitrakar (Sketchfab), con licencia CC BY 4.0. Comprimida y con otro material.',
      en: 'Dragon cloud: “CLOUD” by asimchitrakar (Sketchfab), licensed under CC BY 4.0. Compressed and given a new material.',
    },
  },
  {
    id: 'monetra',
    featured: true,
    status: 'completed',
    context: 'personal',
    period: { from: '2026-12', to: '2026-12' },
    title: { es: 'Monetra', en: 'Monetra' },
    tagline: {
      es: 'Finanzas personales y presupuestos en un solo sitio',
      en: 'Personal finances and budgets in one place',
    },
    summary: {
      es: 'Aplicación web que reúne ingresos, gastos, pagos recurrentes y presupuestos en un resumen mensual que se entiende de un vistazo, y avisa antes de que un presupuesto se descontrole. Interfaz en React, API en FastAPI y PostgreSQL en Supabase.',
      en: 'Web app that brings income, expenses, recurring payments and budgets together in an at-a-glance monthly overview, and warns you before a budget gets out of hand. React interface, FastAPI API and PostgreSQL on Supabase.',
    },
    problem: {
      es: 'Con los ingresos, los gastos y los pagos fijos repartidos, es difícil saber cómo va el mes hasta que ya te has pasado. Y al ser datos financieros, un fallo no puede dejar a la vista los de otra persona.',
      en: 'With income, expenses and fixed payments scattered around, it is hard to know how the month is going until you have already overspent. And since this is financial data, a bug must never expose someone else’s.',
    },
    solution: {
      es: 'Un resumen mensual que reúne todos los movimientos y avisa a tiempo si un presupuesto va camino de superarse, con el aislamiento entre cuentas garantizado en la propia base de datos.',
      en: 'A monthly overview that brings every transaction together and warns in time if a budget is on course to be exceeded, with isolation between accounts guaranteed in the database itself.',
    },
    decisions: {
      es: [
        { title: 'La API tampoco puede saltarse la seguridad', text: 'Se conecta con un rol sin privilegios propios y asume el del usuario en cada transacción. Si el código olvidara ese paso, la consulta fallaría en lugar de mostrar datos ajenos.' },
        { title: 'Avisos que separan gastos fijos y variables', text: 'Solo se proyecta el gasto variable. Así, un alquiler cobrado el día 1 no dispara la alerta todos los meses.' },
        { title: 'Comparaciones justas', text: 'El mes en curso se compara con los mismos días del anterior. Comparar medio mes con uno entero mostraría una caída del gasto que no existe.' },
        { title: 'Importar dos veces no duplica', text: 'El servidor vuelve a validar el archivo al confirmar y bloquea los envíos simultáneos del mismo usuario.' },
        { title: 'El dinero, sin coma flotante', text: 'Los importes usan tipos decimales exactos en PostgreSQL y en Python para no acumular errores de redondeo.' },
      ],
      en: [
        { title: 'Not even the API can bypass security', text: 'It connects with a role that has no privileges of its own and takes on the user’s role in each transaction. If the code forgot that step, the query would fail instead of exposing other people’s data.' },
        { title: 'Alerts that separate fixed and variable spending', text: 'Only variable spending is projected, so rent charged on the 1st does not trigger the alert every month.' },
        { title: 'Fair comparisons', text: 'The current month is compared with the same days of the previous one. Comparing half a month with a full one would show a drop in spending that does not exist.' },
        { title: 'Importing twice does not duplicate', text: 'The server validates the file again on confirmation and blocks simultaneous submissions from the same user.' },
        { title: 'No floating point for money', text: 'Amounts use exact decimal types in PostgreSQL and Python to avoid accumulating rounding errors.' },
      ],
    },
    highlights: {
      es: [
        'Cada cuenta solo accede a sus datos: el aislamiento se aplica en la propia base de datos con Row Level Security, también para la API.',
        'Presupuestos por categoría con estado por colores y aviso si, al ritmo actual, se van a superar antes de fin de mes.',
        'Importación de extractos bancarios en CSV con vista previa, validación fila a fila y detección de duplicados.',
        'Pagos recurrentes que se registran solos, exportación a CSV e informe mensual en PDF.',
        '136 tests automatizados, entre unitarios, de integración y de seguridad; arranca con Docker Compose.',
      ],
      en: [
        'Each account can only reach its own data: isolation is enforced in the database itself with Row Level Security, for the API too.',
        'Category budgets with colour-coded status and a warning when the current pace would exceed them before the month ends.',
        'CSV bank statement import with preview, row-by-row validation and duplicate detection.',
        'Recurring payments that record themselves, CSV export and a monthly PDF report.',
        '136 automated tests covering unit, integration and security; starts with Docker Compose.',
      ],
    },
    stack: ['react', 'typescript', 'tailwind', 'python', 'fastapi', 'postgresql', 'supabase', 'docker', 'git'],
    gallery: gallery('monetra', [
      ['Resumen del mes con balance, alertas, evolución y gastos por categoría', 'Monthly overview with balance, alerts, trends and spending by category'],
      ['El mismo resumen en modo oscuro', 'The same overview in dark mode'],
      ['Movimientos con buscador, filtros y exportación a CSV', 'Transactions with search, filters and CSV export'],
      ['Alta de un gasto o un ingreso', 'Adding an expense or income'],
      ['Pagos e ingresos recurrentes con su próxima fecha', 'Recurring payments and income with their next date'],
      ['Presupuestos por categoría con estado y previsión a fin de mes', 'Category budgets with status and end-of-month forecast'],
      ['Importación de un extracto bancario en CSV', 'Importing a CSV bank statement'],
      ['Asignación de columnas y vista previa antes de importar', 'Column mapping and preview before importing'],
      ['Ajustes de perfil, moneda y categorías', 'Profile, currency and category settings'],
      ['Monetra en el móvil, con el menú al alcance del pulgar', 'Monetra on mobile, with the menu within thumb reach'],
      ['Pantalla de inicio de sesión', 'Sign-in screen'],
    ]),
    links: [],
    note: {
      es: 'Proyecto privado por ahora: sin código ni demo públicos. Las capturas muestran datos ficticios.',
      en: 'Private project for now: no public code or demo. Screenshots show fictitious data.',
    },
  },
  {
    id: 'kova-store',
    featured: true,
    status: 'completed',
    context: 'personal',
    period: { from: '2025-09', to: '2025-09' },
    title: { es: 'Kova Store', en: 'Kova Store' },
    tagline: {
      es: 'E-commerce full-stack con inventario en tiempo real y panel de administración',
      en: 'Full-stack e-commerce with real-time inventory and an admin dashboard',
    },
    summary: {
      es: 'Tienda online de teclados mecánicos, monitores, audio y ergonomía, con todo lo que hay detrás: catálogo, carrito, checkout, seguimiento de pedidos y panel de administración. Interfaz en React, API en FastAPI y PostgreSQL en Supabase.',
      en: 'Online store for mechanical keyboards, monitors, audio and ergonomics, with everything behind it: catalogue, cart, checkout, order tracking and admin dashboard. React interface, FastAPI API and PostgreSQL on Supabase.',
    },
    problem: {
      es: 'Cuando varias personas compran a la vez, una tienda puede enseñar un stock que ya no existe, vender dos veces la misma unidad o duplicar un pedido si se reintenta el pago.',
      en: 'When several people buy at once, a store can show stock that is already gone, sell the same unit twice or duplicate an order when a payment is retried.',
    },
    solution: {
      es: 'La venta se decide en una única transacción de PostgreSQL, que valida el stock y crea el pedido o no hace nada. Cada cambio de inventario llega por WebSockets a quien esté mirando el producto, sin recargar la página.',
      en: 'Each sale is settled in a single PostgreSQL transaction that validates stock and creates the order, or does nothing at all. Every inventory change reaches whoever is viewing the product over WebSockets, with no page reload.',
    },
    decisions: {
      es: [
        { title: 'La sobreventa se evita en la base de datos', text: 'El checkout bloquea las variantes con SELECT … FOR UPDATE, siempre en orden de id para evitar deadlocks entre carritos cruzados. Un test lanza 30 compradores simultáneos contra 5 unidades.' },
        { title: 'Reintentar un pago es seguro', text: 'Cada intento de compra lleva una clave de idempotencia: si la respuesta se pierde y el navegador reintenta, recibe el mismo pedido.' },
        { title: 'El cliente no decide cuánto paga', text: 'Precio, envío e IVA se calculan en PostgreSQL. El total que vio el cliente solo sirve para abortar la compra si ya no coincide.' },
        { title: 'Autorización en dos capas', text: 'FastAPI verifica el JWT y el rol, y Row Level Security protege los datos aunque alguien llame a la API de Supabase directamente.' },
        { title: 'El inventario se mueve por deltas', text: 'El panel envía «+10», nunca «stock = 42», así que un ajuste no puede pisar una venta simultánea.' },
        { title: 'Una sola suscripción a los cambios', text: 'El backend escucha Supabase Realtime y reparte cada evento por producto o por dueño del pedido, venga el cambio de donde venga.' },
      ],
      en: [
        { title: 'Overselling is prevented in the database', text: 'Checkout locks the variants with SELECT … FOR UPDATE, always in id order to avoid deadlocks between overlapping carts. A test runs 30 simultaneous buyers against 5 units.' },
        { title: 'Retrying a payment is safe', text: 'Every purchase attempt carries an idempotency key: if the response is lost and the browser retries, it gets the same order back.' },
        { title: 'The client does not decide what it pays', text: 'Price, shipping and VAT are calculated in PostgreSQL. The total the customer saw is only used to abort the purchase if it no longer matches.' },
        { title: 'Two layers of authorisation', text: 'FastAPI verifies the JWT and the role, and Row Level Security protects the data even if someone calls the Supabase API directly.' },
        { title: 'Inventory moves by deltas', text: 'The dashboard sends “+10”, never “stock = 42”, so an adjustment cannot overwrite a simultaneous sale.' },
        { title: 'A single subscription to changes', text: 'The backend listens to Supabase Realtime and routes each event by product or by order owner, wherever the change came from.' },
      ],
    },
    highlights: {
      es: [
        'Stock y estado de los pedidos en vivo, con aviso si otra persona se lleva unidades que tienes en el carrito.',
        'Catálogo con filtros combinados, búsqueda con sugerencias y reseñas solo de compradores verificados.',
        'Panel con métricas de ventas, gestión de productos e inventario y estados de pedido.',
        'Modo claro y oscuro, adaptada a móvil y escritorio.',
        '99 tests de backend (41 unitarios y 58 de integración) y 14 de frontend; arranca con Docker Compose.',
      ],
      en: [
        'Live stock and order status, with a warning if someone else takes units you have in your cart.',
        'Catalogue with combined filters, search suggestions and reviews from verified buyers only.',
        'Dashboard with sales metrics, product and inventory management, and order statuses.',
        'Light and dark mode, adapted to mobile and desktop.',
        '99 backend tests (41 unit and 58 integration) and 14 frontend tests; starts with Docker Compose.',
      ],
    },
    stack: [
      'react', 'typescript', 'vite', 'tailwind', 'tanstackquery', 'reactrouter',
      'python', 'fastapi', 'pydantic', 'websockets',
      'postgresql', 'supabase',
      'docker', 'nginx', 'pytest', 'vitest',
    ],
    gallery: gallery('kova-store', [
      ['Catálogo con filtros por categoría, precio, stock y valoración', 'Catalogue with category, price, stock and rating filters'],
      ['Ficha del teclado K75 con variantes, galería y unidades disponibles', 'K75 keyboard page with variants, gallery and units available'],
      ['Pantalla de inicio de sesión', 'Sign-in screen'],
      ['Carrito lateral con cantidad, subtotal y acceso al checkout', 'Side cart with quantity, subtotal and checkout button'],
      ['Checkout en cuatro pasos: dirección de envío y resumen del pedido', 'Four-step checkout: shipping address and order summary'],
      ['Panel de administración con ingresos, ticket medio y pedidos por estado', 'Admin dashboard with revenue, average order value and orders by status'],
      ['Gestión de productos e inventario con unidades por producto', 'Product and inventory management with units per product'],
      ['Gestión de pedidos con filtros y cambio de estado', 'Order management with filters and status changes'],
      ['El catálogo en modo oscuro', 'The catalogue in dark mode'],
      ['Catálogo de Kova Store en el móvil', 'Kova Store catalogue on mobile'],
      ['Ficha de producto en el móvil', 'Product page on mobile'],
    ]),
    links: [{ kind: 'repo', url: 'https://github.com/JaviPerezPerez/kova-realtime-ecommerce' }],
    note: {
      es: 'Proyecto de demostración, sin demo online: los productos son ficticios y los pagos, simulados.',
      en: 'Demonstration project with no online demo: products are fictitious and payments are simulated.',
    },
  },
  {
    id: 'web-rutas',
    featured: true,
    status: 'completed',
    context: 'professional',
    organization: 'Atlantis Technology',
    period: { from: '2026-03', to: '2026-05' },
    title: { es: 'Web-Rutas', en: 'Web-Rutas' },
    tagline: {
      es: 'Recomendador de rutas turísticas',
      en: 'Tourist route recommender',
    },
    summary: {
      es: 'Aplicación full stack que recomienda rutas turísticas según los intereses del usuario. Frontend en Vue.js, API en Laravel y un microservicio de recomendación en Python/FastAPI sobre SQLite.',
      en: 'Full stack application that recommends tourist routes based on user interests. Vue.js frontend, Laravel API and a Python/FastAPI recommendation microservice backed by SQLite.',
    },
    problem: {
      es: 'Organizar un viaje por las islas obliga a decidir qué ver cada día, en qué orden y si da tiempo, con los sitios de interés repartidos por todo el mapa.',
      en: 'Planning a trip around the islands means deciding what to see each day, in what order and whether there is time, with places of interest scattered all over the map.',
    },
    solution: {
      es: 'La persona elige isla, días, punto de salida e intereses, y recibe un itinerario día a día sobre el mapa, que puede retocar a mano o hablando con un asistente.',
      en: 'Users choose an island, days, starting point and interests, and get a day-by-day itinerary on the map, which they can adjust by hand or by talking to an assistant.',
    },
    decisions: {
      es: [
        { title: 'Una sola puerta de entrada', text: 'El navegador solo habla con Laravel, que valida y guarda los datos. El motor de rutas en Python queda detrás, sin exponerse.' },
        { title: 'Rutas rápidas antes que perfectas', text: 'El motor elige cada vez el siguiente sitio que más conviene por distancia, intereses y tiempo disponible. Es rápido y razonable, aunque no garantiza el recorrido óptimo.' },
        { title: 'Las opiniones cambian las rutas', text: 'Los sitios mejor valorados salen más, pero con pocos votos la nota apenas pesa.' },
        { title: 'El asistente interpreta, el código decide', text: 'El chat convierte lo que se escribe en datos; el orden de las preguntas, los límites y los sitios los fija el motor.' },
        { title: 'Solo se rehace lo que cambia', text: 'Al editar una ruta se recalculan únicamente los días afectados y el resto se conserva.' },
      ],
      en: [
        { title: 'A single point of entry', text: 'The browser only talks to Laravel, which validates and stores the data. The Python route engine stays behind it, unexposed.' },
        { title: 'Fast routes over perfect ones', text: 'At each step the engine picks the next best place by distance, interests and available time. It is quick and sensible, though it does not guarantee the optimal route.' },
        { title: 'Reviews shape the routes', text: 'Better-rated places appear more often, but with few votes the score carries little weight.' },
        { title: 'The assistant interprets, the code decides', text: 'The chat turns what is typed into data; the order of questions, the limits and the places are set by the engine.' },
        { title: 'Only what changes is rebuilt', text: 'When a route is edited, only the affected days are recalculated and the rest is kept.' },
      ],
    },
    highlights: {
      es: [
        'SPA en Vue.js con interfaces mantenidas y evolucionadas durante las prácticas.',
        'API REST en Laravel que orquesta usuarios, rutas y puntos de interés.',
        'Microservicio de recomendación en Python + FastAPI con validación de datos.',
        'Entorno contenedorizado con Docker y flujo de Pull Requests en Git.',
      ],
      en: [
        'Vue.js SPA, interfaces maintained and evolved during the internship.',
        'Laravel REST API orchestrating users, routes and points of interest.',
        'Python + FastAPI recommendation microservice with data validation.',
        'Containerised environment with Docker and a Git pull-request workflow.',
      ],
    },
    stack: ['vue', 'laravel', 'php', 'python', 'fastapi', 'sqlite', 'docker', 'git'],
    gallery: gallery('web-rutas', [
      ['Paso 1: elección de isla entre las siete Islas Canarias', 'Step 1: choosing one of the seven Canary Islands'],
      ['Asistente de viajes con IA guiando la elección de isla', 'AI travel assistant guiding the island choice'],
      ['Paso 2: preferencias del viaje e intereses del usuario', 'Step 2: trip details and user interests'],
      ['Paso 3: ruta generada por días sobre el mapa de Tenerife', 'Step 3: day-by-day route generated on the Tenerife map'],
      ['Ruta generada junto al asistente de IA que resume el itinerario', 'Generated route alongside the AI assistant summarising the itinerary'],
      ['Modo oscuro en inglés con intereses seleccionados', 'Dark mode in English with selected interests'],
      ['Ruta en modo oscuro con puntos sugeridos y ajustes de ritmo', 'Dark mode route with suggested stops and pace settings'],
      ['Formulario de valoración de la experiencia', 'Experience feedback form'],
      ['Valoración con estrellas de los sitios visitados', 'Star ratings for visited places'],
      ['Más sitios valorados y envío de la valoración', 'More rated places and feedback submission'],
      ['Opiniones de los viajeros que ajustan las recomendaciones', 'Traveller reviews that tune the recommendations'],
      ['Ranking de sitios según la nota de los viajeros', 'Places ranked by traveller score'],
    ]),
    links: [],
    note: { es: 'Código privado: no se puede publicar.', en: 'Private code: it cannot be published.' },
  },
  {
    id: 'chatbot-guimar',
    status: 'completed',
    context: 'professional',
    organization: 'Ayuntamiento de Güímar',
    period: { from: '2025-02', to: '2025-05' },
    title: { es: 'Chatbot de atención ciudadana', en: 'Citizen support chatbot' },
    tagline: {
      es: 'Bot de Telegram para el Q&A del Ayuntamiento',
      en: 'Telegram bot for the Town Hall Q&A',
    },
    summary: {
      es: 'Chatbot automatizado en Python que responde dudas frecuentes de la ciudadanía a través de Telegram, con toda la información guardada en archivos JSON.',
      en: 'Automated Python chatbot that answers common citizen questions via Telegram, with all the information stored in JSON files.',
    },
    problem: {
      es: 'Muchas consultas al Ayuntamiento son preguntas sencillas que se repiten, y responderlas una a una lleva tiempo.',
      en: 'Many enquiries to the Town Hall are simple questions that keep coming up, and answering them one by one takes time.',
    },
    solution: {
      es: 'Un bot de Telegram que responde al momento las dudas frecuentes, sin que nadie tenga que atenderlas a mano.',
      en: 'A Telegram bot that answers common questions instantly, with nobody having to handle them manually.',
    },
    decisions: {
      es: [
        { title: 'Telegram como canal', text: 'La ciudadanía pregunta desde una aplicación de mensajería, sin una web ni una app propias que instalar.' },
        { title: 'Menús con botones', text: 'Las opciones se eligen pulsando, así que no hay que adivinar qué escribir ni interpretar texto libre.' },
        { title: 'La información, en archivos JSON', text: 'El contenido está separado de la lógica del bot y no hace falta mantener una base de datos.' },
      ],
      en: [
        { title: 'Telegram as the channel', text: 'Citizens ask from a messaging app, with no dedicated website or app to install.' },
        { title: 'Button-based menus', text: 'Options are chosen by tapping, so there is no need to guess what to type or to interpret free text.' },
        { title: 'Information in JSON files', text: 'The content is separate from the bot’s logic, and there is no database to maintain.' },
      ],
    },
    highlights: {
      es: [
        'Diseño y construcción completos del bot en Python.',
        'Integración con la Telegram Bot API.',
        'Base de conocimiento en JSON para resolver consultas sencillas.',
      ],
      en: [
        'End-to-end design and build of the bot in Python.',
        'Telegram Bot API integration.',
        'JSON knowledge base to resolve simple enquiries.',
      ],
    },
    stack: ['python', 'telegram'],
    gallery: [],
    links: [],
    note: { es: 'Código no disponible públicamente.', en: 'Code not publicly available.' },
  },
  {
    id: 'atlantis-rag',
    status: 'completed',
    context: 'professional',
    organization: 'Atlantis Technology',
    period: { from: '2026-03', to: '2026-05' },
    title: { es: 'Soluciones RAG / IA', en: 'RAG / AI solutions' },
    tagline: {
      es: 'Chatbot con información web actualizada a diario',
      en: 'Chatbot with web information refreshed daily',
    },
    summary: {
      es: 'Sistema RAG que alimenta a un chatbot con el contenido de una web. Cada día comprueba si la web tiene actualizaciones y, si las hay, le pasa la información nueva.',
      en: 'RAG system that feeds a chatbot with the content of a website. Every day it checks the site for updates and, if there are any, passes the new information on.',
    },
    problem: {
      es: 'Un chatbot que responde sobre una web se queda desfasado en cuanto esa web cambia.',
      en: 'A chatbot that answers questions about a website becomes outdated as soon as that website changes.',
    },
    solution: {
      es: 'Un sistema que busca la información en la propia web para dar contexto a las respuestas y la revisa a diario para incorporar lo nuevo.',
      en: 'A system that retrieves information from the website itself to give answers context, and checks it daily to bring in anything new.',
    },
    decisions: {
      es: [
        { title: 'Responder a partir de la fuente', text: 'El chatbot recibe el contenido de la web como contexto, en lugar de depender solo de lo que ya sabe el modelo.' },
        { title: 'Actualizar solo si hay cambios', text: 'La web se comprueba cada día y la información nueva se pasa al chatbot únicamente cuando la hay.' },
      ],
      en: [
        { title: 'Answering from the source', text: 'The chatbot receives the website’s content as context, instead of relying only on what the model already knows.' },
        { title: 'Updating only when something changes', text: 'The website is checked every day, and new information is passed to the chatbot only when there is any.' },
      ],
    },
    highlights: {
      es: ['Búsqueda de información en una web para dar contexto al chatbot.', 'Comprobación diaria de cambios para mantener las respuestas al día.'],
      en: ['Searches a website for information to give the chatbot context.', 'Daily change checks to keep its answers up to date.'],
    },
    stack: ['python', 'fastapi', 'llm', 'docker'],
    gallery: [],
    links: [],
  },
  {
    id: 'data-automation',
    status: 'completed',
    context: 'professional',
    organization: 'Atlantis Technology',
    period: { from: '2026-03', to: '2026-05' },
    title: { es: 'Automatización de datos', en: 'Data automation' },
    tagline: {
      es: 'Tipos de cambio en Excel, sin copiar datos a mano',
      en: 'Exchange rates in Excel, with no manual copying',
    },
    summary: {
      es: 'Script en Python que actualiza cada mes los tipos de cambio de un Excel: lee del propio archivo las fechas y las monedas, descarga los datos, calcula los promedios y genera la tabla final.',
      en: 'Python script that updates the exchange rates in an Excel file every month: it reads the dates and currencies from the file itself, downloads the data, calculates the averages and builds the final table.',
    },
    problem: {
      es: 'Cada mes había que consultar una web moneda a moneda, copiar los datos en un Excel y calcular los promedios a mano. Además, ni las fechas ni las monedas eran siempre las mismas.',
      en: 'Every month someone had to look up a website currency by currency, copy the data into an Excel file and calculate the averages by hand. On top of that, neither the dates nor the currencies were always the same.',
    },
    solution: {
      es: 'Un solo script hace el ciclo completo: lee el Excel, descarga los tipos de cambio de cada moneda y entrega una copia con los datos diarios, los promedios y la tabla resumen.',
      en: 'A single script runs the whole cycle: it reads the Excel file, downloads the rates for each currency and delivers a copy with the daily data, the averages and the summary table.',
    },
    decisions: {
      es: [
        { title: 'Una API en lugar de la web original', text: 'La web sufría caídas, así que propuse una API con los tipos del Banco Central Europeo, tras comparar los valores de ambas y ver que eran equivalentes.' },
        { title: 'Sin cambiar la forma de trabajar', text: 'Quien rellena el Excel sigue escribiendo la misma frase con las fechas. El script la interpreta aunque varíe un poco la redacción.' },
        { title: 'Las monedas las marca el archivo', text: 'La lista se lee y se limpia en cada ejecución, así que pueden cambiar de un mes a otro, también de orden, sin tocar el código.' },
        { title: 'El original no se toca', text: 'Se trabaja sobre una copia, que conserva las pestañas y los estilos del archivo recibido.' },
        { title: 'Un fallo no detiene el resto', text: 'Si una moneda no tiene datos, queda anotado en un registro y el proceso sigue con las demás.' },
      ],
      en: [
        { title: 'An API instead of the original website', text: 'The website suffered outages, so I proposed an API with European Central Bank rates, after comparing the values from both and finding them equivalent.' },
        { title: 'No change to the way people work', text: 'Whoever fills in the Excel file keeps writing the same sentence with the dates. The script understands it even if the wording varies slightly.' },
        { title: 'The file sets the currencies', text: 'The list is read and cleaned on every run, so currencies can change from month to month, order included, without touching the code.' },
        { title: 'The original is left untouched', text: 'The script works on a copy, which keeps the sheets and styles of the file received.' },
        { title: 'One failure does not stop the rest', text: 'If a currency has no data, it is written to a log and the process carries on with the others.' },
      ],
    },
    highlights: {
      es: [
        'Descarga de 14 monedas y generación del Excel en unos 30 segundos.',
        'Cálculo automático de los promedios del mes anterior y del periodo indicado.',
        'Tablas con el formato solicitado, que se ajustan al número de días descargados.',
      ],
      en: [
        'Downloads 14 currencies and generates the Excel file in about 30 seconds.',
        'Automatic calculation of the averages for the previous month and the given period.',
        'Tables in the requested format, which adjust to the number of days downloaded.',
      ],
    },
    stack: ['python', 'pandas', 'rest'],
    gallery: [],
    links: [],
  },
];

/** Destacados primero, «Próximamente» al final y, dentro de cada grupo, por fecha de inicio descendente. */
export const sortedProjects = [...PROJECTS].sort(
  (a, b) =>
    Number(!!b.featured) - Number(!!a.featured) ||
    Number(a.status === 'coming-soon') - Number(b.status === 'coming-soon') ||
    b.period.from.localeCompare(a.period.from),
);
