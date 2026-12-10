import type { Localized, TimelineEntry } from '@/types/content';

export const profile = {
  name: 'Javier Pérez Pérez',
  email: 'javiperezperez265@gmail.com',
  // TODO(Javier): pon tu usuario real de GitHub.
  github: 'https://github.com/JaviPerezPerez',
  location: 'Güímar, Tenerife',

  /** Historia que se "teclea" en el terminal del escritorio. */
  story: {
    es: [
      'Desde pequeño me han atrapado los videojuegos: no solo jugarlos, también entender cómo estaban hechos por dentro.',
      'Mi favorito siempre ha sido World of Warcraft. También intenté abrirme paso en la escena competitiva de Fortnite y Valorant, y de ahí me quedé con algo que aplico al código: practicar, analizar los errores y mejorar cada día.',
      'Fuera de la pantalla me gusta el deporte: otra forma de competir, entrenar y superarme.',
      'Hoy soy desarrollador Full Stack con doble titulación DAM + DAW: interfaces con React y Vue, backends en Java y Python, y automatización para que los equipos trabajen mejor.',
    ],
    en: [
      'Ever since I was a kid I have been hooked on video games: not just playing them, but understanding how they were built.',
      'My favourite has always been World of Warcraft. I also tried to make my way in the Fortnite and Valorant competitive scenes, and I took something from it that I apply to code: practise, analyse mistakes and get better every day.',
      'Away from the screen I love sports: another way to compete, train and push myself.',
      "Today I'm a Full Stack developer with a double DAM + DAW qualification: React and Vue interfaces, Java and Python backends, and automation that helps teams work better.",
    ],
  } satisfies Localized<string[]>,

  education: [
    {
      id: 'daw',
      title: {
        es: 'CFGS Desarrollo de Aplicaciones Web (DAW)',
        en: 'HND Web Application Development (DAW)',
      },
      place: 'CIFP César Manrique',
      period: { from: '2025-09', to: '2026-06' },
    },
    {
      id: 'dam',
      title: {
        es: 'CFGS Desarrollo de Aplicaciones Multiplataforma (DAM)',
        en: 'HND Multiplatform Application Development (DAM)',
      },
      place: 'CIFP César Manrique',
      period: { from: '2023-09', to: '2025-06' },
    },
    {
      id: 'bach',
      title: { es: 'Bachillerato Tecnológico', en: 'Technology Baccalaureate' },
      place: 'IES Güímar',
      period: { from: '2021-09', to: '2023-06' },
    },
  ] satisfies TimelineEntry[],

  experience: [
    {
      id: 'atlantis',
      title: {
        es: 'Desarrollador Full Stack (Web / Automatizaciones)',
        en: 'Full Stack Developer (Web / Automation)',
      },
      place: 'Atlantis Technology',
      period: { from: '2026-03', to: '2026-05' },
      description: {
        es: 'Full stack de Web-Rutas (Vue + Laravel), microservicios en FastAPI, SQL, Docker y revisión de código en Git.',
        en: 'Full stack on Web-Rutas (Vue + Laravel), FastAPI microservices, SQL, Docker and Git code reviews.',
      },
    },
    {
      id: 'guimar',
      title: { es: 'Desarrollador de Automatizaciones', en: 'Automation Developer' },
      place: 'Ayuntamiento de Güímar',
      period: { from: '2025-02', to: '2025-05' },
      description: {
        es: 'Chatbot de atención ciudadana en Python + Telegram con base de conocimiento MySQL.',
        en: 'Citizen support chatbot in Python + Telegram with a MySQL knowledge base.',
      },
    },
  ] satisfies TimelineEntry[],

  languages: [
    { name: { es: 'Español', en: 'Spanish' }, level: { es: 'Nativo', en: 'Native' } },
    { name: { es: 'Inglés', en: 'English' }, level: { es: 'B2 · Cambridge', en: 'B2 · Cambridge' } },
  ] satisfies { name: Localized; level: Localized }[],

  softSkills: {
    es: ['Resolución de incidencias', 'Trabajo en equipo', 'Aprendizaje rápido de nuevas tecnologías'],
    en: ['Troubleshooting', 'Teamwork', 'Fast learner of new technologies'],
  } satisfies Localized<string[]>,
};
