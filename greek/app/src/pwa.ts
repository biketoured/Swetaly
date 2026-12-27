// Service-worker registration (offline use). The update is only applied when the learner taps
// "Uppdatera" on the Lektioner screen. registerPwa() is called from main.tsx only, so tests never load it.
let ready = false;
let doUpdate: ((reload?: boolean) => Promise<void>) | null = null;
const listeners = new Set<() => void>();

export function updateAvailable(): boolean { return ready; }
export function subscribeUpdate(cb: () => void): () => void { listeners.add(cb); return () => listeners.delete(cb); }
export async function applyUpdate(): Promise<void> { await doUpdate?.(true); }

export async function registerPwa(): Promise<void> {
  if (!('serviceWorker' in navigator)) return;
  const { registerSW } = await import('virtual:pwa-register');
  doUpdate = registerSW({
    onNeedRefresh() { ready = true; listeners.forEach(l => l()); },
  });
}
