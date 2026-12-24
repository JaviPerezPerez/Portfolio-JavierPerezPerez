import { useEffect, useState } from 'react';

/** true cuando Cinzel está cargada: las texturas de canvas con texto se repintan entonces. */
export function useFontsReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    document.fonts.load('700 58px Cinzel').finally(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);
  return ready;
}
