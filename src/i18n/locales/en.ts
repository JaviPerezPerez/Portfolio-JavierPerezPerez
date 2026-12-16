import type { Translation } from './es';

const en: Translation = {
  loading: {
    title: 'Lighting the candles…',
    tip: 'Tip: click the glowing objects.',
  },
  hud: {
    role: 'Full Stack Developer',
    back: 'Back to the room',
    close: 'Close',
    language: 'Change language',
    nav: 'Section navigation',
    hint: 'Explore the room: tap the glowing objects',
  },
  sections: {
    about: { name: 'The Desk', short: 'About' },
    projects: { name: 'The Grimoire', short: 'Projects' },
    skills: { name: 'Scroll of Skills', short: 'Skills' },
    contact: { name: 'The Messenger Raven', short: 'Contact' },
  },
  about: {
    education: 'Education',
    experience: 'Experience',
    present: 'Present',
  },
  projects: {
    intro: 'Every project is a quest — completed or still underway.',
    featured: 'Main quest',
    backToList: 'All quests',
    highlights: 'Achievements',
    stack: 'Tech stack',
    gallery: 'Gallery',
    galleryPrev: 'Previous image',
    galleryNext: 'Next image',
    galleryZoom: 'Enlarge image',
    galleryEmpty: 'The illustrations for this quest are still being painted.',
    links: 'Links',
    status: {
      completed: 'Completed',
      'in-progress': 'In progress',
      'coming-soon': 'Coming soon',
    },
    context: {
      professional: 'Professional',
      academic: 'Academic',
      personal: 'Personal',
    },
    linkKind: { repo: 'Code', demo: 'Demo', docs: 'Docs' },
  },
  skills: {
    stack: 'Technical arsenal',
    categories: {
      frontend: 'Frontend',
      backend: 'Backend',
      database: 'Databases',
      devops: 'DevOps',
      ai: 'AI',
    },
    tiers: { main: 'Mastery', solid: 'Proficient', familiar: 'Apprentice' },
    languages: 'Languages',
    soft: 'Soft skills',
    experience: 'Experience',
  },
  contact: {
    intro: 'Got a quest for me? Send a message and the raven will carry it.',
    email: 'Email',
    github: 'GitHub',
    formTitle: 'Write a message',
    name: 'Your name',
    message: 'Message',
    send: 'Send with the raven',
    replyTo: 'Your email',
    sending: 'Sending…',
    sent: 'The raven has delivered your message. Thank you!',
    error: 'The raven could not deliver the message. Your text is still here.',
    fallback: 'Send it from my email app',
    note: 'I will only use your email to reply to you.',
  },
};

export default en;
