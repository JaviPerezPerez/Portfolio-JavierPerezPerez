import { PROJECTS } from '@/data/projects';
import { SECTIONS, type SectionId } from '@/types/content';
import { useSceneStore } from './useSceneStore';

/**
 * URL ↔ estado de la escena, con hash para no depender del servidor:
 *   (sin hash)                  vista general
 *   #/contact                   sección
 *   #/projects/hospital-data    proyecto abierto
 * Cada navegación añade una entrada al historial: Atrás/Adelante mueven la cámara.
 */
function parseHash(hash: string) {
  const [section, projectId] = hash.replace(/^#\/?/, '').split('/');
  if (!SECTIONS.includes(section as SectionId)) return { view: 'overview' as const, projectId: null };
  const known = section === 'projects' && PROJECTS.some((p) => p.id === projectId);
  return { view: section as SectionId, projectId: known ? projectId : null };
}

function currentHash(): string {
  const { view, activeProjectId } = useSceneStore.getState();
  if (view === 'overview') return '';
  return activeProjectId ? `#/${view}/${activeProjectId}` : `#/${view}`;
}

const urlWith = (hash: string) => location.pathname + location.search + hash;

/** La URL manda: carga inicial, Atrás/Adelante o hash editado a mano. */
function applyUrl() {
  const { view, projectId } = parseHash(location.hash);
  useSceneStore.getState().navigate(view, projectId);
  // Hash desconocido o incompleto → se corrige sin añadir historial
  if (location.hash !== currentHash()) history.replaceState(null, '', urlWith(currentHash()));
}

export function startUrlSync() {
  applyUrl();
  window.addEventListener('popstate', applyUrl);
  useSceneStore.subscribe(() => {
    const hash = currentHash();
    if (location.hash !== hash) history.pushState(null, '', urlWith(hash));
  });
}
