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
      es: 'Chatbot automatizado en Python que responde dudas frecuentes de la ciudadanía a través de Telegram, apoyado en una base de conocimiento en MySQL.',
      en: 'Automated Python chatbot that answers common citizen questions via Telegram, backed by a MySQL knowledge base.',
    },
    highlights: {
      es: [
        'Diseño y construcción completos del bot en Python.',
        'Integración con la Telegram Bot API.',
        'Base de conocimiento en MySQL para resolver consultas sencillas.',
      ],
      en: [
        'End-to-end design and build of the bot in Python.',
        'Telegram Bot API integration.',
        'MySQL knowledge base to resolve simple enquiries.',
      ],
    },
    stack: ['python', 'telegram', 'mysql'],
    gallery: [],
    links: [],
  },
  {
    id: 'atlantis-rag',
    status: 'coming-soon',
    context: 'professional',
    organization: 'Atlantis Technology',
    period: { from: '2026-03', to: '2026-05' },
    title: { es: 'Soluciones RAG / IA', en: 'RAG / AI solutions' },
    tagline: {
      es: 'Asistentes con recuperación de contexto',
      en: 'Retrieval-augmented assistants',
    },
    // TODO(Javier): describe el caso de uso real.
    summary: {
      es: 'Servicios en Python que combinan modelos de lenguaje con recuperación de documentos internos. Caso de estudio en preparación.',
      en: 'Python services combining language models with retrieval over internal documents. Case study in progress.',
    },
    highlights: { es: [], en: [] },
    stack: ['python', 'fastapi', 'llm', 'docker'],
    gallery: [],
    links: [],
  },
  {
    id: 'data-automation',
    status: 'coming-soon',
    context: 'professional',
    organization: 'Atlantis Technology',
    period: { from: '2026-03', to: '2026-05' },
    title: { es: 'Automatización de datos', en: 'Data automation' },
    tagline: {
      es: 'Pipelines y herramientas internas',
      en: 'Pipelines and internal tooling',
    },
    // TODO(Javier): describe el caso de uso real.
    summary: {
      es: 'Automatización de procesos y análisis de datos con Python y SQL para equipos internos. Caso de estudio en preparación.',
      en: 'Process automation and data analysis with Python and SQL for internal teams. Case study in progress.',
    },
    highlights: { es: [], en: [] },
    stack: ['python', 'mysql', 'rest'],
    gallery: [],
    links: [],
  },
];

/** Destacados primero, luego por fecha de inicio descendente. */
export const sortedProjects = [...PROJECTS].sort(
  (a, b) => Number(!!b.featured) - Number(!!a.featured) || b.period.from.localeCompare(a.period.from),
);
