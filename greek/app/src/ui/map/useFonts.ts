// Names on the map are measured in the app's font, so they are placed again once the font has loaded.
import { useEffect, useState } from 'react';
import { forgetWidths } from './geometry';

export function useFonts(): number {
  const [n, setN] = useState(0);
  useEffect(() => {
    let on = true;
    void document.fonts?.ready.then(() => { if (on) { forgetWidths(); setN(x => x + 1); } });
    return () => { on = false; };
  }, []);
  return n;
}
