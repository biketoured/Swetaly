// What is drawn on top of the map: the stories (seals, rings, one person's trail), the regions' names, the towns.
// Sizes are in screen pixels times `u` (km per pixel), so they stay the same size however close the view is.
import type { ReactNode } from 'react';
import type { Content, MapPlace, MapStory } from '../../content/types';
import { chapterCount, groupBy, type Area, type Journey, type Visit } from '../../engine/storymap';
import { apart, ITALY, REGIONS, TOP_TOWNS, W, type Box, type Labeller, type Pt, type Town } from './geometry';
import emblemJson from './emblems.json';

const EMBLEMS = emblemJson as Record<string, string>;
/** at most this many legs of a journey are drawn (Edvard, 2026-12-25: no spaghetti) */
export const LEGS = 4;
const f = (n: number) => Math.round(n * 100) / 100;
export const ink = (s: MapStory) => `var(--st-${s.id}, var(--main))`;
const short = (p: MapPlace) => p.name.replace(', Roma', '');
const guess = (p: MapPlace) => (p.approx ? 'guess' : '');

/** Lazio's emblem is Hotel Amor's marble floor until another story goes there. */
export function emblemOf(region: number, visits: Visit[]): string {
  const here = visits.filter(v => v.area === region);
  return region === 12 && here.length && here.every(v => v.story.id === 'hotel') ? 'hotel' : REGIONS.get(region)!.emblem;
}
export function Emblem({ id }: { id: string }) {
  return <svg className="mapemblem" viewBox="0 0 120 40" fill="currentColor" aria-hidden="true" dangerouslySetInnerHTML={{ __html: EMBLEMS[id] ?? '' }} />;
}
/** The middle of an emblem, for the round seals. In <defs> once, so moving the map never copies the drawings. */
export function SealDefs({ ids }: { ids: string[] }) {
  return <defs>{ids.map(id => <symbol key={id} id={`em-${id}`} viewBox="40 0 40 40" dangerouslySetInnerHTML={{ __html: EMBLEMS[id] ?? '' }} />)}</defs>;
}

/** What a tap on a mark opens. */
export type Hit = { area: Area } | { place: string };
export interface Marks { shapes: ReactNode; hits: (Pt & { hit: Hit; label: string })[] }

/** All stories, the whole of Italy: one seal per painted region. */
export function seals(visits: Visit[], u: number, L: Labeller, sweden: string): Marks {
  const S = ITALY.sweden;
  const at = apart(groupBy(visits, v => v.area).map(([area]) => ({ area, x: area === 'se' ? S.x + S.w / 2 : REGIONS.get(area)!.c[0], y: area === 'se' ? S.y + S.h / 2 : REGIONS.get(area)!.c[1] })), 31 * u);
  at.forEach(p => L.keep(p, 15));
  if (at.some(p => p.area === 'se')) L.put({ x: S.x + 8 * u, y: S.y + S.h - 10 * u }, sweden, { cls: 'sea', size: 13, sides: 'r', gap: 0 });
  return {
    shapes: at.map(p => (
      <g key={p.area} className="seal">
        <circle cx={f(p.x)} cy={f(p.y)} r={f(14.5 * u)} strokeWidth={f(1.2 * u)} />
        {p.area === 'se' ? <text x={f(p.x)} y={f(p.y + 6 * u)} fontSize={f(19 * u)}>❦</text>
          : <use href={`#em-${emblemOf(p.area, visits)}`} x={f(p.x - 11 * u)} y={f(p.y - 11 * u)} width={f(22 * u)} height={f(22 * u)} />}
      </g>
    )),
    hits: at.map(p => ({ x: p.x, y: p.y, hit: { area: p.area }, label: p.area === 'se' ? sweden : REGIONS.get(p.area)!.name })),
  };
}

/** All stories, close up: one ring per place, in the colours of its stories, with its number of chapters. */
export function rings(content: Content, visits: Visit[], area: Area, u: number, L: Labeller, label: (place: string, n: number) => string): Marks {
  const r = 12 * u, round = 2 * Math.PI * r;
  const at = apart(groupBy(visits.filter(v => v.area === area), v => v.key).map(([key, v]) => ({ key, v, place: v[0]!.place, n: chapterCount(content, v), x: v[0]!.place.x, y: v[0]!.place.y })), 29 * u);
  at.forEach(p => L.keep(p, 15));
  at.forEach(p => L.put(p, short(p.place), { size: 16, gap: 18, cls: guess(p.place) }));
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
export function trail(story: MapStory, { way, goal }: Journey, places: Record<string, MapPlace>, u: number, L: Labeller, towards: (place: string) => string): Marks {
  const last = way.at(-1)!, n = way.length, others = [...new Set([...way].reverse())].filter(p => p !== last), legs: ReactNode[] = [];
  if (!story.loose) for (let i = Math.max(0, n - 1 - LEGS); i < n - 1; i++) {
    // a soft curve through the stops, bent a little so that there and back don't lie on top of each other
    const b = way[i]!, c = way[i + 1]!, a = way[i - 1] ?? b, d = way[i + 2] ?? c, t = (i % 2 ? -1 : 1) * .07, sx = (c.y - b.y) * t, sy = (c.x - b.x) * t;
    legs.push(<path key={i} className="route" stroke={ink(story)} strokeWidth={f(2.8 * u)} strokeDasharray={`${f(.1 * u)} ${f(6 * u)}`} opacity={f(.95 - (n - 2 - i) * .2)}
      d={`M${f(b.x)} ${f(b.y)}C${f(b.x + (c.x - a.x) / 6 - sx)} ${f(b.y + (c.y - a.y) / 6 + sy)} ${f(c.x - (d.x - b.x) / 6 - sx)} ${f(c.y - (d.y - b.y) / 6 + sy)} ${f(c.x)} ${f(c.y)}`} />);
  }
  L.keep(last, 13);
  others.forEach(p => L.keep(p, story.loose ? 9 : 5));
  let arrow: ReactNode = null;
  if (goal) {
    let dx = goal.x - last.x, dy = goal.y - last.y;
    if (last.abroad && !goal.abroad) { dx = -.35; dy = 1; }   // from the Sweden box Italy is south, whatever the box's corner says
    const len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, at = (r: number, w = 0) => `${f(last.x + (ux * r - uy * w) * u)} ${f(last.y + (uy * r + ux * w) * u)}`;
    arrow = <path className="route" d={`M${at(17)}L${at(38)}M${at(31, -6)}L${at(38)}L${at(31, 6)}`} stroke={ink(story)} strokeWidth={f(2.4 * u)} />;
    L.keep({ x: last.x + ux * 28 * u, y: last.y + uy * 28 * u }, 9);
    L.put({ x: last.x + ux * 42 * u, y: last.y + uy * 42 * u }, towards(short(goal)), { gap: 6, cls: 'guess' });
  }
  L.put(last, short(last), { size: 17, gap: 16, cls: guess(last) });
  others.forEach(p => L.put(p, short(p), { gap: story.loose ? 13 : 8, cls: guess(p) }));
  const dot = (p: MapPlace, r: number, opacity: number) => (
    <g key={`${p.x} ${p.y}`} className="storydot" opacity={opacity}>
      <circle cx={f(p.x)} cy={f(p.y)} r={f(r * u)} fill={ink(story)} strokeWidth={f(1.5 * u)} />
      {r > 7 && <text x={f(p.x)} y={f(p.y + r * .5 * u)} fontSize={f(r * 1.45 * u)}>{story.letter}</text>}
    </g>
  );
  const keyOf = (p: MapPlace) => Object.keys(places).find(k => places[k] === p)!;
  return {
    shapes: <>
      {legs}{arrow}
      {others.map(p => dot(p, story.loose ? 9 : 4.5, story.loose ? 1 : .8))}
      {!story.loose && <circle className="pulse" cx={f(last.x)} cy={f(last.y)} r={f(11 * u)} fill={ink(story)} />}
      {dot(last, story.loose ? 9 : 11, 1)}
    </>,
    hits: [...others, last].map(p => ({ x: p.x, y: p.y, hit: { place: keyOf(p) }, label: p.name })),
  };
}

/** The regions' names: the large ones always, the small ones where there is room. */
export function names(zoom: Area | null, L: Labeller): void {
  if (typeof zoom === 'number') { const r = REGIONS.get(zoom)!; L.put({ x: r.c[0], y: r.c[1] }, r.name, { size: 20, sides: 'c', force: true }); return; }
  const wide = (n: string) => n.replace('Trentino-Alto Adige', 'Trentino-A. A.').replace('Friuli-Venezia Giulia', 'Friuli-V. G.');
  for (const r of [...ITALY.regions].sort((a, b) => b.km2 - a.km2)) L.put({ x: r.c[0], y: r.c[1] }, wide(r.name), { size: 12, gap: 6, sides: r.km2 < 9500 ? 'cbtlr' : 'c', force: r.km2 >= 9500, slide: true });
}

/** The towns: the 20 largest, or close up a region's eight largest and its capital. */
export function townsIn(zoom: Area | null): Town[] {
  return typeof zoom === 'number' ? ITALY.towns.filter(c => c.region === zoom).filter((c, i) => i < 8 || c.capital) : TOP_TOWNS;
}
export function towns(list: Town[], box: Box, u: number, L: Labeller, hideNames: boolean): ReactNode {
  const seen = list.filter(p => p.x >= box[0] && p.x <= box[0] + box[2] && p.y >= box[1] && p.y <= box[1] + box[3]), r = (p: Town) => (p.pop > 500_000 ? 5 : p.pop > 150_000 ? 4 : 3);
  seen.forEach(p => L.keep(p, r(p)));
  if (!hideNames) for (const p of seen) L.put(p, p.name, { size: box[2] < W * .6 ? 16 : p.pop > 500_000 ? 15 : 13 });
  return seen.map(p => <circle key={p.name} className="town" cx={p.x} cy={p.y} r={f(r(p) * u)} strokeWidth={f(1.5 * u)} />);
}
