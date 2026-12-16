import type { TechDef } from '@/types/content';

/**
 * Registro único de tecnologías. Añadir una = una línea.
 * `TechId` se deriva de las claves, así que un proyecto no puede
 * referenciar una tecnología que no exista aquí.
 * TODO(Javier): ajusta los `tier` a tu criterio.
 */
export const TECHS = {
  // Frontend
  javascript: { label: 'JavaScript', category: 'frontend', tier: 'main', showInSkills: true },
  typescript: { label: 'TypeScript', category: 'frontend', tier: 'solid', showInSkills: true },
  react: { label: 'React', category: 'frontend', tier: 'main', showInSkills: true },
  vue: { label: 'Vue.js', category: 'frontend', tier: 'solid', showInSkills: true },
  tailwind: { label: 'Tailwind CSS', category: 'frontend', tier: 'solid', showInSkills: true },
  css: { label: 'CSS3', category: 'frontend', tier: 'solid', showInSkills: true },
  bootstrap: { label: 'Bootstrap', category: 'frontend', tier: 'familiar', showInSkills: true },
  threejs: { label: 'Three.js', category: 'frontend', tier: 'solid' },
  blender: { label: 'Blender', category: 'frontend', tier: 'familiar' },
  // Backend
  java: { label: 'Java', category: 'backend', tier: 'main', showInSkills: true },
  spring: { label: 'Spring Boot', category: 'backend', tier: 'solid', showInSkills: true },
  python: { label: 'Python', category: 'backend', tier: 'main', showInSkills: true },
  fastapi: { label: 'FastAPI', category: 'backend', tier: 'solid', showInSkills: true },
  php: { label: 'PHP', category: 'backend', tier: 'solid', showInSkills: true },
  laravel: { label: 'Laravel', category: 'backend', tier: 'solid', showInSkills: true },
  rest: { label: 'APIs REST', category: 'backend', tier: 'main', showInSkills: true },
  telegram: { label: 'Telegram Bot API', category: 'backend', tier: 'solid' },
  // Bases de datos
  mysql: { label: 'MySQL', category: 'database', tier: 'main', showInSkills: true },
  postgresql: { label: 'PostgreSQL', category: 'database', tier: 'solid', showInSkills: true },
  sqlite: { label: 'SQLite', category: 'database', tier: 'solid', showInSkills: true },
  supabase: { label: 'Supabase', category: 'database', tier: 'familiar' },
  mongodb: { label: 'MongoDB', category: 'database', tier: 'familiar', showInSkills: true },
  oracle: { label: 'Oracle', category: 'database', tier: 'familiar', showInSkills: true },
  redis: { label: 'Redis', category: 'database', tier: 'familiar', showInSkills: true },
  // DevOps
  docker: { label: 'Docker', category: 'devops', tier: 'solid', showInSkills: true },
  git: { label: 'Git / GitHub', category: 'devops', tier: 'main', showInSkills: true },
  cloudflare: { label: 'Cloudflare Workers', category: 'devops', tier: 'familiar' },
  // IA
  llm: { label: 'LLMs / RAG', category: 'ai', tier: 'solid', showInSkills: true },
  aitools: { label: 'Claude Code · Gemini', category: 'ai', tier: 'main', showInSkills: true },
} as const satisfies Record<string, TechDef>;

export type TechId = keyof typeof TECHS;
