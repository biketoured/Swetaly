// The ship comes to an island: once per visit, when the learner opens the main page, the ship or the map on a later learning day
// than the lesson that gave the wind (engine/ship.ts), also when the app was left open over night. The arrival is logged first
// and shown after, so closing the card (or the app) can never lose it.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../AppContext';
import { arrival } from '../../engine/ship';

export function useArrival(on: boolean): [string | null, () => void] {
  const { content, events, now, log } = useApp();
  const [fresh, setFresh] = useState<string | null>(null), [awake, setAwake] = useState(0);
  const busy = useRef(false);
  useEffect(() => {
    const seen = () => { if (document.visibilityState === 'visible') setAwake(n => n + 1); };
    document.addEventListener('visibilitychange', seen);
    return () => document.removeEventListener('visibilitychange', seen);
  }, []);
  useEffect(() => {
    if (!on || busy.current || !content.voyage?.islands.length) return;
    const at = arrival(events, content.voyage.islands.map(i => i.id), now());
    if (!at) return;
    busy.current = true;
    log([{ type: 'island', ...at }]).then(() => setFresh(at.islandId), () => {}).finally(() => { busy.current = false; });
  }, [on, content, events, now, log, awake]);
  return [fresh, useCallback(() => setFresh(null), [])];
}
