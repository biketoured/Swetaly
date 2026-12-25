// The map's data (built by scripts/build-app-map.mjs) and its geometry: views, labels that never cover each other,
// and dots that never touch. Map units: 1 = 1 km. A view is [x, y, width, height], always in the map's own shape.
import raw from './italy.json';

export interface Region { id: number; name: string; km2: number; pop: number; tint: number; emblem: string; c: [number, number]; b: [number, number, number, number]; d: string }
export interface Town { name: string; pop: number; x: number; y: number; region: number; capital?: boolean }
interface Italy { box: number[]; others: string; lakes: string[]; rivers: { d: string; w: number }[]; sweden: { x: number; y: number; w: number; h: number; d: string }; regions: Region[]; towns: Town[] }
export const ITALY = raw as unknown as Italy;
export const W = ITALY.box[0]!, H = ITALY.box[1]!;
export const REGIONS = new Map(ITALY.regions.map(r => [r.id, r]));
/** the towns are sorted by size: the 20 largest are the ones to learn */
export const TOP_TOWNS = ITALY.towns.slice(0, 20);

export type Box = [number, number, number, number];
export interface Pt { x: number; y: number }
export const ALL: Box = [0, 0, W, H];
const S = ITALY.sweden, SH = (S.w + 8) * H / W;
export const SWEDEN: Box = [S.x - 4, S.y + (S.h - SH) / 2, S.w + 8, SH];

/** The view that holds these points with room around them (`pad` times their spread), at least `least` km across. */
export function fit(ps: Pt[], least: number, pad: number): Box {
  const xs = ps.map(p => p.x), ys = ps.map(p => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const w = Math.min(W, Math.max(least, (x1 - x0) * pad, (y1 - y0) * pad * W / H)), h = w * H / W;
  return [(x0 + x1 - w) / 2, (y0 + y1 - h) / 2, w, h];
}
export function regionBox(r: Region): Box {
  const [x0, x1, y0, y1] = r.b;
  return fit([{ x: x0, y: y0 }, { x: x1, y: y1 }], 0, 1.3);
}

/** Moves points apart until none are closer than `gap` (copies; the originals stay). */
export function apart<T extends Pt>(list: T[], gap: number): T[] {
  const ps = list.map(p => ({ ...p }));
  for (let i = 0; i < 80; i++) for (let a = 0; a < ps.length; a++) for (let b = a + 1; b < ps.length; b++) {
    const A = ps[a]!, B = ps[b]!;
    let dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy);
    if (d >= gap) continue;
    const m = (gap - d) / 2;
    if (d < 1e-6) { dx = Math.cos(a * 2 + b); dy = Math.sin(a * 2 + b); d = 1; }
    A.x -= dx / d * m; A.y -= dy / d * m; B.x += dx / d * m; B.y += dy / d * m;
  }
  return ps;
}

// widths of texts, measured once per font (no canvas, as in the tests: about half the size per letter)
let ruler: CanvasRenderingContext2D | null | undefined, rulerFont = '';
const widths = new Map<string, number>();
export function forgetWidths(): void { widths.clear(); }
function textWidth(text: string): number {
  if (ruler === undefined) try { ruler = document.createElement('canvas').getContext('2d'); } catch { ruler = null; }
  if (!ruler) return text.length * .5;
  const font = getComputedStyle(document.body).fontFamily || 'serif';
  if (font !== rulerFont) { widths.clear(); rulerFont = font; }
  let w = widths.get(text);
  if (w === undefined) { ruler.font = `600 100px ${font}`; w = ruler.measureText(text).width / 100; widths.set(text, w); }
  return w;
}

export interface Label { text: string; x: number; y: number; size: number; cls: string }
/** Places labels one by one, the most important first. A label that would cover something else is left out. `u` = km per pixel. */
export class Labeller {
  readonly labels: Label[] = [];
  private taken: Box[] = [];
  constructor(private box: Box, private u: number, private scale: number) {}
  /** keeps labels off a dot (r in pixels) */
  keep(p: Pt, r: number): void { const q = r * this.u; this.taken.push([p.x - q, p.y - q, p.x + q, p.y + q]); }
  keepBox(x: number, y: number, w: number, h: number): void { this.taken.push([x, y, x + w, y + h]); }
  /** sides to try in turn: r(ight), l(eft), t(op), b(ottom), c(entre) */
  put(p: Pt, text: string, { size = 14, gap = 7, sides = 'rltb', cls = '', force = false, slide = false }: { size?: number; gap?: number; sides?: string; cls?: string; force?: boolean; slide?: boolean } = {}): boolean {
    const u = this.u, h = size * this.scale * u, w = textWidth(text) * h, o = gap * u, [bx, by, bw, bh] = this.box, e = 2 * u;
    for (const s of sides) {
      let x = s === 'r' ? p.x + o : s === 'l' ? p.x - o - w : p.x - w / 2;
      const y = s === 't' ? p.y - o - h : s === 'b' ? p.y + o : p.y - h / 2;
      if (slide) x = Math.max(bx + e, Math.min(bx + bw - e - w, x));   // moved in from the edge of the map
      const clear = x >= bx + e && x + w <= bx + bw - e && y >= by + e && y + h <= by + bh - e && !this.taken.some(t => t[0] < x + w && t[2] > x && t[1] < y + h && t[3] > y);
      if (!clear && !force) continue;
      this.taken.push([x, y, x + w, y + h]);
      this.labels.push({ text, x, y: y + h * .8, size: h, cls });
      return true;
    }
    return false;
  }
}
