import type { TechId } from '@/data/techs';

/* ───────────── Idiomas ───────────── */
export const LANGS = ['es', 'en'] as const;
export type Lang = (typeof LANGS)[number];

/** Cualquier contenido traducible. TS obliga a rellenar ES y EN. */
export type Localized<T = string> = Record<Lang, T>;

/* ───────────── Secciones / vistas ───────────── */
export const SECTIONS = ['about', 'projects', 'skills', 'contact'] as const;
export type SectionId = (typeof SECTIONS)[number];
export type View = 'overview' | SectionId;

/* ───────────── Fechas ───────────── */
/** 'YYYY-MM'. Sin `to` = actualidad. */
export type YearMonth = `${number}-${number}`;
export interface Period {
  from: YearMonth;
  to?: YearMonth;
}

/* ───────────── Proyectos (Grimorio) ───────────── */
export type ProjectStatus = 'completed' | 'in-progress' | 'coming-soon';
export type ProjectContext = 'professional' | 'academic' | 'personal';

export interface ProjectLink {
  kind: 'repo' | 'demo' | 'docs' | 'download' | 'instagram';
  url: string;
}

/** Decisión técnica: qué se hizo y por qué */
export interface ProjectDecision {
  title: string;
  text: string;
}

export interface ProjectImage {
  /** Ruta en /public, p. ej. '/projects/web-rutas/01.webp' */
  src: string;
  alt: Localized;
}

export interface Project {
  /** slug estable, se usa en la URL (#/projects/<id>) */
  id: string;
  title: Localized;
  tagline: Localized;
  summary: Localized;
  /** Caso de estudio (opcional): qué había que resolver, cómo y con qué decisiones */
  problem?: Localized;
  solution?: Localized;
  decisions?: Localized<ProjectDecision[]>;
  highlights: Localized<string[]>;
  stack: TechId[];
  status: ProjectStatus;
  context: ProjectContext;
  organization?: string;
  period: Period;
  featured?: boolean;
  /** La primera imagen es la portada de la tarjeta */
  gallery: ProjectImage[];
  links: ProjectLink[];
  /** Nota al pie: código privado, créditos… */
  note?: Localized;
}

/* ───────────── CV ───────────── */
export interface TimelineEntry {
  id: string;
  title: Localized;
  place: string;
  period: Period;
  description?: Localized;
}

/* ───────────── Habilidades ───────────── */
export type TechCategory = 'frontend' | 'backend' | 'database' | 'devops' | 'ai';
/** main = uso diario · solid = lo he usado en proyectos · familiar = base */
export type SkillTier = 'main' | 'solid' | 'familiar';

export interface TechDef {
  label: string;
  category: TechCategory;
  tier: SkillTier;
  /** Muestra en la página de habilidades (false = solo etiqueta de proyecto) */
  showInSkills?: boolean;
}
