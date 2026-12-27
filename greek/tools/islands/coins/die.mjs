// The engraver's bench. A seal is drawn in ink and in cuts on a fine grid (20 cells per unit), and the result is
// traced as ONE path with real holes (evenodd, currentColor): nothing is ever painted white.
// Curves are written as text: "x,y" soft point · "x,y!" corner · "-" straight line to the next point (Hobby's splines).
const S = 20, N = 48 * S;
const solve = (A, b) => { const n = b.length; for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k; [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]]; const d = A[i][i] || 1e-12; for (let k = i + 1; k < n; k++) { const f = A[k][i] / d; if (f) { for (let j = i; j < n; j++) A[k][j] -= f * A[i][j]; b[k] -= f * b[i]; } } } const x = Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let j = i + 1; j < n; j++) s -= A[i][j] * x[j]; x[i] = s / (A[i][i] || 1e-12); } return x; };
const turn = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
const F = (t, p) => Math.min(4, Math.max(.2, (2 + Math.SQRT2 * (Math.sin(t) - Math.sin(p) / 16) * (Math.sin(p) - Math.sin(t) / 16) * (Math.cos(t) - Math.cos(p))) / (1 + .5 * (Math.sqrt(5) - 1) * Math.cos(t) + .5 * (3 - Math.sqrt(5)) * Math.cos(p)))) / 3;
const rot = ([x, y], a, k) => [(x * Math.cos(a) - y * Math.sin(a)) * k, (x * Math.sin(a) + y * Math.cos(a)) * k];
function hobby(z, closed) {
  const n = z.length, m = closed ? n : n - 1, P = i => z[(i + n) % n], d = [], a = [];
  if (n === 2) { const [p, q] = z, l = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; return [[p, l(1 / 3), l(2 / 3), q]]; }
  for (let i = 0; i < m; i++) { const p = P(i), q = P(i + 1); d[i] = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-6; a[i] = Math.atan2(q[1] - p[1], q[0] - p[0]); }
  const psi = z.map((_, i) => closed ? turn(a[i % m] - a[(i - 1 + m) % m]) : i === 0 || i === n - 1 ? 0 : turn(a[i] - a[i - 1]));
  const M = z.map(() => Array(n).fill(0)), r = Array(n).fill(0);
  for (let k = 0; k < n; k++) {
    if (!closed && k === 0) { M[0][0] = M[0][1] = 1; r[0] = -psi[1]; continue; }
    if (!closed && k === n - 1) { M[k][k - 1] = M[k][k] = 1; continue; }
    const p = d[(k - 1 + m) % m], q = d[k % m], km = (k - 1 + n) % n, kp = (k + 1) % n;
    M[k][km] += 1 / p; M[k][k] += 2 / p + 2 / q; M[k][kp] += 1 / q; r[k] = -2 / p * psi[k] - psi[kp] / q;
  }
  const th = solve(M, r), out = [];
  for (let i = 0; i < m; i++) { const j = (i + 1) % n, p = P(i), q = P(i + 1), v = [q[0] - p[0], q[1] - p[1]], t = th[i], f = -psi[j] - th[j], u = rot(v, t, F(t, f)), w = rot(v, -f, F(f, t)); out.push([p, [p[0] + u[0], p[1] + u[1]], [q[0] - w[0], q[1] - w[1]], q]); }
  return out;
}
const bez = ([a, b, c, d], t) => { const u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; return [0, 1].map(i => a[i] * k[0] + b[i] * k[1] + c[i] * k[2] + d[i] * k[3]); };
export function curve(str, closed = true) {
  const K = []; let line = false;
  for (const t of str.trim().split(/\s+/)) { if (t === '-') { K.at(-1).c = line = true; continue; } const [x, y] = t.replace('!', '').split(',').map(Number); if (Number.isNaN(x + y)) throw Error('bad point ' + t); K.push({ p: [x, y], c: t.endsWith('!') || line }); line = false; }
  if (line) K[0].c = true;
  let segs = [];
  if (closed && !K.some(k => k.c)) segs = hobby(K.map(k => k.p), true);
  else { const s = closed ? K.findIndex(k => k.c) : 0, seq = closed ? [...K.slice(s), ...K.slice(0, s), K[s]] : K; let run = [seq[0].p]; for (let i = 1; i < seq.length; i++) { run.push(seq[i].p); if (seq[i].c || i === seq.length - 1) { segs.push(...hobby(run, false)); run = [seq[i].p]; } } }
  const out = []; for (const s of segs) for (let i = 0; i < 20; i++) out.push(bez(s, i / 20)); out.push(segs.at(-1)[3]); return out;
}
export class Die {
  a = new Uint8Array(N * N); m = p => p;
  /** the same strokes, moved: fn draws while every point goes through m */
  with(m, fn) { const o = this.m; this.m = p => o(m(p)); fn(this); this.m = o; }
  #fill(P, v) { const n = P.length; for (let j = 0; j < N; j++) { const y = (j + .5) / S, X = []; for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n]; if ((p[1] <= y) !== (q[1] <= y)) X.push([p[0] + (y - p[1]) / (q[1] - p[1]) * (q[0] - p[0]), q[1] > p[1] ? 1 : -1]); } X.sort((s, t) => s[0] - t[0]); let w = 0; for (let i = 0; i < X.length - 1; i++) { w += X[i][1]; if (w) for (let x = Math.max(0, Math.ceil(X[i][0] * S - .5)), e = Math.min(N - 1, X[i + 1][0] * S - .5); x <= e; x++) this.a[j * N + x] = v; } } }
  #disc(x, y, r, v) { const X = x * S - .5, Y = y * S - .5, R = r * S; for (let j = Math.max(0, Math.ceil(Y - R)); j <= Math.min(N - 1, Y + R); j++) { const h = Math.sqrt(R * R - (j - Y) ** 2); for (let i = Math.max(0, Math.ceil(X - h)); i <= Math.min(N - 1, X + h); i++) this.a[j * N + i] = v; } }
  #stroke(P, w, v) { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T = L.at(-1), g = k => w[Math.max(0, Math.min(w.length - 1, k))], W = s => { if (w.length < 2) return w[0]; const f = s / T * (w.length - 1), i = Math.min(w.length - 2, Math.floor(f)), u = f - i, [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return Math.max(0, .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3)); };
    for (let i = 1; i < P.length; i++) { const n = Math.max(1, Math.ceil((L[i] - L[i - 1]) * S * 1.5)); for (let k = 0; k <= n; k++) { const u = k / n; this.#disc(P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u, W(L[i - 1] + (L[i] - L[i - 1]) * u) / 2, v); } } }
  #p(s, c) { return (Array.isArray(s) ? s : curve(s, c)).map(this.m); }
  ink(s) { this.#fill(this.#p(s, true), 1); return this; }                                   // a black shape
  hole(s) { this.#fill(this.#p(s, true), 0); return this; }                                  // a shape cut out
  over(s, gap = 1.3) { const P = this.#p(s, true); this.#stroke([...P, P[0]], [2 * gap], 0); this.#fill(P, 1); return this; }   // a black shape in front: a gap all round it
  line(s, ...w) { this.#stroke(this.#p(s, false), w, 1); return this; }                      // a black line; widths along it
  cut(s, ...w) { this.#stroke(this.#p(s, false), w, 0); return this; }                       // a cut line
  limb(s, gap, ...w) { const P = this.#p(s, false); this.#stroke(P, w.map(x => x + 2 * gap), 0); this.#stroke(P, w, 1); return this; }   // a line in front, with a gap round it
  dot(x, y, r) { this.#disc(...this.m([x, y]), r, 1); return this; }
  pit(x, y, r) { this.#disc(...this.m([x, y]), r, 0); return this; }
  /** share of the disc of radius 21 that is black, and how far out the black goes */
  stat() { let n = 0, far = 0; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (this.a[j * N + i]) { n++; far = Math.max(far, Math.hypot((i + .5) / S - 24, (j + .5) / S - 24)); } return { black: Math.round(n / S / S / (Math.PI * 441) * 100), far: Math.round(far * 10) / 10 }; }
  loops() { const A = this.a, at = (x, y) => x < 0 || y < 0 || x >= N || y >= N ? 0 : A[y * N + x], E = new Map(), W = N + 1, add = (x, y, dx, dy) => { const k = y * W + x; E.has(k) ? E.get(k).push([dx, dy]) : E.set(k, [[dx, dy]]); };
    for (let y = 0; y <= N; y++) for (let x = 0; x <= N; x++) { const c = at(x, y), u = at(x, y - 1), l = at(x - 1, y); if (u !== c) c ? add(x, y, 1, 0) : add(x + 1, y, -1, 0); if (l !== c) l ? add(x, y, 0, 1) : add(x, y + 1, 0, -1); }
    const out = []; for (const [k0, l0] of E) while (l0.length) { const sx = k0 % W, sy = (k0 - sx) / W; let x = sx, y = sy, [dx, dy] = l0.pop(); const P = []; for (;;) { P.push([(x + dx / 2) / S, (y + dy / 2) / S]); x += dx; y += dy; if (x === sx && y === sy) break; const l = E.get(y * W + x); let i = l.length > 1 ? l.findIndex(e => e[0] === -dy && e[1] === dx) : 0; if (i < 0) i = 0; [[dx, dy]] = l.splice(i, 1); } out.push(P); }
    return out; }
  /** the finished glyph: the finest tracing that stays under max bytes */
  cast(max = 1500) { const L = this.loops().filter(l => l.length > 1.6 * S); let s; for (const tol of [.045, .06, .075, .09, .11, .14, .17, .2]) { s = `<path fill="currentColor" fill-rule="evenodd" d="${trace(L, tol)}"/>`; if (s.length <= max) break; } return s; }
}
// ---- tracing: corners, then cubic curves by least squares
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], len = a => Math.hypot(a[0], a[1]), unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const B = t => { const u = 1 - t; return [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; };
function lsq(p, u, t1, t2) { const n = p.length, a = p[0], d = p[n - 1], D = len(sub(d, a)) / 3, e = unit(sub(d, a)), C = [], def = [];
  if (t1) { C.push(b => [t1[0] * b[1], t1[1] * b[1]]); def.push(D); } else { C.push(b => [b[1], 0], b => [0, b[1]]); def.push(D * e[0], D * e[1]); }
  if (t2) { C.push(b => [t2[0] * b[2], t2[1] * b[2]]); def.push(D); } else { C.push(b => [b[2], 0], b => [0, b[2]]); def.push(-D * e[0], -D * e[1]); }
  const m = C.length, A = C.map(() => Array(m).fill(0)), r = Array(m).fill(0), k = 2e-4 * n; for (let i = 0; i < n; i++) { const b = B(u[i]), q = [0, 1].map(j => p[i][j] - a[j] * (b[0] + b[1]) - d[j] * (b[2] + b[3])), v = C.map(f => f(b)); for (let i2 = 0; i2 < m; i2++) { r[i2] += dot(v[i2], q); for (let j = 0; j < m; j++) A[i2][j] += dot(v[i2], v[j]); } }
  for (let i = 0; i < m; i++) { A[i][i] += k; r[i] += k * def[i]; } let s = solve(A, r); if (s.some(x => !Number.isFinite(x)) || (t1 && s[0] < .02) || (t2 && s[m - 1] < .02)) s = def;
  let i = 0; const h = t => t ? (i++, [t[0] * s[i - 1], t[1] * s[i - 1]]) : (i += 2, [s[i - 2], s[i - 1]]), h1 = h(t1), h2 = h(t2); return [a, [a[0] + h1[0], a[1] + h1[1]], [d[0] + h2[0], d[1] + h2[1]], d]; }
function fit(p, t1, t2, tol, out) { const n = p.length; if (n < 3) { const l = t => [p[0][0] + (p[n - 1][0] - p[0][0]) * t, p[0][1] + (p[n - 1][1] - p[0][1]) * t]; out.push([p[0], l(1 / 3), l(2 / 3), p[n - 1]]); return; }
  const u = [0]; for (let i = 1; i < n; i++) u.push(u[i - 1] + len(sub(p[i], p[i - 1]))); for (let i = 0; i < n; i++) u[i] /= u[n - 1] || 1; u[n - 1] = 1;
  let c, bad, at; for (let k = 0; k < 14; k++) { c = lsq(p, u, t1, t2); bad = 0; at = n >> 1; for (let i = 1; i < n - 1; i++) { const e = len(sub(bez(c, u[i]), p[i])); if (e > bad) { bad = e; at = i; } } if (bad < tol) { out.push(c); return; } if (bad > 14 * tol) break;
    for (let i = 1; i < n - 1; i++) { const t = u[i], v = 1 - t, q = sub(bez(c, t), p[i]), d1 = [0, 1].map(j => 3 * (v * v * (c[1][j] - c[0][j]) + 2 * v * t * (c[2][j] - c[1][j]) + t * t * (c[3][j] - c[2][j]))), d2 = [0, 1].map(j => 6 * (v * (c[2][j] - 2 * c[1][j] + c[0][j]) + t * (c[3][j] - 2 * c[2][j] + c[1][j]))), den = dot(d1, d1) + dot(q, d2); if (Math.abs(den) > 1e-9) u[i] = Math.min(1, Math.max(0, t - dot(q, d1) / den)); } }
  at = Math.max(1, Math.min(n - 2, at)); const w = Math.min(4, at, n - 1 - at), t = unit(sub(p[at - w], p[at + w])); fit(p.slice(0, at + 1), t1, t, tol, out); fit(p.slice(at), [-t[0], -t[1]], t2, tol, out); }
const T = v => Math.round(v * 10);
function trace(loops, tol) { let d = '', X = 0, Y = 0, last = '', prev = '', sx = 0, sy = 0;
  const put = (cmd, ...v) => { const same = cmd === last && cmd !== 'm'; if (!same) { d += cmd; prev = ''; } for (const n of v) { let t = String(Math.round(n) / 10).replace(/^(-?)0\./, '$1.'); if (t === '-0') t = '0'; if (prev && !(t[0] === '-' || (t[0] === '.' && prev.includes('.')))) d += ' '; d += t; prev = t; } last = cmd; };
  for (let L of loops) { const n0 = L.length, c = [0, 1].map(j => L.reduce((s, p) => s + p[j], 0) / n0), R = L.map(p => len(sub(p, c))), r = R.reduce((s, x) => s + x, 0) / n0;
    if (Math.max(...R) - Math.min(...R) < .16 + .04 * r && r < 5) { const q = Math.max(1, T(r)), x = T(c[0]) - q, y = T(c[1]); put('m', x - X, y - Y); put('a', q, q, 0, 10, 0, 2 * q, 0, q, q, 0, 10, 0, -2 * q, 0); d += 'z'; last = 'z'; X = x; Y = y; continue; }   // a round hole
    const g = i => L[(i + n0) % n0]; L = L.map((_, i) => [0, 1].map(j => (g(i - 2)[j] + 2 * g(i - 1)[j] + 3 * g(i)[j] + 2 * g(i + 1)[j] + g(i + 2)[j]) / 9));
    const Q = [L[0]]; let acc = 0; for (let i = 1; i <= n0; i++) { acc += len(sub(L[i % n0], L[i - 1])); if (acc >= .1) { Q.push(L[i % n0]); acc = 0; } } if (len(sub(Q.at(-1), Q[0])) < .06) Q.pop(); const n = Q.length, q = i => Q[(i % n + n) % n];
    const m = 4, ang = Q.map((_, i) => { const a = unit(sub(q(i), q(i - m))), b = unit(sub(q(i + m), q(i))); return Math.acos(Math.max(-1, Math.min(1, dot(a, b)))); }), cor = []; for (let i = 0; i < n; i++) { if (ang[i] < .75) continue; let top = true; for (let k = -m; k <= m; k++) if (k && (ang[(i + k + n) % n] > ang[i] || (ang[(i + k + n) % n] === ang[i] && k < 0))) top = false; if (top) cor.push(i); }
    const segs = []; if (!cor.length) { let s = 0; ang.forEach((a, i) => { if (a < ang[s]) s = i; }); const p = Array.from({ length: n + 1 }, (_, i) => q(s + i)), t = unit(sub(q(s + 3), q(s - 3))); fit(p, t, [-t[0], -t[1]], tol, segs); } else cor.forEach((c0, k) => { const c1 = k + 1 < cor.length ? cor[k + 1] : cor[0] + n; fit(Array.from({ length: c1 - c0 + 1 }, (_, i) => q(c0 + i)), null, null, tol, segs); });
    const P0 = segs[0][0]; put('m', T(P0[0]) - X, T(P0[1]) - Y); X = sx = T(P0[0]); Y = sy = T(P0[1]); let rx = 0, ry = 0, cub = false;
    for (const [a, b, e, f] of segs) { const x = T(f[0]), y = T(f[1]), D = unit(sub(f, a)), off = p => Math.abs((p[0] - a[0]) * D[1] - (p[1] - a[1]) * D[0]); if (x === X && y === Y) continue;
      if (off(b) < .07 && off(e) < .07) { cub = false; x === X ? put('v', y - Y) : y === Y ? put('h', x - X) : put('l', x - X, y - Y); }
      else if (len([f[0] - 3 * e[0] + 3 * b[0] - a[0], f[1] - 3 * e[1] + 3 * b[1] - a[1]]) < 1.3) { cub = false; put('q', T((3 * (b[0] + e[0]) - a[0] - f[0]) / 4) - X, T((3 * (b[1] + e[1]) - a[1] - f[1]) / 4) - Y, x - X, y - Y); }
      else { const bx = T(b[0]), by = T(b[1]), ex = T(e[0]), ey = T(e[1]); if (cub && Math.abs(bx - X - rx) <= 1 && Math.abs(by - Y - ry) <= 1) put('s', ex - X, ey - Y, x - X, y - Y); else put('c', bx - X, by - Y, ex - X, ey - Y, x - X, y - Y); rx = x - ex; ry = y - ey; cub = true; }
      X = x; Y = y; }
    d += 'z'; last = 'z'; X = sx; Y = sy; }
  return d.replace(/^m/, 'M'); }
