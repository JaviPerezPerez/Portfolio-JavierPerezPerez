import { create } from 'zustand';
import type { SectionId, View } from '@/types/content';

/**
 * Máquina de estados de la cámara/escena.
 *
 *   loading ──(assets listos + fade)──▶ intro ──tween──▶ idle(overview)
 *   idle ──goTo(section)──▶ moving ──tween completo──▶ focused  (panel visible)
 *   focused ──goTo(otra)──▶ moving ──▶ focused
 *   loading/intro ──goTo(section)──▶ el intro vuela directo a la sección ──▶ focused
 *   focused ──goTo('overview') / Esc / clic en vacío──▶ moving ──▶ idle
 *
 * La cámara (CameraRig) solo LEE `view` y escribe `phase` al terminar el tween.
 * El HUD y los objetos 3D solo llaman a `goTo`. Nadie más toca la cámara.
 */
export type CameraPhase = 'loading' | 'intro' | 'moving' | 'idle' | 'focused';
export type Quality = 'high' | 'low';

export interface ContactDraft {
  name: string;
  email: string;
  message: string;
}

export const EMPTY_DRAFT: ContactDraft = { name: '', email: '', message: '' };

interface SceneState {
  view: View;
  phase: CameraPhase;
  hovered: SectionId | null;
  /** Suspense resuelto: geometrías/GLB/texturas listos */
  sceneReady: boolean;
  /** Descargas de la escena (lo escribe scene/LoadProgress) */
  download: { progress: number; active: boolean };
  /** El 3D no ha podido cargar: los paneles se abren sin esperar a la cámara */
  sceneFailed: boolean;
  quality: Quality;
  /** Proyecto abierto dentro del Grimorio (null = listado) */
  activeProjectId: string | null;
  /** Borrador del formulario: sobrevive al cierre del panel */
  contactDraft: ContactDraft;

  /** Cambio de vista y proyecto a la vez (lo usa la sincronización con la URL) */
  navigate: (view: View, projectId: string | null) => void;
  goTo: (view: View) => void;
  setPhase: (phase: CameraPhase) => void;
  setHovered: (id: SectionId | null) => void;
  setSceneReady: () => void;
  setDownload: (download: SceneState['download']) => void;
  failScene: () => void;
  startIntro: () => void;
  setQuality: (q: Quality) => void;
  openProject: (id: string | null) => void;
  setContactDraft: (patch: Partial<ContactDraft>) => void;
}

/** Fase en la que queda una vista cuando la cámara ya ha llegado. */
const arrived = (view: View): CameraPhase => (view === 'overview' ? 'idle' : 'focused');

export const useSceneStore = create<SceneState>((set, get) => ({
  view: 'overview',
  phase: 'loading',
  hovered: null,
  sceneReady: false,
  download: { progress: 0, active: false },
  sceneFailed: false,
  // ?fx=low fuerza calidad baja (útil para depurar o equipos muy modestos)
  quality: typeof location !== 'undefined' && new URLSearchParams(location.search).get('fx') === 'low' ? 'low' : 'high',
  activeProjectId: null,
  contactDraft: EMPTY_DRAFT,

  navigate: (view, projectId) => {
    const { phase, view: current, activeProjectId, sceneFailed } = get();
    if (view === current) {
      if (projectId !== activeProjectId) set({ activeProjectId: projectId });
      return;
    }
    set({
      view,
      // Cargando: se guarda el destino y el intro irá directo a él.
      phase: sceneFailed ? arrived(view) : phase === 'loading' ? 'loading' : 'moving',
      hovered: null,
      activeProjectId: projectId,
    });
  },
  goTo: (view) => {
    if (view !== get().view) get().navigate(view, null);
  },
  setPhase: (phase) => set({ phase }),
  setHovered: (hovered) => set({ hovered }),
  setSceneReady: () => set({ sceneReady: true }),
  setDownload: (download) => set({ download }),
  failScene: () => set({ sceneFailed: true, hovered: null, phase: arrived(get().view) }),
  startIntro: () => {
    if (get().phase === 'loading') set({ phase: 'intro' });
  },
  setQuality: (quality) => set({ quality }),
  openProject: (activeProjectId) => set({ activeProjectId }),
  setContactDraft: (patch) => set({ contactDraft: { ...get().contactDraft, ...patch } }),
}));

/** El panel de sección solo aparece cuando la cámara ya ha llegado. */
export const selectPanelOpen = (s: SceneState) => s.view !== 'overview' && s.phase === 'focused';
