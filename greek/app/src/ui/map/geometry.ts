// The map's data (greece.json, made by tools/islands/) and its geometry: views, distances, and names that keep off each other.
// Map units: 1 = 1 km, 0–800 from the north-west corner. A view is [x, y, width, height]; `u` is always km per screen pixel, so
// sizes given in pixels times u stay the same on screen in every view.
import raw from './greece.json';

export type Box = [number, number, number, number];
export interface Pt { x: number; y: number }
export interface Region {
  id: number; name: string;
  /** the name for the map, with a line break where it needs one */
  short: string; tint: number;
  /** where its name and seal stand; its extent [x0, y0, x1, y1] (without the far islands) */
  c: [number, number]; b: [number, number, number, number];
  km2?: number; pop?: number;
  /** its islands among the hundred; d = the rest of its land */
  islands: string[]; d: string;
}
export interface Town { name: string; pop: number; x: number; y: number; region: number; capital?: boolean }
export interface Sea { id: string; b: [number, number, number, number]; l: [number, number] }
interface Greece {
  size: number; other: string; regions: Region[]; relief: string[]; lakes: string[]; rivers: string[];
  /** the hundred islands' coasts: rings of x, y, x, y … */
  islands: Record<string, number[][]>;
  /** the ship's way to each island from the one before */
  legs: Record<string, number[]>;
  start: [number, number]; seas: Sea[];
  /** 4 km cells: a capital = land, a small letter = sea; the letter is the nearest region (A = 1); t = land abroad, . = its sea */
  grid: string[]; towns: Town[];
  /** Ro and Kastellorizo lie east of the map and are drawn in an inset, with the coast of Turkey beside them */
  far: { ids: string[]; b: [number, number, number, number]; land: string };
}
export const GREECE = raw as unknown as Greece;
export const SIZE = GREECE.size;
export const ALL: Box = [0, 0, SIZE, SIZE];
export const REGIONS = new Map(GREECE.regions.map(r => [r.id, r]));
/** Mount Athos governs itself and is not one of the 13 regions */
export const ATHOS = 14;
/** the towns are sorted by size: the 20 largest are the ones to learn */
export const TOP_TOWNS = GREECE.towns.slice(0, 20);
export const SEAS = new Map(GREECE.seas.map(s => [s.id, s]));

const f = (n: number) => Math.round(n * 100) / 100;

// ---- shapes
export interface Shape { id: string; d: string; rings: number[][]; /** x0, y0, x1, y1 */ b: [number, number, number, number]; m: Pt; far: boolean }
/** a closed soft line through the middles of the coast's steps */
function soft(r: number[]): string {
  const n = r.length / 2, mid = (i: number) => `${f((r[2 * i] + r[2 * ((i + 1) % n)]) / 2)} ${f((r[2 * i + 1] + r[2 * ((i + 1) % n) + 1]) / 2)}`;
  let s = `M${mid(n - 1)}`;
  for (let i = 0; i < n; i++) s += `Q${f(r[2 * i])} ${f(r[2 * i + 1])} ${mid(i)}`;
  return `${s}z`;
}
export const SHAPES = new Map(Object.entries(GREECE.islands).map(([id, rings]): [string, Shape] => {
  const all = rings.flat(), xs = all.filter((_, i) => i % 2 === 0), ys = all.filter((_, i) => i % 2);
  const b: Shape['b'] = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  return [id, { id, d: rings.map(soft).join(''), rings, b, m: { x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2 }, far: GREECE.far.ids.includes(id) }];
}));
/** The mainland (and other large land) as one path, and the islets that are not among the hundred. */
export const [MAINLAND, ISLETS] = (() => {
  const big: string[] = [], small: string[] = [];
  for (const r of GREECE.regions) for (const part of r.d.match(/M[^z]*z/g) ?? []) {
    const n = (part.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    let x = n[0], y = n[1], a = 0;
    for (let i = 2; i + 1 < n.length; i += 2) { const X = x + n[i], Y = y + n[i + 1]; a += x * Y - X * y; x = X; y = Y; }
    (Math.abs((a + x * n[1] - n[0] * y) / 2) >= 60 ? big : small).push(part);
  }
  return [big.join(''), small.join('')];
})();
/** a region's whole land: mainland, islets and its islands among the hundred */
export const LAND = new Map(GREECE.regions.map(r => [r.id, r.d + r.islands.map(i => SHAPES.get(i)!).filter(s => !s.far).map(s => s.d).join('')]));

function inside(ring: number[], x: number, y: number): boolean {
  let c = false;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    if ((ring[i + 1] > y) !== (ring[j + 1] > y) && x < (ring[j] - ring[i]) * (y - ring[i + 1]) / (ring[j + 1] - ring[i + 1]) + ring[i]) c = !c;
  }
  return c;
}
/** km from a point to an island's shore (0 = on it) */
export function away(s: Shape, p: Pt): number {
  let least = Infinity;
  for (const r of s.rings) {
    if (inside(r, p.x, p.y)) return 0;
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      const dx = r[i] - r[j], dy = r[i + 1] - r[j + 1], t = Math.max(0, Math.min(1, ((p.x - r[j]) * dx + (p.y - r[j + 1]) * dy) / (dx * dx + dy * dy || 1)));
      least = Math.min(least, Math.hypot(r[j] + t * dx - p.x, r[j + 1] + t * dy - p.y));
    }
  }
  return least;
}
/** where a text of this size stands wholly on the island, nearest to its middle; null if it has no room */
export function roomOn(s: Shape, w: number, h: number): Pt | null {
  if (s.b[2] - s.b[0] < w * 1.15 || s.b[3] - s.b[1] < h * 1.6) return null;
  let best: Pt | null = null, least = Infinity;
  for (let i = 1; i < 24; i++) for (let k = 1; k < 16; k++) {
    const x = s.b[0] + (s.b[2] - s.b[0]) * i / 24, y = s.b[1] + (s.b[3] - s.b[1]) * k / 16, d = Math.hypot(x - s.m.x, (y - s.m.y) * 1.5);
    if (d < least && [-0.5, -0.25, 0, 0.25, 0.5].every(a => [-0.62, 0.62].every(b => s.rings.some(r => inside(r, x + a * w, y + b * h))))) { least = d; best = { x, y }; }
  }
  return best;
}
/** the island nearest to a point, among these, at most `max` km away */
export function nearest(ids: string[], p: Pt, max = Infinity): string | null {
  let best: string | null = null, least = max;
  for (const id of ids) { const d = away(SHAPES.get(id)!, p); if (d <= least && (d < least || best === null)) { least = d; best = id; } }
  return best;
}
/** the region of a point: its own land, or the nearest region's sea; null abroad */
export function regionAt(p: Pt): number | null {
  const c = GREECE.grid[Math.floor(p.y / 4)]?.[Math.floor(p.x / 4)];
  const n = c && /[a-n]/i.test(c) ? c.toLowerCase().charCodeAt(0) - 96 : 0;
  return REGIONS.has(n) ? n : null;
}
const isLand = (x: number, y: number) => /[A-Zt]/.test(GREECE.grid[Math.floor(y / 4)]?.[Math.floor(x / 4)] ?? '');
/** how much of a rectangle [x0, y0, x1, y1] is land, 0–1 */
export function landIn([x0, y0, x1, y1]: number[]): number {
  let n = 0, all = 0;
  const step = Math.max(1, (x1 - x0) / 8);
  for (let y = y0; y <= y1; y += step) for (let x = x0; x <= x1; x += step) { all++; if (isLand(x, y)) n++; }
  return n / all;
}

// ---- views
const hold = (v: number, size: number) => Math.max(0, Math.min(SIZE - size, v));
/** The view that holds these points with room around them (`pad` times their spread), at least `least` km across, on the map. */
export function fit(ps: Pt[], least: number, pad: number, aspect = 1): Box {
  const xs = ps.map(p => p.x), ys = ps.map(p => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const w = Math.min(SIZE, Math.max(least, (x1 - x0) * pad, (y1 - y0) * pad / aspect)), h = w * aspect;
  return [hold((x0 + x1 - w) / 2, w), hold((y0 + y1 - h) / 2, h), w, h];
}
const corners = (b: readonly number[]): Pt[] => [{ x: b[0], y: b[1] }, { x: b[2], y: b[3] }];
export const regionBox = (r: Region): Box => fit(corners(r.b), 110, 1.2);
export const seaBox = (id: string): Box => fit(corners(SEAS.get(id)!.b), 120, 1.1);

/** Points along a way given as x, y, x, y … */
export const points = (way: number[]): Pt[] => Array.from({ length: way.length / 2 }, (_, i) => ({ x: way[2 * i], y: way[2 * i + 1] }));
/** a soft line through the points of a way */
export function wayPath(ps: Pt[]): string {
  if (ps.length < 3) return `M${ps.map(p => `${f(p.x)} ${f(p.y)}`).join('L')}`;
  // only the last 2 km before and after a corner are rounded: a wider bend would cut across the land the way goes round
  const by = (p: Pt, q: Pt) => { const l = Math.hypot(q.x - p.x, q.y - p.y) || 1, k = Math.min(2, l / 2) / l; return `${f(p.x + (q.x - p.x) * k)} ${f(p.y + (q.y - p.y) * k)}`; };
  let d = `M${f(ps[0].x)} ${f(ps[0].y)}`;
  for (let i = 1; i < ps.length - 1; i++) d += `L${by(ps[i], ps[i - 1])}Q${f(ps[i].x)} ${f(ps[i].y)} ${by(ps[i], ps[i + 1])}`;
  return `${d}L${f(ps.at(-1)!.x)} ${f(ps.at(-1)!.y)}`;
}
/** points every `step` km along a way */
export function along(ps: Pt[], step: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i + 1 < ps.length; i++) { const a = ps[i], b = ps[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / step)); for (let k = 0; k < n; k++) out.push({ x: a.x + (b.x - a.x) * k / n, y: a.y + (b.y - a.y) * k / n }); }
  const last = ps.at(-1);
  return last ? [...out, last] : out;
}

/** Moves points apart until none are closer than `gap` (copies; the originals stay). */
export function apart<T extends Pt>(list: T[], gap: number): T[] {
  const ps = list.map(p => ({ ...p }));
  for (let i = 0; i < 80; i++) for (let a = 0; a < ps.length; a++) for (let b = a + 1; b < ps.length; b++) {
    const A = ps[a], B = ps[b];
    let dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy);
    if (d >= gap) continue;
    const m = (gap - d) / 2;
    if (d < 1e-6) { dx = Math.cos(a * 2 + b); dy = Math.sin(a * 2 + b); d = 1; }
    A.x -= dx / d * m; A.y -= dy / d * m; B.x += dx / d * m; B.y += dy / d * m;
  }
  return ps;
}

// ---- names
// widths of texts, measured once per font (no canvas, as in the tests: about half the size per letter)
let ruler: CanvasRenderingContext2D | null | undefined, rulerFont = '';
const widths = new Map<string, number>();
export function forgetWidths(): void { widths.clear(); }
export function textWidth(text: string): number {
  if (ruler === undefined) try { ruler = document.createElement('canvas').getContext('2d'); } catch { ruler = null; }
  if (!ruler) return text.length * 0.5;
  const font = getComputedStyle(document.body).fontFamily || 'serif';
  if (font !== rulerFont) { widths.clear(); rulerFont = font; }
  let w = widths.get(text);
  if (w === undefined) { ruler.font = `600 100px ${font}`; w = ruler.measureText(text).width / 100; widths.set(text, w); }
  return w;
}

export interface Label { text: string; x: number; y: number; size: number; cls: string }
/** Places labels one by one, the most important first. A label that would cover something else is left out. */
export class Labeller {
  readonly labels: Label[] = [];
  private taken: Box[] = [];
  constructor(private box: Box, private u: number, private scale: number) {}
  /** keeps labels off a dot (r in pixels) */
  keep(p: Pt, r: number): void { const q = r * this.u; this.taken.push([p.x - q, p.y - q, p.x + q, p.y + q]); }
  /** sides to try in turn: r(ight), l(eft), t(op), b(ottom), c(entre) */
  put(p: Pt, text: string, { size = 14, gap = 7, sides = 'rltb', cls = '', force = false }: { size?: number; gap?: number; sides?: string; cls?: string; force?: boolean } = {}): boolean {
    const u = this.u, h = size * this.scale * u, w = textWidth(text) * h, o = gap * u, [bx, by, bw, bh] = this.box, e = 2 * u;
    for (const s of sides) {
      const x = s === 'r' ? p.x + o : s === 'l' ? p.x - o - w : p.x - w / 2, y = s === 't' ? p.y - o - h : s === 'b' ? p.y + o : p.y - h / 2;
      const clear = x >= bx + e && x + w <= bx + bw - e && y >= by + e && y + h <= by + bh - e && !this.taken.some(t => t[0] < x + w && t[2] > x && t[1] < y + h && t[3] > y);
      if (!clear && !force) continue;
      this.taken.push([x, y, x + w, y + h]);
      this.labels.push({ text, x, y: y + h * 0.8, size: h, cls });
      return true;
    }
    return false;
  }
}
