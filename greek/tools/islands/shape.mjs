// Shapes from a grid: smoothing, level lines (marching squares), fewer points, soft curves as SVG path text.
export function blur(z, w, h, r) { if (r < .3) return z; const k = [], n = Math.ceil(r * 2.5); let s = 0; for (let i = -n; i <= n; i++) { const v = Math.exp(-i * i / (2 * r * r)); k.push(v); s += v; } const a = new Float32Array(w * h), b = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0; for (let i = -n; i <= n; i++) v += k[i + n] * z[y * w + Math.min(w - 1, Math.max(0, x + i))]; a[y * w + x] = v / s; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0; for (let i = -n; i <= n; i++) v += k[i + n] * a[Math.min(h - 1, Math.max(0, y + i)) * w + x]; b[y * w + x] = v / s; } return b; }
/** closed rings where the grid crosses `lv`; the edge of the grid counts as below */
export function rings(z, w, h, lv) { const at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? -1e6 : z[y * w + x], seg = new Map(), out = [];
  const key = (x, y, d) => (y * (w + 3) + x) * 2 + d, pt = new Map(), P = (x, y, d) => { const k = key(x + 1, y + 1, d); if (!pt.has(k)) { const a = at(x, y), b = d ? at(x, y + 1) : at(x + 1, y), t = a < -1e5 || b < -1e5 ? .5 : (lv - a) / (b - a); pt.set(k, d ? [x, y + t] : [x + t, y]); } return k; };
  for (let y = -1; y < h; y++) for (let x = -1; x < w; x++) { const c = (at(x, y) >= lv ? 8 : 0) | (at(x + 1, y) >= lv ? 4 : 0) | (at(x + 1, y + 1) >= lv ? 2 : 0) | (at(x, y + 1) >= lv ? 1 : 0); if (!c || c === 15) continue;
    const T = () => P(x, y, 0), B = () => P(x, y + 1, 0), L = () => P(x, y, 1), R = () => P(x + 1, y, 1), add = (a, b) => seg.set(a, b); // land on the left hand
    switch (c) { case 1: add(L(), B()); break; case 2: add(B(), R()); break; case 3: add(L(), R()); break; case 4: add(R(), T()); break; case 5: add(L(), T()); add(R(), B()); break; case 6: add(B(), T()); break; case 7: add(L(), T()); break; case 8: add(T(), L()); break; case 9: add(T(), B()); break; case 10: add(T(), R()); add(B(), L()); break; case 11: add(T(), R()); break; case 12: add(R(), L()); break; case 13: add(R(), B()); break; case 14: add(B(), L()); break; } }
  while (seg.size) { const [s] = seg.keys(), r = []; let k = s; while (seg.has(k)) { r.push(pt.get(k)); const n = seg.get(k); seg.delete(k); k = n; } if (r.length > 3) out.push(r); } return out; }
export const area = r => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
/** Visvalingam on a closed ring: drops the points that matter least (triangle under `tol`) */
export function thin(r, tol, min = 6) { let p = r.slice(); const n = p.length, prev = p.map((_, i) => (i + n - 1) % n), next = p.map((_, i) => (i + 1) % n), dead = new Uint8Array(n), cur = new Float64Array(n), heap = []; let left = n;
  const tri = i => { const a = p[prev[i]], b = p[i], c = p[next[i]]; return Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2; };
  const up = e => { let i = heap.push(e) - 1; while (i) { const q = (i - 1) >> 1; if (heap[q][0] <= heap[i][0]) break; [heap[q], heap[i]] = [heap[i], heap[q]]; i = q; } };
  const pop = () => { const t = heap[0], e = heap.pop(); if (heap.length) { heap[0] = e; let i = 0; for (;;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < heap.length && heap[c][0] < heap[m][0]) m = c; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return t; };
  for (let i = 0; i < n; i++) up([cur[i] = tri(i), i]);
  while (heap.length && left > min) { const [a, i] = pop(); if (dead[i] || a !== cur[i]) continue; if (a > tol) break; dead[i] = 1; left--; next[prev[i]] = next[i]; prev[next[i]] = prev[i]; for (const j of [prev[i], next[i]]) up([cur[j] = Math.max(a, tri(j)), j]); }
  return p.filter((_, i) => !dead[i]); }
const f = v => String(Math.round(v * 10) / 10);
/** a soft closed curve through the middles of the sides (quadratic), as path text with relative steps */
export function curve(r) { const n = r.length, mid = i => [(r[i][0] + r[(i + 1) % n][0]) / 2, (r[i][1] + r[(i + 1) % n][1]) / 2], q = v => Math.round(v * 10); let [x, y] = mid(n - 1).map(q), s = `M${x / 10} ${y / 10}q`; const out = [];
  for (let i = 0; i < n; i++) { const c = r[i].map(q), m = mid(i).map(q); out.push([c[0] - x, c[1] - y, m[0] - x, m[1] - y].map(v => v / 10).join(' ').replace(/ -/g, '-')); [x, y] = m; } return s + out.join(' ').replace(/ -/g, '-').replace(/\b0\./g, '.') + 'z'; }
