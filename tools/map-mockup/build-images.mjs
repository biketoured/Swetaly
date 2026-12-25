// Builds the pictures under the map: img/relief-*.webp (elevation, 250 m per pixel) and img/people-*.webp (population density, faded).
//   node tools/map-mockup/build-images.mjs <folder with the unpacked downloads>     (run build.mjs first)
// dem/ comes from get-elevation.mjs: Copernicus DEM GLO-90, tiles N35-N47, E005-E020 (tiles with only sea do not exist).
// Licence: free, worldwide, may be changed; the app must show the credit line in index.html word for word, and the no-liability sentence.
// WebP is made by Chrome (headless, own profile, closed by its own process id), since Node has no picture encoder.
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import http from 'node:http'; import os from 'node:os'; import { spawn } from 'node:child_process';
import { DL, file, dbf, shp, utm, X0, Y1, W, H, population, px } from './geo.mjs';
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', PX = 4, w = W * PX, h = H * PX; // 4 pixels per km
const t0 = performance.now(), say = m => console.log(`${((performance.now() - t0) / 1000).toFixed(1)} s  ${m}`);
const win = {}; new Function('window', fs.readFileSync(new URL('./map-data.js', import.meta.url), 'utf8'))(win); const M = win.ITALY;

// --- elevation: tiles in longitude/latitude, 600 x 600 per degree -> one grid in the map's own coordinates ---
const N = 600, LO0 = 5, LA1 = 48, COLS = 16, ROWS = 13, dem = new Int16Array(COLS * N * ROWS * N); // unit: 20 cm
let tiles = 0; for (const f of fs.readdirSync(path.join(DL, 'dem')).filter(f => f.endsWith('.tif'))) { const b = fs.readFileSync(path.join(DL, 'dem', f)), la = +f.slice(1, 3), lo = +f.slice(5, 8);
  let o = b.readUInt32LE(4), hit = null; while (o && o < b.length) { const c = b.readUInt16LE(o), t = {}; for (let i = 0; i < c; i++) { const e = o + 2 + i * 12, ty = b.readUInt16LE(e + 2); t[b.readUInt16LE(e)] = ty === 3 ? b.readUInt16LE(e + 8) : b.readUInt32LE(e + 8); } if (t[256] === N && t[257] === N) { hit = t; break; } o = b.readUInt32LE(o + 2 + c * 12); }
  if (!hit || hit[259] !== 8 || hit[317] !== 3) { console.error(`BLOCK: ${f} has no half-resolution copy in the expected form`); process.exit(1); }
  const tw = hit[322], raw = zlib.inflateSync(b.subarray(hit[324], hit[324] + hit[325])), R = tw * 4, row = Buffer.alloc(R), four = new Uint8Array(4), asFloat = new Float32Array(four.buffer), col0 = (lo - LO0) * N, row0 = (LA1 - 1 - la) * N; if (col0 < 0 || col0 >= COLS * N || row0 < 0 || row0 >= ROWS * N) continue;
  for (let y = 0; y < N; y++) { let p = 0; for (let i = 0; i < R; i++) row[i] = p = (raw[y * R + i] + p) & 255; for (let x = 0; x < N; x++) { four[0] = row[x + tw * 3]; four[1] = row[x + tw * 2]; four[2] = row[x + tw]; four[3] = row[x]; const v = asFloat[0]; dem[(row0 + y) * COLS * N + col0 + x] = Math.max(-400, Math.min(4900, v)) * 5; } } tiles++; }
if (tiles !== 163) { console.error(`BLOCK: ${tiles} elevation tiles, 163 expected; a missing one would silently become sea. Run get-elevation.mjs again`); process.exit(1); }
say(`elevation tiles read: ${tiles}`);
function lonlat(x, y) { // UTM 32N (metres) -> degrees
  const a = 6378137, e2 = .00669437999014, ep = e2 / (1 - e2), m = y / .9996, mu = m / (a * (1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256)), e1 = (1 - Math.sqrt(1 - e2)) / (1 + Math.sqrt(1 - e2));
  const f = mu + (3 * e1 / 2 - 27 * e1 ** 3 / 32) * Math.sin(2 * mu) + (21 * e1 ** 2 / 16 - 55 * e1 ** 4 / 32) * Math.sin(4 * mu) + 151 * e1 ** 3 / 96 * Math.sin(6 * mu), s = Math.sin(f), c = Math.cos(f), t = Math.tan(f) ** 2, C = ep * c * c, n = a / Math.sqrt(1 - e2 * s * s), r = a * (1 - e2) / (1 - e2 * s * s) ** 1.5, D = (x - 500000) / (n * .9996);
  return [9 + (D - (1 + 2 * t + C) * D ** 3 / 6 + (5 - 2 * C + 28 * t - 3 * C * C + 8 * ep + 24 * t * t) * D ** 5 / 120) / c * 180 / Math.PI, (f - n * Math.tan(f) / r * (D * D / 2 - (5 + 3 * t + 10 * C - 4 * C * C - 9 * ep) * D ** 4 / 24 + (61 + 90 * t + 298 * C + 45 * t * t - 252 * ep - 3 * C * C) * D ** 6 / 720)) * 180 / Math.PI]; }
{ const [lo, la] = lonlat(...utm(13.5, 42.5)); if (Math.hypot(lo - 13.5, la - 42.5) > 1e-6) { console.error('BLOCK: the projection does not invert'); process.exit(1); } }
const Z = new Float32Array(w * h), G = 20, gw = Math.ceil(w / G) + 1, gh = Math.ceil(h / G) + 1, ge = new Float64Array(gw * gh * 2);
for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const [lo, la] = lonlat((X0 + (i * G + .5) / PX) * 1000, (Y1 - (j * G + .5) / PX) * 1000); ge[(j * gw + i) * 2] = (lo - LO0) * N - .5; ge[(j * gw + i) * 2 + 1] = (LA1 - la) * N - .5; }
for (let y = 0; y < h; y++) { const j = Math.floor(y / G), v = y / G - j; for (let x = 0; x < w; x++) { const i = Math.floor(x / G), u = x / G - i, k = (j * gw + i) * 2, q = k + gw * 2; const at = o => (ge[k + o] * (1 - u) + ge[k + 2 + o] * u) * (1 - v) + (ge[q + o] * (1 - u) + ge[q + 2 + o] * u) * v;
  const sx = at(0), sy = at(1), ix = Math.floor(sx), iy = Math.floor(sy); if (ix < 0 || iy < 0 || ix >= COLS * N - 1 || iy >= ROWS * N - 1) continue; const a = sx - ix, b = sy - iy, p = iy * COLS * N + ix; Z[y * w + x] = ((dem[p] * (1 - a) + dem[p + 1] * a) * (1 - b) + (dem[p + COLS * N] * (1 - a) + dem[p + COLS * N + 1] * a) * b) / 5; } }
say('elevation grid ready');
// the summits must be where topo.json says, which also proves that picture and map line up
let off = 0; for (const p of M.topo.peaks) { let m = 0; for (let y = Math.round(p.y * PX) - 6; y <= p.y * PX + 6; y++) for (let x = Math.round(p.x * PX) - 6; x <= p.x * PX + 6; x++) m = Math.max(m, Z[y * w + x]); const diff = m - p.h; if (diff > 40 || diff < -.13 * p.h - 60) { console.error(`CHECK: ${p.name} is ${p.h} m in topo.json, ${Math.round(m)} m in the elevation data`); off++; } }
if (off) process.exit(1); say(`summits checked: ${M.topo.peaks.length}`);

// --- which pixels are land (the same outlines as the map), row by row ---
function fill(rings, W2, H2, sc, m = new Uint8Array(W2 * H2), value = 1) { // paints the inside of the rings into m, where m is still empty
  const rows = new Map(); for (const r of rings) for (let i = 0; i < r.length; i++) { let [x1, y1] = r[i], [x2, y2] = r[(i + 1) % r.length]; if (y1 === y2) continue; if (y1 > y2) [x1, y1, x2, y2] = [x2, y2, x1, y1];
    for (let y = Math.max(0, Math.ceil(y1 * sc - .5)); y < Math.min(H2, y2 * sc - .5); y++) (rows.get(y) ?? rows.set(y, []).get(y)).push((x1 + (x2 - x1) * ((y + .5) / sc - y1) / (y2 - y1)) * sc); }
  for (const [y, xs] of rows) { xs.sort((p, q) => p - q); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(0, Math.ceil(xs[i] - .5)), e = Math.min(W2, Math.ceil(xs[i + 1] - .5)); x < e; x++) m[y * W2 + x] ||= value; } return m; }
const ringsOf = p => p.split('Z').filter(Boolean).map(s => s.slice(1).split('L').map(q => q.split(' ').map(Number)));
const land = new Uint8Array(w * h); for (const r of M.regions) fill(ringsOf(r.d), w, h, PX, land, 1); for (const r of ringsOf(M.others)) fill([r], w, h, PX, land, 2); // 1 Italy, 2 neighbours
say('land outline ready');

// --- colours by height, shaded as if the sun stood in the north-west ---
const RAMP = [[-20, 158, 186, 136], [60, 178, 200, 146], [250, 205, 211, 158], [600, 226, 211, 160], [1100, 209, 178, 128], [1700, 180, 143, 105], [2300, 168, 146, 130], [2800, 205, 199, 194], [3300, 250, 250, 250], [5000, 255, 255, 255]];
const LUT = new Uint8Array(5100 * 3); for (let z = 0; z < 5100; z++) { const m = z - 100; let i = 0; while (i < RAMP.length - 2 && RAMP[i + 1][0] < m) i++; const a = RAMP[i], b = RAMP[i + 1], t = Math.max(0, Math.min(1, (m - a[0]) / (b[0] - a[0]))); for (let c = 0; c < 3; c++) LUT[z * 3 + c] = a[c + 1] + (b[c + 1] - a[c + 1]) * t; }
const rgba = Buffer.alloc(w * h * 4), sun = [[315, .6], [270, .2], [0, .2]].map(([az, k]) => [Math.sin(az * Math.PI / 180) * .7071, Math.cos(az * Math.PI / 180) * .7071, k]);
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!land[i]) continue; const xl = x ? i - 1 : i, xr = x < w - 1 ? i + 1 : i, yu = y ? i - w : i, yd = y < h - 1 ? i + w : i, gx = (Z[xr] - Z[xl]) / 500 * 2.6, gy = (Z[yd] - Z[yu]) / 500 * 2.6, l = Math.sqrt(1 + gx * gx + gy * gy);
  let s = 0; for (const [sx, sy, k] of sun) s += k * Math.max(0, (-gx * sx + gy * sy + .7071) / l); const f = .42 + .82 * s, o = i * 4, c = Math.round(Math.max(-99, Math.min(4990, Z[i]))) + 100, pale = land[i] === 2 ? .5 : 0; // neighbours are paler, so Italy stands out
  for (let q = 0; q < 3; q++) rgba[o + q] = Math.min(255, LUT[c * 3 + q] * f) * (1 - pale) + [236, 230, 214][q] * pale; rgba[o + 3] = 255; }
say('relief shaded');

// --- people per km², spread over each municipality and softened over a few km ---
const cd = dbf(file('2026', /Com01.*\.dbf$/)), cs = shp(file('2026', /Com01.*\.shp$/)), pop = population(cd), dens = new Float32Array(W * H), mask = new Float32Array(W * H);
cd.forEach((r, i) => { const v = pop.get(+r.PRO_COM) / (+r.Shape_Area / 1e6), rs = cs[i].map(q => q.map(px)), xs = rs.flat().map(p => p[0]), ys = rs.flat().map(p => p[1]), x0 = Math.floor(Math.min(...xs)), y0 = Math.floor(Math.min(...ys)), ww = Math.ceil(Math.max(...xs)) - x0 + 1, hh = Math.ceil(Math.max(...ys)) - y0 + 1;
  const m = fill(rs.map(q => q.map(([x, y]) => [x - x0, y - y0])), ww, hh, 1); for (let y = 0; y < hh; y++) for (let x = 0; x < ww; x++) if (m[y * ww + x] && x + x0 >= 0 && x + x0 < W && y + y0 >= 0 && y + y0 < H) { dens[(y + y0) * W + x + x0] = v; mask[(y + y0) * W + x + x0] = 1; } });
const total = dens.reduce((a, b) => a + b, 0); if (Math.abs(total / [...pop.values()].reduce((a, b) => a + b, 0) - 1) > .02) { console.error('BLOCK: people lost when spreading the population', total); process.exit(1); }
const blur = a => { for (let n = 0; n < 3; n++) for (const [L, S, step, jump] of [[W, H, 1, W], [H, W, W, 1]]) for (let s = 0; s < S; s++) { const line = new Float32Array(L); for (let i = 0; i < L; i++) line[i] = a[s * jump + i * step]; let sum = 0; const R = 2; for (let i = -R; i < L; i++) { if (i + R < L) sum += line[i + R]; if (i - R - 1 >= 0) sum -= line[i - R - 1]; if (i >= 0) a[s * jump + i * step] = sum / (2 * R + 1); } } return a; };
blur(dens); blur(mask); const people = {}; for (const [name, c] of [['light', [166, 50, 28]], ['dark', [255, 196, 92]]]) { const b = people[name] = Buffer.alloc(W * H * 4); for (let i = 0; i < W * H; i++) { if (mask[i] < .02) continue; const v = dens[i] / mask[i], a = Math.max(0, Math.min(1, Math.log(v / 25) / Math.log(4000 / 25))); b[i * 4] = c[0]; b[i * 4 + 1] = c[1]; b[i * 4 + 2] = c[2]; b[i * 4 + 3] = Math.round(225 * a ** 1.15); } }
say(`population spread: ${Math.round(total / 1e5) / 10} million`);

// --- to WebP through Chrome. Tiles overlap by one pixel, so no seams show ---
const OUT = new URL('./img/', import.meta.url); fs.mkdirSync(OUT, { recursive: true }); const jobs = [], TW = w / 4, TH = h / 5;
const crop = (x0, y0, cw, ch) => { const b = Buffer.alloc(cw * ch * 4); for (let y = 0; y < ch; y++) rgba.copy(b, y * cw * 4, ((y0 + y) * w + x0) * 4, ((y0 + y) * w + x0 + cw) * 4); return b; };
for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) { const cw = Math.min(TW + 1, w - c * TW), ch = Math.min(TH + 1, h - r * TH); jobs.push({ name: `relief-${r}${c}`, w: cw, h: ch, q: .8, data: () => crop(c * TW, r * TH, cw, ch) }); }
const small = Buffer.alloc(W * H * 4 * 4), sw = W * 2, sh = H * 2; for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) { const o = (y * sw + x) * 4; let n = 0; const s = [0, 0, 0]; for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const i = ((y * 2 + dy) * w + x * 2 + dx) * 4; if (rgba[i + 3]) { n++; for (let q = 0; q < 3; q++) s[q] += rgba[i + q]; } } if (n) { for (let q = 0; q < 3; q++) small[o + q] = s[q] / n; small[o + 3] = 255 * n / 4; } }
jobs.push({ name: 'relief', w: sw, h: sh, q: .8, data: () => small }); for (const k in people) jobs.push({ name: `people-${k}`, w: W, h: H, q: .75, data: () => people[k] });
const page = `<script>(async()=>{for(const j of ${JSON.stringify(jobs.map(({ name, w, h, q }) => ({ name, w, h, q })))}){const d=new Uint8ClampedArray(await(await fetch('/raw/'+j.name)).arrayBuffer()),c=document.createElement('canvas');c.width=j.w;c.height=j.h;c.getContext('2d').putImageData(new ImageData(d,j.w,j.h),0,0);const b=await new Promise(r=>c.toBlob(r,'image/webp',j.q));await fetch('/out/'+j.name,{method:'POST',body:b})}await fetch('/done',{method:'POST'})})()</script>`;
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'map-chrome-')); let chrome, bytes = 0, n = 0;
await new Promise((ok, no) => { const timer = setTimeout(() => no(new Error('Chrome gave no answer in 90 s')), 90000);
  const srv = http.createServer((q, a) => { const [, kind, name] = q.url.split('/'), j = jobs.find(x => x.name === name); if (kind === 'raw' && j) return a.end(j.data()); if (q.method === 'POST') { const parts = []; q.on('data', p => parts.push(p)).on('end', () => { a.end(); if (kind === 'done') { clearTimeout(timer); srv.close(); srv.closeAllConnections(); return ok(); } const b = Buffer.concat(parts); if (!j || b.subarray(8, 12).toString() !== 'WEBP') return no(new Error('not WebP: ' + name)); fs.writeFileSync(new URL(`${name}.webp`, OUT), b); bytes += b.length; n++; }); return; } a.setHeader('content-type', 'text/html'); a.end(page); });
  srv.listen(0, '127.0.0.1', () => { chrome = spawn(CHROME, ['--headless=new', `--user-data-dir=${prof}`, '--no-first-run', `http://127.0.0.1:${srv.address().port}/`], { stdio: 'ignore' }); chrome.on('error', no); }); }).finally(() => chrome?.kill());
if (n !== jobs.length) { console.error(`BLOCK: ${n} of ${jobs.length} pictures`); process.exit(1); } await new Promise(r => setTimeout(r, 500)); try { fs.rmSync(prof, { recursive: true, force: true }); } catch { /* Windows may still hold the folder */ }
say(`${n} pictures, ${(bytes / 1e6).toFixed(1)} MB: ` + ['relief', 'people-light', 'people-dark'].map(f => `${f} ${Math.round(fs.statSync(new URL(`${f}.webp`, OUT)).size / 1024)} KB`).join(', '));
