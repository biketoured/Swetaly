// Hippolangus dot painter (mockup, 2026-12-14): turns a small photo sample (about 480×270 px) into a pointillist
// painting on a <canvas>. Under the dots lies the sample itself, slightly blurred (the smudge), so no gaps show.
// Then three layers of dabs: a wash of larger soft dots, one dab per cell for the picture, and a few light specks.
// Each dab takes its colour from the sample, with more colour and contrast and a small random shift in hue and
// lightness, so the photo turns into a painting. Settings Edvard chose 2026-12-14: dot 3 (about 20,000 dots on a
// 390×270 header), no blur on the dots, blur 1 on the base. A fixed seed gives the same painting
// every time. Only the small sample ships; the original photo never does.
(function (global) {
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function rgb2hsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
    if (max === min) return [0, 0, l * 100];
    const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, s * 100, l * 100];
  }

  /** Paints `img` (a loaded <img>) into `canvas`, filling it like CSS object-fit: cover. */
  function paint(canvas, img, opts) {
    const o = Object.assign({ dot: 3, blur: 0, baseBlur: 1, seed: 7, bg: '#f7efe0', vivid: 1.25, contrast: 1.15, focus: 0.5 }, opts || {});
    const W = canvas.clientWidth, H = canvas.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (!W || !H) return 0;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const off = document.createElement('canvas'); off.width = iw; off.height = ih;
    const oc = off.getContext('2d', { willReadFrequently: true });
    if (o.blur) oc.filter = `blur(${o.blur}px)`;
    oc.drawImage(img, 0, 0);
    const px = oc.getImageData(0, 0, iw, ih).data;
    const k = Math.max(W / iw, H / ih), ox = (W - iw * k) / 2, oy = (H - ih * k) * o.focus;
    // the smudge: the sample itself, slightly blurred, under the dots
    ctx.fillStyle = o.bg; ctx.fillRect(0, 0, W, H);
    if (o.baseBlur) ctx.filter = `blur(${o.baseBlur * k}px)`;
    ctx.drawImage(img, ox, oy, iw * k, ih * k);
    ctx.filter = 'none';
    const sample = (x, y) => {
      const sx = Math.min(iw - 1, Math.max(0, Math.floor((x - ox) / k)));
      const sy = Math.min(ih - 1, Math.max(0, Math.floor((y - oy) / k)));
      const i = (sy * iw + sx) * 4;
      return [px[i], px[i + 1], px[i + 2]];
    };
    const R = rng(o.seed);
    let count = 0;
    const layer = (step, rMin, rMax, alpha, jitterL, lift) => {
      for (let y = -step / 2; y < H + step; y += step) for (let x = -step / 2; x < W + step; x += step) {
        const cx = x + (R() - 0.5) * step * 1.1, cy = y + (R() - 0.5) * step * 1.1;
        let [h, s, l] = rgb2hsl(...sample(cx, cy));
        h += (R() - 0.5) * 14;
        s = Math.min(100, s * o.vivid + (R() - 0.5) * 10);
        l = Math.max(4, Math.min(97, 50 + (l - 50) * o.contrast + (R() - 0.5) * jitterL + lift));
        const rad = rMin + R() * (rMax - rMin);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = `hsl(${h.toFixed(1)} ${s.toFixed(1)}% ${l.toFixed(1)}%)`;
        ctx.beginPath(); ctx.ellipse(cx, cy, rad, rad * (0.8 + R() * 0.35), R() * Math.PI, 0, Math.PI * 2); ctx.fill();
        count++;
      }
    };
    const d = o.dot;
    layer(d * 1.6, d * 0.9, d * 1.3, 0.45, 6, 0);     // the wash
    layer(d, d * 0.42, d * 0.62, 0.9, 12, 0);         // the picture
    layer(d * 2.2, d * 0.18, d * 0.3, 0.85, 10, 8);   // light specks
    ctx.globalAlpha = 1;
    return count;
  }
  global.HippoDots = { paint };
})(window);
