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
    id: 'planner',
    featured: true,
    status: 'completed',
    context: 'personal',
    period: { from: '2026-12', to: '2026-12' },
    title: { es: 'Planner', en: 'Planner' },
    tagline: {
      es: 'Tu día, tu semana y tu año en una app de escritorio para Windows 11',
      en: 'Your day, your week and your year in one desktop app for Windows 11',
    },
    summary: {
      es: 'Aplicación de escritorio publicada y descargable que reúne tareas, calendario semanal, hábitos, metas del año y un Vision Board. Funciona sin cuenta y sin nube: los datos se quedan en el ordenador. Está en español e inglés y añade widgets de escritorio y captura rápida desde cualquier programa.',
      en: 'A published, downloadable desktop app that brings together tasks, a weekly calendar, habits, yearly goals and a Vision Board. It works with no account and no cloud: data stays on the computer. It is available in Spanish and English, and adds desktop widgets and quick capture from any program.',
    },
    problem: {
      es: 'Las tareas acaban en una app, los hábitos en otra, el calendario en una tercera y las metas del año en una nota que nadie vuelve a abrir.',
      en: 'Tasks end up in one app, habits in another, the calendar in a third and the goals for the year in a note nobody opens again.',
    },
    solution: {
      es: 'Una sola ventana donde cada parte alimenta a las demás. Escribes «gym lun mie vie 7:00» o «dentista mañana 16:00» y cada idea va a su sitio: hábitos, semana o lista.',
      en: 'A single window where each part feeds the others. You type “gym mon wed fri 7am” or “dentist tomorrow 4pm” and each idea goes where it belongs: habits, week or list.',
    },
    decisions: {
      es: [
        { title: 'Tauri y Rust para lo nativo', text: 'La interfaz es React, y Rust se ocupa de la bandeja, el atajo global, los avisos, las copias de seguridad y las ventanas flotantes. El instalador ocupa unos 3 MB.' },
        { title: 'Una sola vía de escritura', text: 'Cada cambio se ve al momento y su guardado en SQLite entra en una cola. Si falla, la app avisa y recarga los datos. Los widgets solo tienen permiso de lectura: para escribir, se lo piden a la ventana principal.' },
        { title: 'Texto natural sin IA', text: 'Un analizador propio reconoce días, fechas, horas y duraciones en español e inglés. Funciona sin conexión y no envía lo que escribes a ningún servicio.' },
        { title: 'Migraciones que no se editan', text: 'Una migración ya publicada no se toca: cada cambio va en un archivo nuevo. Así, actualizar conserva los datos, y las copias de la 1.0 se pueden restaurar en la 1.1.' },
      ],
      en: [
        { title: 'Tauri and Rust for native features', text: 'The interface is React, while Rust handles the tray, the global shortcut, notifications, backups and floating windows. The installer is about 3 MB.' },
        { title: 'A single write path', text: 'Every change shows instantly and its save to SQLite joins a queue. If it fails, the app warns you and reloads the data. Widgets only have read permission: to write, they ask the main window.' },
        { title: 'Natural text without AI', text: 'A custom parser recognises days, dates, times and durations in Spanish and English. It works offline and sends nothing you type to any service.' },
        { title: 'Migrations are never edited', text: 'Once published, a migration is left alone: each change goes in a new file. Updates therefore keep your data, and 1.0 backups can be restored in 1.1.' },
      ],
    },
    highlights: {
      es: [
        'Dos versiones publicadas en GitHub, con instaladores, huellas SHA-256 y guía de usuario.',
        'Semana con tareas que se arrastran y se estiran, y metas con hitos y un radar de áreas de vida.',
        'Espacios Personal, Trabajo y Estudio, cada uno con sus tareas, hábitos y widgets.',
        'Cabecera opcional con un estanque koi animado cuya luz cambia según la hora.',
        'Recap anual en diapositivas, con una tarjeta que se guarda como imagen.',
        '241 pruebas automáticas con Vitest, además de las de Rust.',
      ],
      en: [
        'Two versions published on GitHub, with installers, SHA-256 checksums and a user guide.',
        'Weekly view with tasks you drag and stretch, plus goals with milestones and a radar of life areas.',
        'Personal, Work and Study spaces, each with its own tasks, habits and widgets.',
        'Optional header with an animated koi pond whose light changes with the time of day.',
        'Yearly recap in slides, with a card you can save as an image.',
        '241 automated tests with Vitest, plus the Rust ones.',
      ],
    },
    stack: ['tauri', 'rust', 'react', 'typescript', 'tailwind', 'framermotion', 'sqlite', 'vite', 'vitest', 'git'],
    gallery: gallery('planner', [
      ['Vista Hoy con el estanque koi, el plan del día, las tres prioridades, los hábitos y el sueño', 'Today view with the koi pond, the plan for the day, top three priorities, habits and sleep'],
      ['Calendario semanal con las tareas por horas y un resumen de la semana', 'Weekly calendar with tasks by hour and a summary of the week'],
      ['Áreas de vida con su radar y metas del año con hitos', 'Life areas with their radar and yearly goals with milestones'],
      ['Vision Board con imágenes, frases y cifras', 'Vision Board with images, phrases and figures'],
      ['Widgets de escritorio y captura rápida sobre un fondo ilustrado', 'Desktop widgets and quick capture over an illustrated wallpaper'],
      ['Espacio de trabajo con listas reutilizables, contadores, notas y cuenta atrás', 'Work space with reusable lists, counters, notes and countdown'],
      ['Modo Personalizar para mover, renombrar y cambiar de tamaño los widgets', 'Customize mode to move, rename and resize widgets'],
      ['El estanque koi al amanecer, de día, al atardecer y de noche', 'The koi pond at dawn, by day, at sunset and at night'],
      ['Recap anual con la tarjeta resumen de 2026', 'Yearly recap with the 2026 summary card'],
      ['La vista Hoy en inglés', 'The Today view in English'],
    ]),
    links: [
      { kind: 'download', url: 'https://github.com/JaviPerezPerez/Planner-Releases' },
      { kind: 'instagram', url: 'https://www.instagram.com/planner2027.app/' },
    ],
    note: {
      es: 'Las capturas usan datos ficticios. Código privado: el repositorio público contiene los instaladores y la guía de usuario.',
      en: 'Screenshots use fictional data. Private code: the public repository contains the installers and the user guide.',
    },
  },
  {
    id: 'cine-3d',
    featured: true,
    status: 'completed',
    context: 'personal',
    period: { from: '2026-12', to: '2026-12' },
    title: { es: 'Cine 3D', en: '3D Cinema' },
    tagline: {
      es: 'Venta de entradas con vista 3D desde tu butaca',
      en: 'Ticket sales with a 3D view from your seat',
    },
    summary: {
      es: 'Proyecto demostrativo de venta de entradas: antes de pagar, entras en una reproducción 3D de la sala, eliges butaca y te sientas en ella para ver el tráiler en la pantalla. Incluye cartelera de siete días, entrada con QR, cuentas de socio y un panel para el personal.',
      en: 'Ticket sales demonstration project: before paying, you walk into a 3D replica of the auditorium, pick a seat and sit in it to watch the trailer on the screen. It includes a seven-day listing, QR tickets, member accounts and a staff dashboard.',
    },
    problem: {
      es: 'Al comprar una entrada se elige la butaca sobre un plano en dos dimensiones: no se sabe cómo se verá la pantalla desde ahí hasta que ya estás sentado.',
      en: 'When buying a ticket you choose your seat on a flat map: you do not know how the screen will look from there until you are already sitting down.',
    },
    solution: {
      es: 'Una maqueta 3D de cada sala en la que la cámara vuela hasta la butaca elegida, bajan las luces y empieza la proyección. Si gusta la vista, se compra desde ahí mismo.',
      en: 'A 3D model of each auditorium where the camera flies to the chosen seat, the lights go down and the screening starts. If you like the view, you buy from right there.',
    },
    decisions: {
      es: [
        { title: 'Salas construidas por código', text: 'Cada sala se genera a partir de sus filas y bloques, sin modelos importados. Así 18 salas distintas comparten las mismas piezas y materiales.' },
        { title: 'La luz se calcula en los materiales', text: 'La pantalla, los apliques y los LED no usan focos de Three.js. Con esta y otras mejoras, el coste por fotograma de la sala más grande bajó de 3,59 a 1,84 ms.' },
        { title: 'El tráiler solo existe cuando hace falta', text: 'El reproductor se crea al sentarse, oculto tras una cuenta atrás, porque arrancarlo detiene el navegador un instante y ahí no se nota.' },
        { title: 'Servidor opcional', text: 'Con FastAPI y SQLite, dos personas no pueden quedarse la misma butaca y los permisos se comprueban en el servidor. Sin él, la demo funciona entera en el navegador.' },
      ],
      en: [
        { title: 'Auditoriums built by code', text: 'Each one is generated from its rows and blocks, with no imported models, so 18 different auditoriums share the same parts and materials.' },
        { title: 'Lighting is computed in the materials', text: 'The screen, wall lamps and LEDs use no Three.js lights. With this and other improvements, the cost per frame of the largest auditorium dropped from 3.59 to 1.84 ms.' },
        { title: 'The trailer only exists when needed', text: 'The player is created when you sit down, hidden behind a countdown, because starting it freezes the browser for an instant and there it goes unnoticed.' },
        { title: 'Optional server', text: 'With FastAPI and SQLite, two people cannot take the same seat and permissions are checked on the server. Without it, the whole demo runs in the browser.' },
      ],
    },
    highlights: {
      es: [
        '18 salas en 3D, de 80 a 312 butacas, dibujadas con InstancedMesh.',
        'Vuelo de cámara hasta la butaca, luces que se apagan y haz de proyector hecho con un sombreador GLSL.',
        'Entrada con QR y localizador que se descarga en PNG, con tarifas por butaca.',
        'Panel de personal con gestión de películas y sesiones, y aviso cuando dos pases se solapan en una sala.',
        'Cuentas de socio y empleado, con contraseñas protegidas con PBKDF2 en el servidor.',
      ],
      en: [
        '18 auditoriums in 3D, from 80 to 312 seats, drawn with InstancedMesh.',
        'Camera flight to the seat, lights that go down and a projector beam made with a GLSL shader.',
        'Ticket with QR and booking code, downloadable as a PNG, with a fare for each seat.',
        'Staff dashboard to manage films and screenings, with a warning when two screenings overlap in the same auditorium.',
        'Member and staff accounts, with passwords protected with PBKDF2 on the server.',
      ],
    },
    stack: ['react', 'typescript', 'threejs', 'gsap', 'tailwind', 'python', 'fastapi', 'sqlite', 'git'],
    gallery: gallery('cine-3d', [
      ['Maqueta 3D de la sala con las butacas, la pantalla y el plano para elegir asiento', '3D model of the auditorium with its seats, screen and seat map'],
      ['Vista desde la butaca con la cuenta atrás antes del tráiler', 'View from the seat with the countdown before the trailer'],
      ['Portada con la película destacada y acceso directo a la sala', 'Home page with the featured film and direct access to the auditorium'],
      ['Cartelera por días con las sesiones de cada película', 'Daily listing with the screenings for each film'],
      ['Entrada confirmada con código QR y localizador', 'Confirmed ticket with QR code and booking code'],
      ['Parrilla horaria del panel de personal, con las sesiones de cada sala', 'Staff dashboard timetable with the screenings in each auditorium'],
      ['Aviso de solape al crear una sesión, con la siguiente hora libre', 'Overlap warning when creating a screening, with a free time suggested'],
      ['Selección de butaca y entrada en el móvil', 'Seat selection and ticket on mobile'],
    ]),
    links: [],
    note: {
      es: 'Proyecto demostrativo y no oficial, sin vinculación con Multicines Tenerife. Carteles e imágenes de las películas pertenecen a sus distribuidoras. Código privado.',
      en: 'Unofficial demonstration project, not affiliated with Multicines Tenerife. Film posters and images belong to their distributors. Private code.',
    },
  },
  {
    id: 'spider-archive',
    featured: true,
    status: 'completed',
    context: 'personal',
    period: { from: '2026-12', to: '2026-12' },
    title: { es: 'Spider Archive', en: 'Spider Archive' },
    tagline: {
      es: 'Web interactiva donde el cursor descubre la máscara bajo el rostro',
      en: 'Interactive website where the cursor reveals the mask beneath the face',
    },
    summary: {
      es: 'Demo de concepto con los tres Spider-Man del cine: un pincel líquido revela la máscara sobre cada retrato y el scroll recorre la ciudad, una vitrina, galerías de fotos y un escaparate de productos. Está en español e inglés, y cambiando fotos, textos y colores sirve para otra marca.',
      en: 'Concept demo featuring the three big-screen Spider-Men: a liquid brush reveals the mask over each portrait, and scrolling leads through the city, a showcase, photo galleries and a product display. It is available in Spanish and English, and changing the photos, texts and colours makes it work for another brand.',
    },
    problem: {
      es: 'Muchas webs de marca enseñan una foto grande y una cuadrícula: se miran unos segundos, pero no invitan a tocar nada ni a seguir bajando.',
      en: 'Many brand websites show a large photo and a grid: people look for a few seconds, but nothing invites them to interact or keep scrolling.',
    },
    solution: {
      es: 'Una portada que se convierte en juego y una página contada por escenas, donde cada sección es un módulo que se puede reutilizar con otros contenidos.',
      en: 'A home page that becomes a game and a story told in scenes, where each section is a module that can be reused with other content.',
    },
    decisions: {
      es: [
        { title: 'Un pincel líquido propio', text: 'La silueta del trazo se dibuja pequeña en Canvas 2D y un sombreador WebGL la difumina, la ondula y recorta el borde a resolución completa. Sin WebGL se usa la misma forma sin ese efecto.' },
        { title: 'Escenas ligadas al scroll', text: 'Cada escena convierte el avance de la página en un número entre 0 y 1, suavizado con un muelle. Si el sistema pide menos movimiento, se quita ese suavizado.' },
        { title: 'Fotos preparadas con un script', text: 'Python recorta los fondos, alinea los ojos de cara y máscara y exporta a WebP. Los retratos, trajes y máscaras pasaron de 27,9 a 3,4 MB.' },
        { title: 'IA solo donde mejora', text: 'Real-ESRGAN amplía las fotos pequeñas, pero no se usa en las caras, para no alterar los rasgos, ni en las máscaras donde empeoraba la tela.' },
      ],
      en: [
        { title: 'A custom liquid brush', text: 'The stroke silhouette is drawn small in Canvas 2D, and a WebGL shader blurs it, makes it ripple and cuts the edge at full resolution. Without WebGL, the same shape is used without that effect.' },
        { title: 'Scenes tied to scroll', text: 'Each scene turns page progress into a number between 0 and 1, smoothed with a spring. If the system asks for reduced motion, that smoothing is removed.' },
        { title: 'Photos prepared by a script', text: 'Python removes backgrounds, aligns the eyes of face and mask and exports to WebP. Portraits, suits and masks went from 27.9 to 3.4 MB.' },
        { title: 'AI only where it helps', text: 'Real-ESRGAN enlarges small photos, but it is not used on faces, to avoid altering their features, or on masks where it made the fabric look worse.' },
      ],
    },
    highlights: {
      es: [
        'Tres estilos de pincel (líquido, seco y lente), con tamaño y duración ajustables, para ratón y pantalla táctil.',
        'Vitrina en perspectiva con seis máscaras, anillo de fotos que gira con el scroll y telaraña que se teje al bajar.',
        'Entre 136 y 144 fps medidos en un PC con RTX 4060 Ti y pantalla de 144 Hz.',
        'Español e inglés sin librerías añadidas, modo oscuro y respeto a la preferencia de reducir movimiento.',
        'Formulario de contacto con una función de Cloudflare que valida los datos y filtra bots.',
      ],
      en: [
        'Three brush styles (liquid, dry and lens) with adjustable size and duration, for mouse and touch.',
        'Perspective showcase with six masks, a photo ring that turns as you scroll and a web that weaves itself on the way down.',
        'Between 136 and 144 fps measured on a PC with an RTX 4060 Ti and a 144 Hz display.',
        'Spanish and English with no added libraries, dark mode and respect for the reduced-motion preference.',
        'Contact form with a Cloudflare function that validates the data and filters out bots.',
      ],
    },
    stack: ['react', 'typescript', 'framermotion', 'tailwind', 'vite', 'python', 'cloudflare', 'git', 'aitools'],
    gallery: gallery('spider-archive', [
      ['El pincel líquido descubre la máscara sobre el retrato de la portada', 'The liquid brush reveals the mask over the home page portrait'],
      ['Portada de 2017 con la máscara completa', '2017 home page with the full mask'],
      ['Escena de Queens al atardecer, ligada al scroll', 'Queens scene at sunset, tied to scroll'],
      ['Vitrina con seis máscaras en perspectiva', 'Showcase with six masks in perspective'],
      ['Trajes por dentro: pestañas y acordeón con sus características', 'Inside the suits: tabs and an accordion with their features'],
      ['Fotos de la semana en un anillo que gira al bajar', 'Photos of the week in a ring that turns as you scroll'],
      ['Escaparate con cuatro productos de muestra sobre la telaraña', 'Product display with four sample items on the web'],
      ['Menú de controles del pincel, modo oscuro y escáner', 'Controls menu for the brush, dark mode and scanner'],
      ['Cierre en inglés con el selector de tipo de proyecto', 'Closing section in English with the project type selector'],
      ['Portada, ciudad y escaparate en el móvil', 'Home page, city and product display on mobile'],
    ]),
    links: [],
    note: {
      es: 'Demo de concepto no oficial, sin relación con Marvel, Sony Pictures ni los actores. Personajes e imágenes pertenecen a sus titulares. Código privado.',
      en: 'Unofficial concept demo, not affiliated with Marvel, Sony Pictures or the actors. Characters and images belong to their owners. Private code.',
    },
  },
  {
    id: 'hospital-data',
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
    id: 'shiruka-apparel',
    featured: true,
    status: 'completed',
    context: 'personal',
    period: { from: '2026-12', to: '2026-12' },
    title: { es: 'ShiruKa Apparel', en: 'ShiruKa Apparel' },
    tagline: {
      es: 'Tienda de streetwear donde la ropa cuelga de una burra y se mueve',
      en: 'Streetwear store where the clothes hang from a rail and move',
    },
    summary: {
      es: 'Escaparate interactivo para una marca de colecciones cortas: las prendas cuelgan de una burra, giran al pasar el cursor y vuelan hasta su ficha con física de muelle. Tiene color, talla, guía de medidas y bolsa, en español e inglés y en modo claro y oscuro.',
      en: 'Interactive storefront for a brand with small collections: the garments hang from a rail, turn as the cursor passes and fly to their product page with spring physics. It has colour, size, size guide and bag, in Spanish and English and in light and dark mode.',
    },
    problem: {
      es: 'Casi todas las tiendas de ropa usan la misma cuadrícula de fotos con filtros. Funciona, pero no transmite nada de una marca pequeña con estética propia.',
      en: 'Almost every clothing store uses the same grid of photos with filters. It works, but it says nothing about a small brand with its own look.',
    },
    solution: {
      es: 'La portada es la propia colección, colgada como en una tienda física. Se recorre con el cursor o con el dedo, y cada prenda se amplía y se compra sin cambiar de página.',
      en: 'The home page is the collection itself, hanging as in a physical store. You browse it with the cursor or your finger, and each garment is enlarged and bought without changing page.',
    },
    decisions: {
      es: [
        { title: 'Sensación de volumen sin 3D', text: 'Dos fotos, de lado y de frente, se cruzan mientras rotan. Parece que la prenda gira y no hace falta ni un modelo ni un motor 3D.' },
        { title: 'Un péndulo que se empuja', text: 'Cada gesto suma velocidad al balanceo en vez de reiniciar la animación, así los movimientos se encadenan sin cortes.' },
        { title: 'La misma prenda viaja', text: 'La imagen de la burra y la de la ficha comparten identidad en Framer Motion: la prenda vuela de un sitio al otro y vuelve a su hueco.' },
        { title: 'Fondos recortados con un script', text: 'Python (rembg y Pillow) quita el fondo de las fotos y las alinea bajo su percha. Hubo que cambiar de modelo porque el primero borraba la camiseta blanca.' },
      ],
      en: [
        { title: 'A sense of volume without 3D', text: 'Two photos, side and front, cross over as they rotate. The garment seems to turn, with no model or 3D engine needed.' },
        { title: 'A pendulum you push', text: 'Each gesture adds speed to the swing instead of restarting the animation, so movements chain together without cuts.' },
        { title: 'The same garment travels', text: 'The image on the rail and the one on the product page share an identity in Framer Motion: the garment flies from one place to the other and back to its spot.' },
        { title: 'Backgrounds removed by a script', text: 'Python (rembg and Pillow) removes the background from the photos and aligns them under their hanger. The model had to be changed because the first one erased the white T-shirt.' },
      ],
    },
    highlights: {
      es: [
        'Balanceo, giro y vuelo de las prendas con muelles calibrados en Framer Motion.',
        'Ficha con cambio de color en vivo, guía de tallas y navegación entre prendas, también con el teclado.',
        'Bolsa que se conserva entre visitas y se valida contra el catálogo al cargar.',
        'Traducciones comprobadas por TypeScript y respeto a la preferencia de reducir movimiento.',
      ],
      en: [
        'Swinging, turning and flying garments with springs tuned in Framer Motion.',
        'Product page with live colour change, size guide and navigation between garments, also by keyboard.',
        'Bag that is kept between visits and checked against the catalogue on load.',
        'Translations checked by TypeScript and respect for the reduced-motion preference.',
      ],
    },
    stack: ['react', 'typescript', 'framermotion', 'tailwind', 'vite', 'python', 'git'],
    gallery: gallery('shiruka-apparel', [
      ['La burra en modo oscuro, con la chaqueta girada de frente', 'The rail in dark mode, with the hoodie turned to the front'],
      ['La colección colgada en la burra, en modo claro', 'The collection hanging on the rail, in light mode'],
      ['Una camiseta gira al pasar el cursor y las vecinas le abren hueco', 'A T-shirt turns as the cursor passes and its neighbours make room'],
      ['Ficha de producto con color, talla y detalles', 'Product page with colour, size and details'],
      ['La misma ficha tras cambiar a color negro', 'The same page after switching to black'],
      ['Guía de tallas con la talla elegida resaltada', 'Size guide with the chosen size highlighted'],
      ['Ficha de la chaqueta en inglés y modo oscuro', 'Hoodie page in English and dark mode'],
      ['Bolsa lateral con cantidades y subtotal', 'Side bag with quantities and subtotal'],
      ['La burra y la ficha de producto en el móvil', 'The rail and the product page on mobile'],
    ]),
    links: [],
    note: {
      es: 'Demo sin publicar y con código privado: el pago es simulado, y los precios y medidas son de ejemplo.',
      en: 'Unpublished demo with private code: checkout is simulated, and prices and measurements are examples.',
    },
  },
  {
    id: 'hamburgueseria',
    featured: true,
    status: 'completed',
    context: 'personal',
    period: { from: '2026-12', to: '2027-01' },
    title: { es: 'Web Hamburguesería', en: 'Burger Restaurant Website' },
    tagline: {
      es: 'Web conceptual donde la hamburguesa se monta al bajar por la página',
      en: 'Concept website where the burger is built as you scroll down',
    },
    summary: {
      es: 'Demo de la web de una hamburguesería ficticia, Basalto Burger Club. La portada monta la hamburguesa capa a capa con el scroll, y debajo están las favoritas, la carta con buscador y filtros, el menú de mediodía y los tres locales, todo en español e inglés.',
      en: 'Demo website for a fictional burger restaurant, Basalto Burger Club. The home page builds the burger layer by layer as you scroll, followed by the favourites, the menu with search and filters, the lunch deal and the three locations, all in Spanish and English.',
    },
    problem: {
      es: 'En el móvil, una carta larga sin buscador cuesta de recorrer, y quien quiere ir necesita encontrar enseguida la dirección, el horario y el teléfono.',
      en: 'On mobile, a long menu with no search is hard to get through, and anyone who wants to visit needs to find the address, opening hours and phone number right away.',
    },
    solution: {
      es: 'Una portada que enseña cada ingrediente antes de leer nada, una carta que se filtra en segundos y cada local con su dirección, su horario y un botón para llamar.',
      en: 'A home page that shows every ingredient before you read a word, a menu you can filter in seconds and each location with its address, opening hours and a call button.',
    },
    decisions: {
      es: [
        { title: 'De 3D a imágenes por capas', text: 'La primera versión usaba una hamburguesa en Three.js que parecía de videojuego. Se cambió por capas recortadas de imágenes: se ve más real y pesa menos.' },
        { title: 'La posición depende solo del scroll', text: 'Cada capa se coloca según un número entre 0 y 1, sin recordar de dónde viene. Por eso subir y bajar muestran exactamente la misma imagen.' },
        { title: 'Un solo sitio para cada precio', text: 'La carta y la portada leen los precios del mismo archivo, así que un cambio se hace una vez.' },
        { title: 'Movimiento opcional', text: 'Si el sistema pide reducir el movimiento, la portada muestra la hamburguesa ya montada, sin animación.' },
      ],
      en: [
        { title: 'From 3D to layered images', text: 'The first version used a Three.js burger that looked like a video game. It was replaced with layers cut out from images: more realistic and lighter.' },
        { title: 'Position depends only on scroll', text: 'Each layer is placed from a number between 0 and 1, without remembering where it came from, so scrolling up and down shows exactly the same image.' },
        { title: 'A single place for every price', text: 'The menu and the home page read prices from the same file, so a change is made once.' },
        { title: 'Optional motion', text: 'If the system asks for reduced motion, the home page shows the burger already built, with no animation.' },
      ],
    },
    highlights: {
      es: [
        'Animación con GSAP ScrollTrigger para tres hamburguesas, con 23 capas recortadas mediante un script de Python.',
        'Carta completa con buscador por plato o ingrediente y filtros, incluidos los platos sin gluten.',
        'Diseño adaptado de 320 a 1920 píxeles de ancho, sin desbordes.',
        'Pruebas automáticas con Playwright y axe, sin fallos de accesibilidad detectados.',
      ],
      en: [
        'GSAP ScrollTrigger animation for three burgers, with 23 layers cut out by a Python script.',
        'Full menu with search by dish or ingredient and filters, including gluten-free dishes.',
        'Responsive design from 320 to 1920 pixels wide, with no overflow.',
        'Automated tests with Playwright and axe, with no accessibility failures detected.',
      ],
    },
    stack: ['react', 'typescript', 'gsap', 'tailwind', 'vite', 'python', 'git'],
    gallery: gallery('hamburgueseria', [
      ['Portada con la hamburguesa desmontada por capas', 'Home page with the burger separated into layers'],
      ['El scroll acerca las capas y explica cada ingrediente', 'Scrolling brings the layers together and explains each ingredient'],
      ['La Crujiente ya montada, con precio y accesos a la carta y los locales', 'La Crujiente fully built, with its price and links to the menu and locations'],
      ['La Ahumada, otra de las tres hamburguesas de la portada', 'La Ahumada, another of the three burgers on the home page'],
      ['Sección de hamburguesas favoritas', 'Favourite burgers section'],
      ['Carta con buscador, categorías y filtros', 'Menu with search, categories and filters'],
      ['Carta filtrada por platos sin gluten', 'Menu filtered by gluten-free dishes'],
      ['Menú de mediodía con lo que incluye y su precio', 'Lunch deal with what it includes and its price'],
      ['Los tres locales con dirección, horario y botón para llamar', 'The three locations with address, opening hours and call button'],
      ['La portada en inglés, con la Doble Clásica', 'The home page in English, with the Doble Clásica burger'],
      ['La portada y la carta en el móvil', 'The home page and the menu on mobile'],
    ]),
    links: [],
    note: {
      es: 'Proyecto conceptual: la marca, los locales, los platos y los precios son ficticios. Las hamburguesas de la portada son imágenes generadas con IA. Código privado.',
      en: 'Concept project: the brand, locations, dishes and prices are fictional. The burgers on the home page are AI-generated images. Private code.',
    },
  },
  {
    id: 'portfolio-3d',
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

/** Destacados primero (en la misma fecha manda el orden de PROJECTS), «Próximamente» al final y, dentro de cada grupo, por fecha de inicio descendente. */
export const sortedProjects = [...PROJECTS].sort(
  (a, b) =>
    Number(!!b.featured) - Number(!!a.featured) ||
    Number(a.status === 'coming-soon') - Number(b.status === 'coming-soon') ||
    b.period.from.localeCompare(a.period.from),
);
