// What the ship's screens share: the voyage as it stands, names without their article, and numbers as people say them.
import { useMemo, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../AppContext';
import type { Island, VoyageLeg, VoyagePlan } from '../../content/types';
import type { IslandEvent } from '../../engine/events';
import { voyageOf, type Voyage } from '../../engine/ship';

export interface Trip extends Voyage {
  plan: VoyagePlan;
  byId: Map<string, Island>;
  /** the islands' names on the map, without article */
  names: Map<string, string>;
  /** the ids of the islands reached, in order */
  reached: string[];
  got: Map<string, IslandEvent>;
  /** an island's number on the route, from 1 */
  nth: (id: string) => number;
  legOf: (id: string) => VoyageLeg;
  /** nautical miles sailed so far */
  sailed: number;
}

/** null in content without islands (built before 2026-12-27). */
export function useTrip(): Trip | null {
  const { content, events } = useApp();
  const plan = content.voyage ?? null;
  return useMemo(() => {
    if (!plan?.islands.length) return null;
    const order = plan.islands.map(i => i.id), v = voyageOf(events, order), got = new Map(v.log.map(e => [e.islandId, e]));
    return {
      ...v, plan, got, byId: new Map(plan.islands.map(i => [i.id, i])), names: new Map(plan.islands.map(i => [i.id, bare(i.it)])), reached: v.log.map(e => e.islandId), nth: id => order.indexOf(id) + 1,
      legOf: id => plan.legs.find(l => l.id === plan.islands.find(i => i.id === id)?.leg) ?? plan.legs[0],
      sailed: plan.islands.reduce((s, i) => (got.has(i.id) ? s + i.nm : s), 0),
    };
  }, [plan, events]);
}

/** η Σέριφος → Σέριφος */
/** for a name under a picture: how many letters its longest word has, so that sea.css can make it fit */
export const letters = (name: string) => ({ '--n': Math.max(...name.split(/[\s-]+/).map(w => w.length)) }) as CSSProperties;
export const bare = (it: string): string => it.replace(/^(ο|η|το|οι|τα) /, '');
export const articleOf = (it: string): string => it.split(' ')[0];

/** Island numbers are measured on a satellite map, so they are rounded and always said with "about". */
export function roundArea(km2: number): { ha: number } | { km2: number } {
  if (km2 < 0.5) return { ha: Math.max(1, Math.round(km2 * 100)) };
  const to = (step: number) => Math.round(km2 / step) * step;
  return { km2: km2 >= 1000 ? to(10) : km2 >= 100 ? to(5) : km2 >= 10 ? to(1) : Math.round(km2 * 10) / 10 };
}
export const roundTop = (m: number): number => (m < 30 ? Math.max(5, Math.round(m / 5) * 5) : Math.round(m / 10) * 10);
/** nautical miles: whole, but one decimal for the short hops */
export const roundNm = (nm: number): number => (nm < 10 ? Math.round(nm * 10) / 10 : Math.round(nm));

export function useNumbers() {
  const { t, i18n } = useTranslation();
  const n = (x: number) => x.toLocaleString(i18n.language);
  return {
    n,
    nm: (x: number) => n(roundNm(x)),
    size: (i: Island) => { const a = roundArea(i.km2); return 'ha' in a ? t('ship.ha', { n: n(a.ha) }) : t('ship.km2', { n: n(a.km2) }); },
    top: (i: Island) => t('ship.top', { n: n(roundTop(i.top)) }),
    date: (ts: number) => new Date(ts).toLocaleDateString(i18n.language, { day: 'numeric', month: 'short', year: 'numeric' }),
  };
}
