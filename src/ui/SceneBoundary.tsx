import { Component, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useSceneStore } from '@/store/useSceneStore';

/**
 * Si la escena 3D falla (sin WebGL, un modelo o el propio código no se descargan),
 * la web sigue: el store pasa a abrir los paneles sin esperar a la cámara.
 */
export class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    useSceneStore.getState().failScene();
  }

  render() {
    return this.state.failed ? <SceneError /> : this.props.children;
  }
}

function SceneError() {
  const { t } = useTranslation();
  const view = useSceneStore((s) => s.view);
  if (view !== 'overview') return null; // el panel abierto lo taparía a medias
  return (
    <div role="alert" className="grid h-full place-items-center px-6 text-center">
      <div className="max-w-md space-y-4">
        <p className="font-display text-lg tracking-wider text-parchment">{t('sceneError.title')}</p>
        <p className="text-sm text-parchment/75">{t('sceneError.text')}</p>
        <button
          type="button"
          onClick={() => location.reload()}
          className="rounded-sm border border-gold/50 px-4 py-2 text-sm text-gold transition hover:bg-gold/10 focus-visible:outline-2 focus-visible:outline-gold"
        >
          {t('sceneError.retry')}
        </button>
      </div>
    </div>
  );
}
