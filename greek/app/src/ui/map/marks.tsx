// What is drawn on top of the map in the other layers, as in the Italian app: the stories (seals, rings, one person's trail),
// the regions' names, the towns. Sizes are in screen pixels times `u` (km per pixel).
// Each region's seal is an emblem from an ancient coin of the region (coins.json, drawn for this app; sources in tools/islands/).
import type { ReactNode } from 'react';
import type { Content, MapPlace, MapStory } from '../../content/types';
import { chapterCount, groupBy, type Journey, type Visit } from '../../engine/storymap';
import { apart, ATHOS, GREECE, REGIONS, SIZE, TOP_TOWNS, type Box, type Labeller, type Pt, type Town } from './geometry';
import coinJson from './coins.json';

const COINS = coinJson as Record<string, string>;
/** the border of pearls, a little uneven as on a struck coin: [size, the pearls] */
const PEARLS: [number, string][] = [
  [2.4, 'M61.1 32.1h.01M60.9 36.4h.01M46.4 57.1h.01M38.8 59.9h.01M29.7 60.1h.01M17.4 56.2h.01M10.9 51.6h.01M8.6 48.0h.01M3.6 27.4h.01M6.2 19.1h.01M11.1 12.3h.01M13.8 9.4h.01M18.0 7.1h.01M29.8 3.7h.01M46.4 6.9h.01M50.0 9.5h.01M56.1 15.7h.01M58.2 19.2h.01M59.7 23.2h.01M60.8 27.6h.01'],
  [2.7, 'M59.6 40.4h.01M58.4 44.0h.01M50.0 54.1h.01M42.2 58.6h.01M25.5 59.8h.01M4.5 40.4h.01M4.6 23.7h.01M8.2 16.1h.01M21.9 4.8h.01M34.3 3.6h.01M38.7 3.8h.01M53.3 12.4h.01'],
  [3, 'M55.5 48.2h.01M53.5 51.2h.01M33.9 60.3h.01M21.3 58.4h.01M14.1 53.9h.01M6.3 44.1h.01M3.6 36.5h.01M3.2 31.9h.01M25.3 4.1h.01M42.9 5.3h.01'],
];
/** at most this many legs of a journey are drawn */
export const LEGS = 4;
const f = (n: number) => Math.round(n * 100) / 100;
export const ink = (s: MapStory) => `var(--st-${s.id}, var(--main))`;
const guess = (p: MapPlace) => (p.approx ? 'guess' : '');

/** A region's coin, large, in the panel: the emblem inside a border of pearls. */
export function Coin({ region }: { region: number }) {
  if (!COINS[region]) return null;
  return (
    <svg className="coin" viewBox="0 0 64 64" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeLinecap="round">{PEARLS.map(([w, d]) => <path key={w} strokeWidth={w} d={d} />)}</g>
      <g transform="translate(4.6 4.6) scale(1.14)" dangerouslySetInnerHTML={{ __html: COINS[region] }} />
    </svg>
  );
}
export const hasCoin = (region: number): boolean => !!COINS[region];
/** The emblems for the seals, in <defs> once. */
export function CoinDefs({ ids }: { ids: number[] }) {
  return <defs>{ids.map(id => <symbol key={id} id={`coin-${id}`} viewBox="0 0 48 48" dangerouslySetInnerHTML={{ __html: COINS[id] ?? '' }} />)}</defs>;
}

/** What a tap on a mark opens. */
export type Hit = { region: number } | { place: string };
export interface Marks { shapes: ReactNode; hits: (Pt & { hit: Hit; label: string })[] }

/** All stories, the whole of Greece: one seal per painted region. */
export function seals(visits: Visit[], u: number): Marks {
  const at = apart(groupBy(visits, v => v.place.region).map(([region]) => ({ region, x: REGIONS.get(region)!.c[0], y: REGIONS.get(region)!.c[1] })), 34 * u);
  return {
    shapes: at.map(p => (
      <g key={p.region} className="seal">
        <circle cx={f(p.x)} cy={f(p.y)} r={f(16 * u)} strokeWidth={f(1.3 * u)} />
        <use href={`#coin-${p.region}`} x={f(p.x - 12.5 * u)} y={f(p.y - 12.5 * u)} width={f(25 * u)} height={f(25 * u)} />
      </g>
    )),
    hits: at.map(p => ({ x: p.x, y: p.y, hit: { region: p.region }, label: REGIONS.get(p.region)!.name })),
  };
}

/** All stories, close up: one ring per place, in the colours of its stories, with its number of chapters. */
export function rings(content: Content, visits: Visit[], region: number, u: number, L: Labeller, label: (place: string, n: number) => string): Marks {
  const r = 12 * u, round = 2 * Math.PI * r;
  const at = apart(groupBy(visits.filter(v => v.place.region === region), v => v.key).map(([key, v]) => ({ key, v, place: v[0].place, n: chapterCount(content, v), x: v[0].place.x, y: v[0].place.y })), 29 * u);
  at.forEach(p => L.keep(p, 15));
  at.forEach(p => L.put(p, p.place.name, { size: 16, gap: 18, cls: guess(p.place) }));
  return {
    shapes: at.map(p => {
      const ss = [...new Set(p.v.map(v => v.story))], part = round / ss.length;
      return (
        <g key={p.key} className="ring">
          <circle cx={f(p.x)} cy={f(p.y)} r={f(14.5 * u)} fill="var(--paper)" />
          {ss.map((s, i) => <circle key={s.id} cx={f(p.x)} cy={f(p.y)} r={f(r)} fill="none" stroke={ink(s)} strokeWidth={f(3.4 * u)} strokeDasharray={`${f(part - (ss.length > 1 ? 2.5 * u : 0))} ${f(round)}`} strokeDashoffset={f(-part * i)} />)}
          <text x={f(p.x)} y={f(p.y + 5 * u)} fontSize={f(15 * u)}>{p.n}</text>
        </g>
      );
    }),
    hits: at.map(p => ({ x: p.x, y: p.y, hit: { place: p.key }, label: label(p.place.name, p.n) })),
  };
}

/** One person: the latest place large, the last legs as a dotted trail that fades backwards, an arrow towards the goal. */
export function trail(story: MapStory, { way, goal }: Journey, places: Record<string, MapPlace>, u: number, L: Labeller): Marks {
  const last = way.at(-1)!, n = way.length, others = [...new Set([...way].reverse())].filter(p => p !== last), legs: ReactNode[] = [];
  for (let i = Math.max(0, n - 1 - LEGS); i < n - 1; i++) {
    // a soft curve through the stops, bent a little so that there and back don't lie on top of each other
    const b = way[i], c = way[i + 1], a = way[i - 1] ?? b, d = way[i + 2] ?? c, t = (i % 2 ? -1 : 1) * 0.07, sx = (c.y - b.y) * t, sy = (c.x - b.x) * t;
    legs.push(<path key={i} className="route" style={{ stroke: ink(story) }} strokeWidth={f(2.8 * u)} strokeDasharray={`${f(0.1 * u)} ${f(6 * u)}`} opacity={f(0.95 - (n - 2 - i) * 0.2)}
      d={`M${f(b.x)} ${f(b.y)}C${f(b.x + (c.x - a.x) / 6 - sx)} ${f(b.y + (c.y - a.y) / 6 + sy)} ${f(c.x - (d.x - b.x) / 6 - sx)} ${f(c.y - (d.y - b.y) / 6 + sy)} ${f(c.x)} ${f(c.y)}`} />);
  }
  L.keep(last, 13);
  others.forEach(p => L.keep(p, 5));
  let arrow: ReactNode = null;
  if (goal && goal !== last) {
    // where the person is going: a short arrow the right way, and an open ring there. The way between is not told, so none is drawn
    const dx = goal.x - last.x, dy = goal.y - last.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
    const at = (r: number, w = 0) => `${f(last.x + (ux * r - uy * w) * u)} ${f(last.y + (uy * r + ux * w) * u)}`;
    arrow = <><path className="route" d={`M${at(17)}L${at(38)}M${at(31, -6)}L${at(38)}L${at(31, 6)}`} style={{ stroke: ink(story) }} strokeWidth={f(2.4 * u)} /><circle className="goal" cx={f(goal.x)} cy={f(goal.y)} r={f(6 * u)} style={{ stroke: ink(story) }} strokeWidth={f(2.4 * u)} /></>;
    L.keep({ x: last.x + ux * 28 * u, y: last.y + uy * 28 * u }, 9);
    L.keep(goal, 7);
    if (!others.includes(goal)) L.put(goal, goal.name, { gap: 10, cls: guess(goal) });
  }
  L.put(last, last.name, { size: 17, gap: 16, cls: guess(last) });
  others.forEach(p => L.put(p, p.name, { gap: 8, cls: guess(p) }));
  const dot = (p: MapPlace, r: number, opacity: number) => (
    <g key={`${p.x} ${p.y}`} className="storydot" opacity={opacity}>
      <circle cx={f(p.x)} cy={f(p.y)} r={f(r * u)} fill={ink(story)} strokeWidth={f(1.5 * u)} />
      {r > 7 && <text x={f(p.x)} y={f(p.y + r * 0.5 * u)} fontSize={f(r * 1.45 * u)}>{story.letter}</text>}
    </g>
  );
  const keyOf = (p: MapPlace) => Object.keys(places).find(k => places[k] === p)!;
  return {
    shapes: <>{legs}{arrow}{others.map(p => dot(p, 4.5, 0.8))}{dot(last, 11, 1)}</>,
    hits: [...others, last].map(p => ({ x: p.x, y: p.y, hit: { place: keyOf(p) }, label: p.name })),
  };
}

/** The regions' names, in one or two lines at places chosen by hand; close up, the one region's name. */
export function RegionNames({ zoom, u, scale }: { zoom: number | null; u: number; scale: number }) {
  const list = zoom === null ? GREECE.regions : GREECE.regions.filter(r => r.id === zoom);
  return <>{list.map(r => {
    const lines = zoom === null ? r.short.split('\n') : [r.short.replace('\n', ' ')], size = (zoom !== null ? 19 : r.id === ATHOS ? 9.5 : 12) * Math.min(zoom === null ? 1.08 : 1.2, scale) * u;
    return lines.map((text, i) => <text key={text} className={`maplabel lreg${r.id === ATHOS ? ' guess' : ''}`} x={r.c[0]} y={f(r.c[1] + (i - (lines.length - 1) / 2) * size * 1.04 + size / 3)} fontSize={f(size)} strokeWidth={f(3 * u)}>{text}</text>);
  })}</>;
}

/** The towns: the 20 largest, or close up a region's eight largest and its capital. */
export function townsIn(zoom: number | null): Town[] {
  return zoom === null ? TOP_TOWNS : GREECE.towns.filter(c => c.region === zoom).filter((c, i) => i < 8 || c.capital);
}
export function towns(list: Town[], box: Box, u: number, L: Labeller, hideNames: boolean): ReactNode {
  const seen = list.filter(p => p.x >= box[0] && p.x <= box[0] + box[2] && p.y >= box[1] && p.y <= box[1] + box[3]), r = (p: Town) => (p.pop > 300_000 ? 5 : p.pop > 100_000 ? 4 : 3);
  seen.forEach(p => L.keep(p, r(p)));
  if (!hideNames) for (const p of seen) L.put(p, p.name, { size: box[2] < SIZE * 0.6 ? 16 : p.pop > 100_000 ? 14 : 12.5 });
  return seen.map(p => <circle key={p.name} className="town" cx={p.x} cy={p.y} r={f(r(p) * u)} strokeWidth={f(1.5 * u)} />);
}
