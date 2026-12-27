// The islands on the map: those the ship has reached in colour, the rest blank; the last four legs of the voyage, fading
// backwards, and the next one as dots (no more: a hundred legs would be a tangle); the ship; the names there is room for.
// Used by the map's first layer and by the chart on the ship's page. Nothing moves.
import { useId, useMemo } from 'react';
import { along, away, GREECE, landIn, points, roomOn, SEAS, SHAPES, SIZE, textWidth, wayPath, type Box, type Pt, type Shape } from './geometry';
import { Base } from './Base';

/** legs drawn behind the ship */
export const LEGS = 4;
const f = (n: number) => Math.round(n * 100) / 100;
type Edges = readonly [number, number, number, number];
const cross = (a: Edges, b: Edges) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
const share = (a: Edges, b: Edges) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1])) / ((a[2] - a[0]) * (a[3] - a[1]));

/** Piraeus, where the voyage begins, as if it were a very small island */
const PORT: Shape = { id: '', d: '', rings: [], b: [GREECE.start[0] - 0.5, GREECE.start[1] - 0.5, GREECE.start[0] + 0.5, GREECE.start[1] + 0.5], m: { x: GREECE.start[0], y: GREECE.start[1] }, far: false };

/** Where Ro and Kastellorizo are drawn: a box in the view's bottom right corner. `k` = map km → km in the box. */
export function insetIn(box: Box, u: number, large: boolean) {
  const w = (large ? 112 : 44) * u, h = w * 0.72, m = (large ? 8 : 5) * u, b = GREECE.far.b;
  const x = box[0] + box[2] - w - m, y = box[1] + box[3] - h - m, k = (w * (large ? 0.72 : 0.8)) / (b[2] - b[0]);
  const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, ox = x + w / 2 - cx * k, oy = y + h * (large ? 0.56 : 0.55) - cy * k;
  return { x, y, w, h, k, ox, oy, holds: (p: Pt) => p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h, back: (p: Pt): Pt => ({ x: (p.x - ox) / k, y: (p.y - oy) / k }), to: (p: Pt): Pt => ({ x: p.x * k + ox, y: p.y * k + oy }) };
}

export function Ship({ x, y, size }: { x: number; y: number; size: number }) {
  const hull = 'M2.6 16.4C8 19.6 17 19.6 25.6 14.9C25 19.8 22.4 23.4 19.4 23.8H9C5.6 23.4 3 20.4 2.6 16.4Z', main = 'M12.4 3.4C12.9 8 12.8 12.4 12.2 16C9 15.9 6 15.3 3.6 14.3C7.6 11.4 10.6 7.8 12.4 3.4Z', jib = 'M14.6 4.6C17 8.4 20.6 11.4 25 12.8C21.6 14.8 18 15.8 14.3 16C14.8 12.2 14.9 8.4 14.6 4.6Z';
  return (
    <g className="ship" strokeLinejoin="round" transform={`translate(${f(x - size / 2)} ${f(y - size / 2)}) scale(${f(size / 28 * 100) / 100 || 0.01})`}>
      <path className="h" d={hull + main + jib} /><path className="main o" d={main} /><path className="jib2 o" d={jib} /><path className="hull o" d={hull} />
    </g>
  );
}

export interface VoyageProps {
  box: Box; u: number;
  /** the text size setting */
  scale: number;
  /** islands reached, in order */
  reached: string[]; next: string | null; sailing: boolean;
  /** island id → its name on the map */
  names: Map<string, string>;
  /** seas: the sea areas' names and the ship's place; near: the ship's surroundings; all: every name there is room for; none: the exercise */
  show: 'seas' | 'near' | 'all' | 'none';
  /** the sea areas' names, for `seas` */
  seas?: Map<string, string>;
  port: string;
  inset?: 'small' | 'large' | null;
  /** islands with a mark round them: the picked one, or the right answer */
  pick?: string | null;
}

export function VoyageLayer({ box, u, scale, reached, next, sailing, names, show, seas, port, inset = null, pick = null }: VoyageProps) {
  const uid = useId(), [vx, vy, vw, vh] = box, got = useMemo(() => new Set(reached), [reached]);
  const wide = show === 'seas', seaSize = 12 * Math.min(1.15, scale), view = useMemo((): Edges => [vx, vy, vx + vw, vy + vh], [vx, vy, vw, vh]);
  const seen = useMemo(() => [...SHAPES.values()].filter(s => !s.far && cross(s.b, view)), [view]);
  const small = (s: Shape) => Math.max(s.b[2] - s.b[0], s.b[3] - s.b[1]) / u < 7;
  const here = SHAPES.get(reached.at(-1) ?? '') ?? PORT, goal = next ? SHAPES.get(next) ?? null : null;
  const box2 = inset ? insetIn(box, u, inset === 'large') : null;

  const d = useMemo(() => {
    const quiet = show === 'none';
    const back = quiet ? [] : reached.slice(-LEGS).map(id => points(GREECE.legs[id] ?? [])).filter(l => l.length > 1);
    const ahead = quiet || !next ? [] : points(GREECE.legs[next] ?? []);
    const dots = [...back, ahead].flatMap(l => along(l, 2 * u)), came = back.at(-1)?.at(-1) ?? PORT.m;
    const taken: Edges[] = box2 ? [[box2.x - 2 * u, box2.y - 2 * u, box2.x + box2.w, box2.y + box2.h]] : [];
    if (wide && seas) for (const [id, text] of seas) { const l = SEAS.get(id)?.l, h = seaSize * u, w = textWidth(text) * h * 1.04; if (l) taken.push([l[0] - w / 2, l[1] - h * 0.8, l[0] + w / 2, l[1] + h * 0.25]); }

    // ---- the ship: half-way on the next leg, or beside its island where it covers no land, no leg and no name (left side first)
    let ship: Pt | null = null;
    const size = (wide ? 26 : 34) * Math.min(1.15, Math.max(1, scale)) * u;
    if (!quiet && !here.far && !(sailing && ahead.length < 2)) {
      if (sailing) { const way = along(ahead, 1); ship = way[Math.floor(way.length / 2)]; ship = { x: ship.x, y: ship.y - size * 0.2 }; }
      else {
        const hs = size / 2; let least = Infinity;
        for (const gap of [2, 7, 13, 20]) for (let k = 0; k < 24; k++) {
          const a = Math.PI + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 12, c = Math.cos(a), s = Math.sin(a), hw = (here.b[2] - here.b[0]) / 2, hh = (here.b[3] - here.b[1]) / 2;
          const r = Math.min((hw + hs + gap * u) / Math.max(1e-6, Math.abs(c)), (hh + hs * 0.8 + gap * u) / Math.max(1e-6, Math.abs(s))), x = here.m.x + c * r, y = here.m.y + s * r, b: Edges = [x - hs, y - hs * 0.82, x + hs, y + hs * 0.82];
          const cost = landIn([...b]) * 10 + seen.reduce((n, o) => n + share(b, o.b), 0) * 8 + dots.filter(p => p.x > b[0] - u && p.x < b[2] + u && p.y > b[1] - u && p.y < b[3] + u).length * 0.1 + 0.15 * Math.hypot(x - came.x, y - came.y) / u   // close to where it came in
            + (taken.some(o => cross(o, b)) ? 20 : 0) + gap * 0.03 + k * 0.02 + (b[0] < view[0] + 3 * u || b[1] < view[1] + 3 * u || b[2] > view[2] - 3 * u || b[3] > view[3] - 3 * u ? 60 : 0);
          if (cost < least) { least = cost; ship = { x, y }; }
        }
      }
    }
    if (ship) { const h = size / 2; taken.push([ship.x - h, ship.y - h * 0.82, ship.x + h, ship.y + h * 0.82]); }

    // ---- names: the ship's island, the next one, then the latest first. A name keeps off names, ship and legs, and off other
    // islands in colour (it would read as theirs); it may lie on blank land if it must
    const labels: { x: number; y: number; size: number; text: string; cls: string }[] = [];
    /** does a name cover another island, or stand so close that it seems to be that island's? */
    const touches = (b: Edges, o: Shape) => {
      const q = (got.has(o.id) || o.id === next ? 4 : 1.5) * u;
      if (!cross([b[0] - q, b[1] - q, b[2] + q, b[3] + q], o.b)) return false;
      if (o.m.x > b[0] && o.m.x < b[2] && o.m.y > b[1] && o.m.y < b[3]) return true;
      for (let i = 0; i <= 8; i++) for (let k = 0; k <= 2; k++) if (away(o, { x: b[0] + (b[2] - b[0]) * i / 8, y: b[1] + (b[3] - b[1]) * k / 2 }) < q) return true;
      return false;
    };
    /** how far a name stands from its own coast, in pixels: a slanting island's corner can be far from it */
    const off = (b: Edges, s: Shape) => (s.rings.length ? Math.min(...[0, 0.25, 0.5, 0.75, 1].flatMap(i => [0, 0.5, 1].map(k => away(s, { x: b[0] + (b[2] - b[0]) * i, y: b[1] + (b[3] - b[1]) * k })))) / u : 0);
    const put = (s: Shape, text: string, px: number, cls: string, must: boolean) => {
      const h = px * scale * u, w = textWidth(text) * h, r = s.id === pick && Math.max(s.b[2] - s.b[0], s.b[3] - s.b[1]) / u < 24 ? 12 * u : small(s) ? (wide ? 3.4 : 5) * u : 0, hw = (s.b[2] - s.b[0]) / 2 + r, hh = (s.b[3] - s.b[1]) / 2 + r;
      let best: { cost: number; x: number; y: number; b: Edges } | null = null;
      // a large island carries its own name
      const on = s.rings.length ? roomOn(s, w, h) : null, at: Edges | null = on && [on.x - w / 2, on.y - h / 2, on.x + w / 2, on.y + h / 2];
      if (on && at && at[0] > view[0] && at[2] < view[2] && at[1] > view[1] && at[3] < view[3] && !taken.some(o => cross(o, at))) best = { cost: 0, ...on, b: at };
      else for (const gap of [4, 10]) for (let q = 0; q < 24; q++) {
        const a = q * Math.PI / 12, co = Math.cos(a), si = Math.sin(a), t = Math.min((hw + w / 2 + gap * u) / Math.max(1e-6, Math.abs(co)), (hh + h / 2 + gap * u * 0.7) / Math.max(1e-6, Math.abs(si))), x = s.m.x + co * t, y = s.m.y + si * t, b: Edges = [x - w / 2 - u, y - h / 2, x + w / 2 + u, y + h / 2];
        const out = b[0] < view[0] + 3 * u || b[2] > view[2] - 3 * u || b[1] < view[1] + 3 * u || b[3] > view[3] - 3 * u;
        const cost = (out ? 50 : 0) + (taken.some(o => cross(o, b)) ? 50 : 0) + dots.filter(p => p.x > b[0] && p.x < b[2] && p.y > b[1] && p.y < b[3]).length * 0.25
          + Math.max(0, off(b, s) - 14) * 0.5 + landIn([...b]) * 3 + seen.filter(o => o !== s && touches(b, o)).length * 8
          + (gap - 4) * 0.12 + Math.abs(si) * 0.5 + (co < 0 ? 0.25 : 0);
        if (!best || cost < best.cost) best = { cost, x, y, b };
      }
      if (!best || (best.cost > 5.5 && !must) || best.cost > 90) return;
      taken.push(best.b);
      labels.push({ x: best.x, y: best.y + h * 0.31, size: h, text, cls });
    };
    if (!quiet) {
      if (!reached.length) put(PORT, port, wide ? 14 : 16, 'bold', true);
      else if (!here.far) put(here, names.get(here.id) ?? '', wide ? 14 : 17, 'bold', true);
      if (goal && !goal.far && !wide) put(goal, names.get(goal.id) ?? '', 14, 'ahead', false);
      if (!wide) {
        const mid = (s: Shape) => s.m.x > view[0] && s.m.x < view[2] && s.m.y > view[1] && s.m.y < view[3];
        if (pick && pick !== here.id && pick !== next && SHAPES.get(pick) && !SHAPES.get(pick)!.far) put(SHAPES.get(pick)!, names.get(pick) ?? '', 15, 'bold', true);
        const before = [...reached].reverse().slice(1).map(id => SHAPES.get(id)).filter((s): s is Shape => !!s && !s.far && s.id !== pick && mid(s));
        for (const s of show === 'near' ? before.slice(0, LEGS - 1) : before) put(s, names.get(s.id) ?? '', 14, '', false);
        if (reached.length && reached.length <= LEGS && cross(PORT.b, view)) put(PORT, port, 14, '', false);
        if (show === 'all') for (const s of seen.filter(o => !got.has(o.id) && o.id !== next && o.id !== pick && mid(o)).sort((a, b) => (b.b[2] - b.b[0]) * (b.b[3] - b.b[1]) - (a.b[2] - a.b[0]) * (a.b[3] - a.b[1]))) put(s, names.get(s.id) ?? '', 13, 'ahead', false);
      }
    }
    return { back, ahead, ship, size, labels };
    // `small`, `box2` and `here` follow from the same inputs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, u, scale, reached, next, sailing, names, show, seas, port, inset, pick, seen, got]);

  const mark = (s: Shape, k = 1) => {
    const size = Math.max(s.b[2] - s.b[0], s.b[3] - s.b[1]) / u * k, w = (n: number) => f(n * u / k);
    return size < 24 ? <><circle className="pick halo" cx={s.m.x} cy={s.m.y} r={w(15)} strokeWidth={w(5)} /><circle className="pick" cx={s.m.x} cy={s.m.y} r={w(15)} strokeWidth={w(2.4)} /></>
      : <><path className="pick halo" d={s.d} strokeWidth={w(6)} /><path className="pick" d={s.d} strokeWidth={w(2.8)} /></>;
  };
  const picked = pick ? SHAPES.get(pick) : undefined, end = d.ahead.at(-1);
  return (
    <>
      <Base id={uid} box={box} u={u} islets
        under={<path className="got" d={seen.filter(s => got.has(s.id)).map(s => s.d).join('')} />}
        over={<path className="coast" d={seen.filter(s => got.has(s.id)).map(s => s.d).join('')} strokeWidth={f((wide ? 0.8 : 1.3) * u)} />} />
      {d.back.map((l, i) => (
        <g key={i} opacity={[0.4, 0.6, 0.8, 1].slice(-d.back.length)[i]}>
          <path className="route halo" d={wayPath(l)} strokeWidth={f((wide ? 3.4 : 4) * u)} /><path className="route" d={wayPath(l)} strokeWidth={f((wide ? 1.2 : 1.8) * u)} />
        </g>
      ))}
      {d.ahead.length > 1 && <path className="route" d={wayPath(d.ahead)} strokeWidth={f((wide ? 1.6 : 2.4) * u)} strokeDasharray={`.01 ${f((wide ? 3.6 : 6) * u)}`} />}
      {seen.filter(s => got.has(s.id) && small(s)).map(s => <circle key={s.id} className="got" stroke="var(--m-coast)" cx={f(s.m.x)} cy={f(s.m.y)} r={f((wide ? 2.1 : 3.4) * u)} strokeWidth={f((wide ? 0.9 : 1.3) * u)} />)}
      {show === 'none' && seen.filter(s => !got.has(s.id) && small(s)).map(s => <circle key={s.id} className="blank" stroke="var(--m-pencil)" cx={f(s.m.x)} cy={f(s.m.y)} r={f(3 * u)} strokeWidth={f(1.2 * u)} />)}
      {end && goal && !goal.far && <circle className="goal" cx={f(small(goal) ? goal.m.x : end.x)} cy={f(small(goal) ? goal.m.y : end.y)} r={f((wide ? 2.6 : 4.6) * u)} strokeWidth={f((wide ? 1.3 : 1.8) * u)} />}
      {!reached.length && <circle className="port" cx={PORT.m.x} cy={PORT.m.y} r={f((wide ? 2.6 : 4) * u)} strokeWidth={f(1.2 * u)} />}
      {wide && seas && [...seas].map(([id, text]) => { const s = SEAS.get(id); return s && <text key={id} className="maplabel lsea mid" x={s.l[0]} y={s.l[1]} fontSize={f(seaSize * u)} strokeWidth={f(2.4 * u)}>{text}</text>; })}
      {picked && !picked.far && mark(picked)}
      {box2 && inset && (
        <g className="inset">
          <defs><clipPath id={`${uid}f`}><rect x={f(box2.x)} y={f(box2.y)} width={f(box2.w)} height={f(box2.h)} /></clipPath></defs>
          <rect className="box" x={f(box2.x - 2.5 * u)} y={f(box2.y - 2.5 * u)} width={f(box2.w + 5 * u)} height={f(box2.h + 5 * u)} strokeWidth={f(u)} />
          <rect className="sea" x={f(box2.x)} y={f(box2.y)} width={f(box2.w)} height={f(box2.h)} />
          <g clipPath={`url(#${uid}f)`}>
            <g transform={`translate(${f(box2.ox)} ${f(box2.oy)}) scale(${f(box2.k)})`}>
              {GREECE.far.ids.map(id => <path key={id} className="wl" d={SHAPES.get(id)!.d} strokeWidth={6 * u / box2.k} opacity=".6" />)}
              <path className="other" d={GREECE.far.land} />
              {GREECE.far.ids.map(id => <path key={id} className={got.has(id) ? 'on' : 'off'} d={SHAPES.get(id)!.d} strokeWidth={1.1 * u / box2.k} />)}
              {picked?.far && mark(picked, box2.k)}
            </g>
            {inset === 'large' && show !== 'none' && GREECE.far.ids.map(id => { const p = box2.to(SHAPES.get(id)!.m), s = 11.5 * Math.min(1.1, scale) * u; return <text key={id} className={`maplabel mid${got.has(id) ? '' : ' ahead'}`} x={f(Math.min(p.x, box2.x + box2.w - textWidth(names.get(id) ?? '') * s / 2 - 3 * u))} y={f(box2.y + box2.h - 5 * u)} fontSize={f(s)} strokeWidth={f(3 * u)}>{names.get(id)}</text>; })}
            {here.far && show !== 'none' && (() => { const p = box2.to(here.m); return <Ship x={p.x - (inset === 'large' ? 16 : 3) * u} y={p.y + (inset === 'large' ? 2 : 0) * u} size={(inset === 'large' ? 26 : 18) * u} />; })()}
          </g>
          <rect className="line" x={f(box2.x)} y={f(box2.y)} width={f(box2.w)} height={f(box2.h)} strokeWidth={f(0.7 * u)} />
        </g>
      )}
      {d.labels.map(l => <text key={l.text + l.cls} className={`maplabel mid ${l.cls}`} x={f(l.x)} y={f(l.y)} fontSize={f(l.size)} strokeWidth={f(3 * u)}>{l.text}</text>)}
      {d.ship && <Ship x={d.ship.x} y={d.ship.y} size={d.size} />}
    </>
  );
}

/** The view for the chart on the ship's page: the last leg and the next, with room around. */
export function chartBox(reached: string[], next: string | null, aspect: number): Box {
  if (reached.length && !next) return [0, SIZE * (1 - aspect) / 2, SIZE, SIZE * aspect];
  const here = SHAPES.get(reached.at(-1) ?? '') ?? PORT, ends = (s: Shape): Pt[] => (s.far ? [] : [{ x: s.b[0], y: s.b[1] }, { x: s.b[2], y: s.b[3] }]);
  return fitChart([...ends(here), ...points(GREECE.legs[reached.at(-1) ?? ''] ?? []), ...(next ? [...points(GREECE.legs[next] ?? []), ...ends(SHAPES.get(next)!)] : [])], aspect);
}
function fitChart(ps: Pt[], aspect: number): Box {
  if (!ps.length) return [0, 0, SIZE, SIZE * aspect];
  const xs = ps.map(p => p.x), ys = ps.map(p => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const w = Math.min(SIZE, Math.max(60, (x1 - x0) * 1.3, (y1 - y0) * 1.35 / aspect)), h = w * aspect, hold = (v: number, s: number) => Math.max(0, Math.min(SIZE - s, v));
  return [hold((x0 + x1 - w) / 2, w), hold((y0 + y1 - h) / 2, h), w, h];
}
