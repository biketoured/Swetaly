// The main page's painting (Edvard, 2026-12-14; tried out in tools/home-mockup): one of Edvard's photos, as a small
// 480×270 sample in public/paintings/, painted on a <canvas> in the style the learner picks in Settings:
//   dots    pointillism: a lightly blurred base (the smudge), then about 40,000 dabs in three layers
//   mosaic  small tiles (3 px) with grout lines between them, each row and tile a little askew
//   blur    the photo, softly blurred
// Colours get a little more saturation and contrast, and every dab or tile a small random shift; a fixed seed paints
// the same picture every time. The blur is our own box blur (three passes ≈ Gaussian), not ctx.filter, which older
// iPhones lack. Without a canvas (tests, very old browsers) nothing is painted and the page shows its plain colour.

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

/** Box blur of RGBA pixels, in place; `passes` = 3 is close to a Gaussian blur. */
export function boxBlur(px: Uint8ClampedArray, w: number, h: number, radius: number, passes = 3): void {
  if (radius < 1) return;
  const tmp = new Float32Array(px.length);
  const span = radius * 2 + 1;
  for (let p = 0; p < passes; p++) {
    for (let y = 0; y < h; y++) for (let c = 0; c < 3; c++) {          // rows
      let sum = 0;
      for (let i = -radius; i <= radius; i++) sum += px[(y * w + Math.min(w - 1, Math.max(0, i))) * 4 + c];
      for (let x = 0; x < w; x++) {
        tmp[(y * w + x) * 4 + c] = sum / span;
        sum += px[(y * w + Math.min(w - 1, x + radius + 1)) * 4 + c] - px[(y * w + Math.max(0, x - radius)) * 4 + c];
      }
    }
    for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) {          // columns
      let sum = 0;
      for (let i = -radius; i <= radius; i++) sum += tmp[(Math.min(h - 1, Math.max(0, i)) * w + x) * 4 + c];
      for (let y = 0; y < h; y++) {
        px[(y * w + x) * 4 + c] = sum / span;
        sum += tmp[(Math.min(h - 1, y + radius + 1) * w + x) * 4 + c] - tmp[(Math.max(0, y - radius) * w + x) * 4 + c];
      }
    }
  }
}

export interface PaintOptions { style: PaintStyle; bg: string; grout: string; seed?: number; /** CSS size; default: the canvas's own */ width?: number; height?: number }

/** Paints `img` into `canvas`, filling it like CSS object-fit: cover. Returns the number of dabs or tiles (0 = nothing). */
export function paint(canvas: HTMLCanvasElement, img: HTMLImageElement, o: PaintOptions): number {
  const W = o.width ?? canvas.clientWidth, H = o.height ?? canvas.clientHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx || !W || !H || !img.naturalWidth) return 0;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const iw = img.naturalWidth, ih = img.naturalHeight;
  const off = document.createElement('canvas'); off.width = iw; off.height = ih;
  const oc = off.getContext('2d', { willReadFrequently: true });
  if (!oc) return 0;
  oc.drawImage(img, 0, 0);
  const sharp = oc.getImageData(0, 0, iw, ih);
  /** a blurred copy of the sample, as a canvas to draw scaled */
  const blurred = (radius: number) => {
    const d = new ImageData(new Uint8ClampedArray(sharp.data), iw, ih);
    boxBlur(d.data, iw, ih, radius);
    const c = document.createElement('canvas'); c.width = iw; c.height = ih;
    c.getContext('2d')!.putImageData(d, 0, 0);
    return c;
  };
  const k = Math.max(W / iw, H / ih), ox = (W - iw * k) / 2, oy = (H - ih * k) / 2;
  ctx.fillStyle = o.bg; ctx.fillRect(0, 0, W, H);

  if (o.style === 'blur') {
    ctx.drawImage(blurred(4), ox, oy, iw * k, ih * k);
    return 1;
  }

  // dabs and tiles take their colour from a copy blurred by 1 (Edvard's "suddighet 1")
  const src = new Uint8ClampedArray(sharp.data);
  boxBlur(src, iw, ih, 1);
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
  let count = 0;

  if (o.style === 'mosaic') {
    ctx.fillStyle = o.grout; ctx.fillRect(0, 0, W, H);
    const t = 3;
    for (let y = 0; y < H + t; y += t) {
      const shift = (R() - 0.5) * t * 0.5;
      for (let x = -t; x < W + t; x += t) {
        const cx = x + shift + t / 2, cy = y + t / 2, size = t * (0.84 + R() * 0.1);
        ctx.save(); ctx.translate(cx, cy); ctx.rotate((R() - 0.5) * 0.16);
        ctx.fillStyle = tone(cx, cy, 8, 8, 0);
        ctx.fillRect(-size / 2, -size / 2, size, size * (0.9 + R() * 0.12));
        ctx.restore(); count++;
      }
    }
    return count;
  }

  // dots: the smudge first, then three layers of dabs (dot size 2)
  ctx.drawImage(blurred(1), ox, oy, iw * k, ih * k);
  const layer = (step: number, rMin: number, rMax: number, alpha: number, lightJ: number, lift: number) => {
    for (let y = -step / 2; y < H + step; y += step) for (let x = -step / 2; x < W + step; x += step) {
      const cx = x + (R() - 0.5) * step * 1.1, cy = y + (R() - 0.5) * step * 1.1;
      const rad = rMin + R() * (rMax - rMin);
      ctx.globalAlpha = alpha; ctx.fillStyle = tone(cx, cy, 14, lightJ, lift);
      ctx.beginPath(); ctx.ellipse(cx, cy, rad, rad * (0.8 + R() * 0.35), R() * Math.PI, 0, Math.PI * 2); ctx.fill();
      count++;
    }
  };
  const d = 2;
  layer(d * 1.6, d * 0.9, d * 1.3, 0.45, 6, 0);     // the wash
  layer(d, d * 0.42, d * 0.62, 0.9, 12, 0);         // the picture
  layer(d * 2.2, d * 0.18, d * 0.3, 0.85, 10, 8);   // light specks
  ctx.globalAlpha = 1;
  return count;
}
