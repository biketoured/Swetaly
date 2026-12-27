// Chooses between the app and the design page (#/design, Edvard 2026-12-11) by the address bar's hash.
import { useEffect, useState } from 'react';
import { App } from './App';
import { DesignPage } from './DesignPage';

const isDesign = () => location.hash.startsWith('#/design');

export function Root() {
  const [design, setDesign] = useState(isDesign);
  useEffect(() => {
    const on = () => setDesign(isDesign());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return design ? <DesignPage /> : <App />;
}
