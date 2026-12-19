// The main page's painting (Edvard, 2026-12-14; tried out in tools/home-mockup): one of Edvard's photos, as a small
// 480×270 sample in public/paintings/, painted on a <canvas> in the style the learner picks in Settings:
//   dots    pointillism: a lightly blurred base (the smudge), then about 40,000 dabs in three layers
//   mosaic  small tiles (3 px) with grout lines between them, each row and tile a little askew
//   blur    the photo, softly blurred
// Colours get a little more saturation and contrast, and every dab or tile a small random shift; a fixed seed paints
// the same picture every time. The blur is our own box blur (three passes ≈ Gaussian), not ctx.filter, which older
// iPhones lack. Without a canvas (tests, very old browsers) nothing is painted and the page shows its plain colour.
// The work is cut into small steps and spread over frames (`painter`, `paintIn`): on a slow phone it took one block
// of 1.5–1.9 s before (6× slowed Chrome, 2026-12-19), in which taps waited.

export type PaintStyle = 'dots' | 'mosaic' | 'blur';

/** The pictures, one per learning day in turn. `place` is shown in the corner; empty until Edvard names the place. */
export const PAINTINGS: { id: string; place: string }[] = [
  { id: 'matera', place: 'Matera, Basilicata' },
  { id: 'lago', place: '' },
  { id: 'sorrento', place: 'Sorrento, Kampanien' },
  { id: 'vento', place: '' },
  { id: 'colline', place: '' },
  { id: 'muro', place: '' },
  { id: 'confetti', place: '' },
];

/** Today's picture: a new one each day, in a fixed order. */
export function paintingFor(day: number): { id: string; place: string } {
  return PAINTINGS[((day % PAINTINGS.length) + PAINTINGS.length) % PAINTINGS.length];
}

function rng(seed: number): () => number {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rgb2hsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return [0, 0, l * 100];
  const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s * 100, l * 100];
}

/** Runs a step-by-step job to its end and returns its result. */
function finish<T>(job: Generator<unknown, T>): T {
  let r = job.next();
  while (!r.done) r = job.next();
  return r.value;
}

/** The box blur in steps: it pauses every 16 lines, so the work can be spread over several frames. */
function* blurSteps(px: Uint8ClampedArray, w: number, h: number, radius: number, passes = 3): Generator<void> {
  if (radius < 1) return;
  const tmp = new Float32Array(px.length);
  const span = radius * 2 + 1;
  for (let p = 0; p < passes; p++) {
    for (let y = 0; y < h; y++) {                                       // rows
      for (let c = 0; c < 3; c++) {
        let sum = 0;
        for (let i = -radius; i <= radius; i++) sum += px[(y * w + Math.min(w - 1, Math.max(0, i))) * 4 + c];
        for (let x = 0; x < w; x++) {
          tmp[(y * w + x) * 4 + c] = sum / span;
          sum += px[(y * w + Math.min(w - 1, x + radius + 1)) * 4 + c] - px[(y * w + Math.max(0, x - radius)) * 4 + c];
        }
      }
      if (y % 16 === 15) yield;
    }
    for (let x = 0; x < w; x++) {                                       // columns
      for (let c = 0; c < 3; c++) {
        let sum = 0;
        for (let i = -radius; i <= radius; i++) sum += tmp[(Math.min(h - 1, Math.max(0, i)) * w + x) * 4 + c];
        for (let y = 0; y < h; y++) {
          px[(y * w + x) * 4 + c] = sum / span;
          sum += tmp[(Math.min(h - 1, y + radius + 1) * w + x) * 4 + c] - tmp[(Math.max(0, y - radius) * w + x) * 4 + c];
        }
      }
      if (x % 16 === 15) yield;
    }
  }
}

/** Box blur of RGBA pixels, in place; `passes` = 3 is close to a Gaussian blur. */
export function boxBlur(px: Uint8ClampedArray, w: number, h: number, radius: number, passes = 3): void {
  finish(blurSteps(px, w, h, radius, passes));
}

export interface PaintOptions { style: PaintStyle; bg: string; grout: string; seed?: number; /** CSS size; default: the canvas's own */ width?: number; height?: number; /** mosaic tile size, px (default 3) */ tile?: number }

/** Paints `img` into `canvas` at once, filling it like CSS object-fit: cover. Returns the number of dabs or tiles (0 = nothing). */
export function paint(canvas: HTMLCanvasElement, img: HTMLImageElement, o: PaintOptions): number {
  return finish(painter(canvas, img, o));
}

/**
 * The painting as a job in small steps (Edvard, 2026-12-19: "paint itself in without affecting touch and
 * responsiveness"). Each step does a little work (64 dabs or tiles, or 16 lines of blur) and gives how far the
 * painting has come, 0–1; run it with `paintIn`, or at once with `paint`. Within each layer the dabs or tiles come in a
 * shuffled order, so the picture builds up all over at once. What lies under them (the smudge, or the grout between
 * tiles) is drawn behind them (destination-over), so it can come in bit by bit; the finished picture is the same
 * either way. `reveal` = the canvas is on screen while it paints: the smudge or grout then comes in with the dabs.
 */
export function* painter(canvas: HTMLCanvasElement, img: HTMLImageElement, o: PaintOptions, reveal = false): Generator<number, number> {
  const W = o.width ?? canvas.clientWidth, H = o.height ?? canvas.clientHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx || !W || !H || !img.naturalWidth) return 0;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  const home = () => ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  home();
  const iw = img.naturalWidth, ih = img.naturalHeight;
  const off = document.createElement('canvas'); off.width = iw; off.height = ih;
  const oc = off.getContext('2d', { willReadFrequently: true });
  if (!oc) return 0;
  oc.drawImage(img, 0, 0);
  const sharp = oc.getImageData(0, 0, iw, ih);
  /** pixels as a canvas, to draw scaled */
  const asCanvas = (px: Uint8ClampedArray<ArrayBuffer>) => {
    const c = document.createElement('canvas'); c.width = iw; c.height = ih;
    c.getContext('2d')!.putImageData(new ImageData(px, iw, ih), 0, 0);
    return c;
  };
  const k = Math.max(W / iw, H / ih), ox = (W - iw * k) / 2, oy = (H - ih * k) / 2;
  yield 0;

  if (o.style === 'blur') {
    const px = new Uint8ClampedArray(sharp.data);
    const blur = blurSteps(px, iw, ih, 4);
    while (!blur.next().done) yield 0;
    ctx.fillStyle = o.bg; ctx.fillRect(0, 0, W, H);
    ctx.drawImage(asCanvas(px), ox, oy, iw * k, ih * k);
    return 1;
  }

  // dabs and tiles take their colour from a copy blurred by 1 (Edvard's "suddighet 1"); the same copy is the smudge
  const src = new Uint8ClampedArray(sharp.data);
  const blur = blurSteps(src, iw, ih, 1);
  while (!blur.next().done) yield 0;
  const smudge = o.style === 'dots' ? asCanvas(new Uint8ClampedArray(src)) : null;
  /** how much of what lies under the marks is drawn so far (0–1); `behind(to)` draws more of it behind the marks */
  let under = 0;
  const behind = (to: number) => {
    if (to <= under) return;
    home(); ctx.globalCompositeOperation = 'destination-over';
    ctx.globalAlpha = Math.min(1, (to - under) / (1 - under));
    if (smudge) ctx.drawImage(smudge, ox, oy, iw * k, ih * k); else { ctx.fillStyle = o.grout; ctx.fillRect(0, 0, W, H); }
    if (to >= 1) { ctx.globalAlpha = 1; ctx.fillStyle = o.bg; ctx.fillRect(0, 0, W, H); }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    under = to;
  };
  if (reveal) behind(0.3);                     // a faint smudge or grout first, as in tools/anim-mockup
  const R = rng(o.seed ?? 7);
  const tone = (x: number, y: number, hueJ: number, lightJ: number, lift: number) => {
    const sx = Math.min(iw - 1, Math.max(0, Math.floor((x - ox) / k)));
    const sy = Math.min(ih - 1, Math.max(0, Math.floor((y - oy) / k)));
    const i = (sy * iw + sx) * 4;
    let [h, s, l] = rgb2hsl(src[i], src[i + 1], src[i + 2]);
    h += (R() - 0.5) * hueJ;
    s = Math.min(100, s * 1.25 + (R() - 0.5) * 10);
    l = Math.max(4, Math.min(97, 50 + (l - 50) * 1.15 + (R() - 0.5) * lightJ + lift));
    return `hsl(${h.toFixed(1)} ${s.toFixed(1)}% ${l.toFixed(1)}%)`;
  };
  /** a layer of marks on a grid: `draw(i)` draws mark i (row by row) */
  const layers: { n: number; draw: (i: number) => void }[] = [];
  const grid = (from: number, to: number, step: number) => { const at: number[] = []; for (let v = from; v < to; v += step) at.push(v); return at; };

  if (o.style === 'mosaic') {
    const t = o.tile ?? 3, rows = grid(0, H + t, t), cols = grid(-t, W + t, t), shift = rows.map(() => (R() - 0.5) * t * 0.5);
    layers.push({ n: rows.length * cols.length, draw: i => {
      const r = Math.floor(i / cols.length), cx = cols[i % cols.length] + shift[r] + t / 2, cy = rows[r] + t / 2;
      const size = t * (0.84 + R() * 0.1), a = (R() - 0.5) * 0.16, cos = Math.cos(a), sin = Math.sin(a);
      ctx.setTransform(dpr * cos, dpr * sin, -dpr * sin, dpr * cos, dpr * cx, dpr * cy);   // move to the tile and tilt it
      ctx.fillStyle = tone(cx, cy, 8, 8, 0);
      ctx.fillRect(-size / 2, -size / 2, size, size * (0.9 + R() * 0.12));
    } });
  } else {
    // dots: three layers of dabs (dot size 2) over the smudge
    const layer = (step: number, rMin: number, rMax: number, alpha: number, lightJ: number, lift: number) => {
      const ys = grid(-step / 2, H + step, step), xs = grid(-step / 2, W + step, step);
      layers.push({ n: ys.length * xs.length, draw: i => {
        const cx = xs[i % xs.length] + (R() - 0.5) * step * 1.1, cy = ys[Math.floor(i / xs.length)] + (R() - 0.5) * step * 1.1;
        const rad = rMin + R() * (rMax - rMin);
        ctx.globalAlpha = alpha; ctx.fillStyle = tone(cx, cy, 14, lightJ, lift);
        ctx.beginPath(); ctx.ellipse(cx, cy, rad, rad * (0.8 + R() * 0.35), R() * Math.PI, 0, Math.PI * 2); ctx.fill();
      } });
    };
    const d = 2;
    layer(d * 1.6, d * 0.9, d * 1.3, 0.45, 6, 0);     // the wash
    layer(d, d * 0.42, d * 0.62, 0.9, 12, 0);         // the picture
    layer(d * 2.2, d * 0.18, d * 0.3, 0.85, 10, 8);   // light specks
  }

  const total = layers.reduce((n, l) => n + l.n, 0);
  let count = 0;
  for (const l of layers) {
    const order = new Uint32Array(l.n);              // 0 … n−1, shuffled (seeded), a slice at a time
    for (let i = 0; i < l.n; i++) order[i] = i;
    for (let i = l.n - 1; i > 0; i--) {
      const j = Math.floor(R() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t;
      if ((i & 2047) === 0) yield count / total;
    }
    yield count / total;
    for (let j = 0; j < l.n; j++) {
      l.draw(order[j]); count++;
      if ((count & 63) === 0) {
        if (reveal && (count & 1023) === 0) behind(0.3 + 0.7 * (count / total));
        yield count / total;
      }
    }
  }
  home(); ctx.globalAlpha = 1;
  behind(1);
  return count;
}

/**
 * Runs a painting job a slice per frame, at most `budget` ms of work in each, so taps and scrolling are never held up:
 * on a slow phone the picture takes more frames, the phone doesn't freeze. With `ms` > 0 the marks come in over at
 * least that long, quickly at first (the picture paints itself in); with 0 as fast as the slices allow. Calls `done`
 * with the job's result. Returns a function that stops the job (e.g. when the page is left).
 */
export function paintIn(job: Generator<number, number>, ms: number, done: (count: number) => void, budget = 8): () => void {
  let frame = 0, t0 = -1;
  const step = (now: number) => {
    if (t0 < 0) t0 = now;
    const share = ms > 0 ? Math.min(1, (now - t0) / ms) : 1, due = 1 - (1 - share) ** 2;
    const until = performance.now() + budget;
    do {
      const r = job.next();
      if (r.done) { done(r.value); return; }
      if (share < 1 && r.value >= due) break;  // ahead of the pace: the rest in later frames
    } while (performance.now() < until);
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
}
