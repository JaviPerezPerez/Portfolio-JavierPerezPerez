/**
 * Textos de interfaz en español. Es la "fuente de verdad":
 * `en.ts` está tipado contra esta forma, así que si falta una clave en inglés
 * TypeScript da error. El contenido (proyectos, CV) vive en /data como Localized<>.
 */
const es = {
  loading: {
    title: 'Encendiendo las velas…',
    tip: 'Consejo: haz clic en los objetos que brillan.',
  },
  sceneError: {
    title: 'La estancia no ha podido abrirse',
    text: 'La escena 3D no ha cargado, pero puedes ver todo el contenido desde el menú de abajo.',
    retry: 'Intentarlo de nuevo',
  },
  hud: {
    role: 'Desarrollador Full Stack',
    back: 'Volver a la estancia',
    close: 'Cerrar',
    language: 'Cambiar idioma',
    nav: 'Navegación por secciones',
    hint: 'Explora la estancia: toca los objetos que brillan',
  },
  sections: {
    about: { name: 'El Escritorio', short: 'Sobre mí' },
    projects: { name: 'El Grimorio', short: 'Proyectos' },
    skills: { name: 'Pergamino de Habilidades', short: 'Habilidades' },
    contact: { name: 'El Cuervo Mensajero', short: 'Contacto' },
  },
  about: {
    education: 'Formación',
    experience: 'Experiencia',
    present: 'Actualidad',
  },
  projects: {
    intro: 'Cada proyecto es una misión completada (o por completar).',
    featured: 'Misión principal',
    backToList: 'Todas las misiones',
    problem: 'Problema',
    solution: 'Solución',
    decisions: 'Decisiones técnicas',
    highlights: 'Logros',
    stack: 'Tecnologías',
    gallery: 'Galería',
    galleryPrev: 'Imagen anterior',
    galleryNext: 'Imagen siguiente',
    galleryZoom: 'Ampliar imagen',
    links: 'Enlaces',
    status: {
      completed: 'Completada',
      'in-progress': 'En curso',
      'coming-soon': 'Próximamente',
    },
    context: {
      professional: 'Profesional',
      academic: 'Académico',
      personal: 'Personal',
    },
    linkKind: { repo: 'Código', demo: 'Demo', docs: 'Documentación', download: 'Descargar', instagram: 'Instagram' },
  },
  skills: {
    stack: 'Arsenal técnico',
    categories: {
      frontend: 'Frontend',
      backend: 'Backend',
      database: 'Bases de datos',
      devops: 'DevOps',
      ai: 'IA',
    },
    tiers: { main: 'Dominio', solid: 'Competente', familiar: 'Iniciado' },
    languages: 'Idiomas',
    soft: 'Aptitudes',
    experience: 'Experiencia',
  },
  contact: {
    intro: '¿Tienes una misión para mí? Envía un mensaje y el cuervo lo llevará.',
    email: 'Correo',
    github: 'GitHub',
    linkedin: 'LinkedIn',
    formTitle: 'Escribir un mensaje',
    name: 'Tu nombre',
    message: 'Mensaje',
    send: 'Enviar con el cuervo',
    replyTo: 'Tu correo',
    sending: 'Enviando…',
    sent: 'El cuervo ha entregado tu mensaje. ¡Gracias!',
    error: 'El cuervo no ha podido entregar el mensaje. Tu texto sigue aquí.',
    fallback: 'Enviarlo desde mi correo',
    note: 'Usaré tu correo solo para responderte.',
    how: 'Este formulario es solo para ponernos en contacto: el mensaje lo envía mi portfolio, no sale de tu cuenta de correo. Te responderé a la dirección que escribas.',
    previewTitle: 'Así me llegará',
    previewFrom: 'De',
    previewAuto: 'envío automático',
    previewReplyTo: 'Responder a',
    previewSubject: 'Asunto',
    previewMessage: 'Tu mensaje aparecerá aquí.',
  },
};

export default es;
export type Translation = typeof es;
