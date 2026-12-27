// The map's ground, the same in every layer: sea with lines along the coasts, land abroad, blank Greece, soft shades for the
// mountains, lakes. A layer paints its own land between the blank land and the shades (`under`) and draws on top (`over`).
import { useMemo, type ReactNode } from 'react';
import { GREECE, ISLETS, MAINLAND, SHAPES, type Box } from './geometry';

const f = (n: number) => Math.round(n * 1000) / 1000;
/** coast lines: [width in pixels, opacity, line or sea] */
const WAVES = [[9.5, 0.55, 'wl'], [8.1, 1, 'ws'], [5.2, 0.9, 'wl'], [3.7, 1, 'ws']] as const;

/** `id` names the path with all Greek land in view, so that `over` can use it too. */
export function Base({ id, box, u, islets = false, rivers = false, under, over }: { id: string; box: Box; u: number; islets?: boolean; rivers?: boolean; under?: ReactNode; over?: ReactNode }) {
  const [x, y, w, h] = box;
  const land = useMemo(() => MAINLAND + [...SHAPES.values()].filter(s => !s.far && s.b[2] > x && s.b[0] < x + w && s.b[3] > y && s.b[1] < y + h).map(s => s.d).join(''), [x, y, w, h]);
  return (
    <>
      <defs><path id={id} d={land} /><clipPath id={`${id}c`}><use href={`#${id}`} /></clipPath></defs>
      <rect className="sea" x={x} y={y} width={w} height={h} />
      {WAVES.map(([wd, o, cls]) => <use key={wd} href={`#${id}`} className={cls} strokeWidth={f(wd * u)} opacity={o} />)}
      <path className="other" d={GREECE.other} />
      {islets && <path className="islet" d={ISLETS} />}
      <use href={`#${id}`} className="pencil" strokeWidth={f(1.7 * u)} />
      <use href={`#${id}`} className="blank" />
      {under}
      <g className="relief" clipPath={`url(#${id}c)`}>{GREECE.relief.map((d, i) => <path key={i} className={`rl${i}`} d={d} />)}</g>
      {GREECE.lakes.map((d, i) => <path key={i} className="lake" d={d} strokeWidth={f(0.6 * u)} />)}
      {rivers && GREECE.rivers.map((d, i) => <path key={i} className="river" d={d} strokeWidth={f(0.7 * u)} />)}
      {over}
    </>
  );
}
