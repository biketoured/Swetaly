// The islands as drawings. Every portrait is measured, not made up: coast, neighbours and heights come from satellite data
// (tools/islands/README.md) and are drawn at the size that fills the frame, so islands can't be compared in size here; the
// card's black-and-white frame shows the kilometres. Same colour = same height on every island.
// portraits.json: id → km (the frame's width), c (coast), n (neighbouring land), b (heights over 25, 100, 250, 500, 1000 m),
// m (the coast again with few corners, for the small silhouettes). All paths are in a square of 200 units.
import { useId, type ReactNode } from 'react';
import raw from './portraits.json';

interface Portrait { km: number; c: string; n?: string; b: string[]; m: string }
const PORTRAITS = raw as unknown as Record<string, Portrait>;
/** the heights where the colours change, in metres */
export const HEIGHTS = [25, 100, 250, 500, 1000] as const;

/** Lines along the coast, as on old sea charts: three pairs of strokes [width, opacity], thinner outwards. */
const WAVES = [[26, 0.55], [17, 0.75], [9.5, 1]] as const;

function Island({ p, line, fine }: { p: Portrait; line: number; fine: number }) {
  const id = useId();
  return (
    <>
      <defs><path id={id} d={p.c} /><clipPath id={`${id}c`}><use href={`#${id}`} /></clipPath></defs>
      {WAVES.map(([w, o]) => <g key={w}><use href={`#${id}`} className="wl" strokeWidth={w} opacity={o} /><use href={`#${id}`} className="ws" strokeWidth={w - 2 * fine} /></g>)}
      <use href={`#${id}`} className="surf" />
      {p.n && <path d={p.n} className="near" />}
      <use href={`#${id}`} className="l0" />
      <g clipPath={`url(#${id}c)`}>
        {p.b.map((d, i) => d && <g key={i}><path d={d} transform="translate(.8 1.3)" className="edge" /><path d={d} className={`l${i + 1}`} /></g>)}
      </g>
      <use href={`#${id}`} className="coast" strokeWidth={line} />
    </>
  );
}

/** A portrait for lists: a thin double line round it. */
export function Plate({ id }: { id: string }) {
  const p = PORTRAITS[id];
  if (!p) return null;
  return (
    <svg className="pt" viewBox="-9 -9 218 218" aria-hidden="true">
      <rect className="frame on" x="-7.8" y="-7.8" width="215.6" height="215.6" strokeWidth="2.4" />
      <rect className="sea" width="200" height="200" />
      <Island p={p} line={1.8} fine={0.9} />
      <rect className="frame" width="200" height="200" strokeWidth="1.3" />
    </svg>
  );
}

/** A place ahead: only its coast, in pencil dots. */
export function Pencil({ id }: { id: string }) {
  const p = PORTRAITS[id];
  return p ? <svg className="pt" viewBox="-9 -9 218 218" aria-hidden="true"><path className="dots" d={p.c} /></svg> : null;
}

/** The kilometres one bar of the frame stands for: at most 15 bars a side. */
function barKm(km: number): number {
  return [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50].find(s => km / s <= 15) ?? 50;
}

/** The portrait on the card: the frame's black and white bars are real kilometres. */
export function Framed({ id }: { id: string }) {
  const p = PORTRAITS[id], w = 7;
  if (!p) return null;
  const s = barKm(p.km) / p.km * 200, r = (v: number) => Math.round(v * 10) / 10;
  let bars = '';
  for (let i = 0; i * s < 200; i += 2) {
    const a = r(i * s), b = r(Math.min(200, (i + 1) * s));
    bars += `M${a} ${-w}H${b}V0H${a}zM${a} 200H${b}V${200 + w}H${a}zM${-w} ${a}V${b}H0V${a}zM200 ${a}V${b}H${200 + w}V${a}z`;
  }
  return (
    <svg className="pt" viewBox={`${-w - 1} ${-w - 1} ${202 + 2 * w} ${202 + 2 * w}`} aria-hidden="true">
      <rect className="frame on" x={-w} y={-w} width={200 + 2 * w} height={200 + 2 * w} strokeWidth="1.3" />
      <path className="bars" d={bars} />
      <rect className="sea" width="200" height="200" />
      <Island p={p} line={1.25} fine={0.55} />
      <rect className="frame" width="200" height="200" strokeWidth=".9" />
    </svg>
  );
}

/** A silhouette for the rows of closed legs. */
export function Mini({ id, on }: { id: string; on: boolean }) {
  return <svg viewBox="0 0 200 200" aria-hidden="true"><path className={on ? 'on' : 'off'} d={PORTRAITS[id]?.m} /></svg>;
}

/** What the island's portrait shows on the main page's tile (its own file, so the tile loads it when the page is up). */
export default function Thumb({ id, reached }: { id: string; reached: boolean }): ReactNode {
  return reached ? <Plate id={id} /> : <Pencil id={id} />;
}
