import { create } from 'zustand';
import type { SectionId, View } from '@/types/content';

/**
 * Máquina de estados de la cámara/escena.
 *
 *   loading ──(assets listos + fade)──▶ intro ──tween──▶ idle(overview)
 *   idle ──goTo(section)──▶ moving ──tween completo──▶ focused  (panel visible)
 *   focused ──goTo(otra)──▶ moving ──▶ focused
 *   focused ──goTo('overview') / Esc / clic en vacío──▶ moving ──▶ idle
 *
 * La cámara (CameraRig) solo LEE `view` y escribe `phase` al terminar el tween.
 * El HUD y los objetos 3D solo llaman a `goTo`. Nadie más toca la cámara.
 */
export type CameraPhase = 'loading' | 'intro' | 'moving' | 'idle' | 'focused';
export type Quality = 'high' | 'low';

interface SceneState {
  view: View;
  phase: CameraPhase;
  hovered: SectionId | null;
  /** Suspense resuelto: geometrías/GLB/texturas listos */
  sceneReady: boolean;
  quality: Quality;
  /** Proyecto abierto dentro del Grimorio (null = listado) */
  activeProjectId: string | null;

  goTo: (view: View) => void;
  setPhase: (phase: CameraPhase) => void;
  setHovered: (id: SectionId | null) => void;
  setSceneReady: () => void;
  startIntro: () => void;
  setQuality: (q: Quality) => void;
  openProject: (id: string | null) => void;
}

export const useSceneStore = create<SceneState>((set, get) => ({
  view: 'overview',
  phase: 'loading',
  hovered: null,
  sceneReady: false,
  // ?fx=low fuerza calidad baja (útil para depurar o equipos muy modestos)
  quality: typeof location !== 'undefined' && new URLSearchParams(location.search).get('fx') === 'low' ? 'low' : 'high',
  activeProjectId: null,

  goTo: (view) => {
    const { phase, view: current } = get();
    if (phase === 'loading' || phase === 'intro') return;
    if (view === current) return;
    set({
      view,
      phase: 'moving',
      hovered: null,
      activeProjectId: view === 'projects' ? get().activeProjectId : null,
    });
  },
  setPhase: (phase) => set({ phase }),
  setHovered: (hovered) => set({ hovered }),
  setSceneReady: () => set({ sceneReady: true }),
  startIntro: () => set({ phase: 'intro' }),
  setQuality: (quality) => set({ quality }),
  openProject: (activeProjectId) => set({ activeProjectId }),
}));

/** El panel de sección solo aparece cuando la cámara ya ha llegado. */
export const selectPanelOpen = (s: SceneState) => s.view !== 'overview' && s.phase === 'focused';
