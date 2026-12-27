// Heights for a small area from Copernicus DEM GLO-30 (30 m), read piece by piece from the public store and kept on disk.
import { cover } from './wc.mjs';
// grid(la0, la1, lo0, lo1) → { w, h, z: Float32Array (north row first), la1, lo0, step } ; sea = 0
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
const DIR = path.join(import.meta.dirname, 'dem30'), HOST = 'https://copernicus-dem-30m.s3.amazonaws.com';
const range = async (url, a, b) => { for (let t = 1; ; t++) try { const r = await fetch(url, { headers: { Range: `bytes=${a}-${b}` }, signal: AbortSignal.timeout(60000) }); if (r.status === 404 || r.status === 403) return null; if (r.status !== 206) throw new Error('answer ' + r.status); return Buffer.from(await r.arrayBuffer()); } catch (e) { if (t === 4) throw e; await new Promise(q => setTimeout(q, 600 * t)); } };
const heads = new Map();
async function head(la, lo) { // the first directory of the file: size and where each piece lies
  const k = `N${la}_00_E${String(lo).padStart(3, '0')}_00`; if (heads.has(k)) return heads.get(k);
  const name = `Copernicus_DSM_COG_10_${k}_DEM`, url = `${HOST}/${name}/${name}.tif`, cache = path.join(DIR, k + '.head.json');
  let h; if (fs.existsSync(cache)) h = JSON.parse(fs.readFileSync(cache, 'utf8')); else { const b = await range(url, 0, 65535); if (!b) h = { none: true }; else { const o = b.readUInt32LE(4), n = b.readUInt16LE(o), t = {};
    for (let i = 0; i < n; i++) { const e = o + 2 + i * 12, id = b.readUInt16LE(e), ty = b.readUInt16LE(e + 2), c = b.readUInt32LE(e + 4), sz = ty === 3 ? 2 : 4, at = c * sz <= 4 ? e + 8 : b.readUInt32LE(e + 8); if (ty === 3 || ty === 4) t[id] = Array.from({ length: c }, (_, j) => ty === 3 ? b.readUInt16LE(at + j * 2) : b.readUInt32LE(at + j * 4)); }
    if (t[259][0] !== 8 || t[317][0] !== 3) throw new Error('unexpected form in ' + k); h = { w: t[256][0], h: t[257][0], tw: t[322][0], th: t[323][0], off: t[324], len: t[325], url }; } fs.writeFileSync(cache, JSON.stringify(h)); }
  heads.set(k, h); return h; }
const pieces = new Map();
async function piece(la, lo, h, i) { const k = `N${la}E${lo}-${i}`; if (pieces.has(k)) return pieces.get(k); const p = (async () => { const f = path.join(DIR, k + '.z'); if (!fs.existsSync(f)) { const b = await range(h.url, h.off[i], h.off[i] + h.len[i] - 1); fs.writeFileSync(f + '.part', b); fs.renameSync(f + '.part', f); }
  const raw = zlib.inflateSync(fs.readFileSync(f)), R = h.tw * 4, out = new Float32Array(h.tw * h.th), four = new Uint8Array(4), fl = new Float32Array(four.buffer), row = Buffer.alloc(R);
  for (let y = 0; y < h.th; y++) { let v = 0; for (let x = 0; x < R; x++) row[x] = v = (raw[y * R + x] + v) & 255; for (let x = 0; x < h.tw; x++) { four[0] = row[x + h.tw * 3]; four[1] = row[x + h.tw * 2]; four[2] = row[x + h.tw]; four[3] = row[x]; out[y * h.tw + x] = fl[0]; } } return out; })(); pieces.set(k, p); return p; }
let srtm, cov; const srtmAt = (la, lo) => { srtm ??= zlib.gunzipSync(fs.readFileSync(path.join(DIR, 'N37E025.hgt.gz'))); const v = srtm.readInt16BE((Math.round((38 - la) * 3600) * 3601 + Math.round((lo - 25) * 3600)) * 2); return v > 0 ? v : 0; };
export async function grid(la0, la1, lo0, lo1) { const N = 3600, w = Math.round((lo1 - lo0) * N), H = Math.round((la1 - la0) * N), z = new Float32Array(w * H), need = [];
  for (let la = Math.floor(la0); la < la1; la++) for (let lo = Math.floor(lo0); lo < lo1; lo++) need.push([la, lo]);
  for (const [la, lo] of need) { const h = await head(la, lo); if (h.none) continue; const cols = Math.ceil(h.w / h.tw), c0 = Math.max(0, Math.floor((lo0 - lo) * N)), c1 = Math.min(N, Math.ceil((lo1 - lo) * N)), r0 = Math.max(0, Math.floor((la + 1 - la1) * N)), r1 = Math.min(N, Math.ceil((la + 1 - la0) * N)), jobs = [];
    for (let ty = Math.floor(r0 / h.th); ty * h.th < r1; ty++) for (let tx = Math.floor(c0 / h.tw); tx * h.tw < c1; tx++) jobs.push(piece(la, lo, h, ty * cols + tx).then(d => { for (let y = Math.max(r0, ty * h.th); y < Math.min(r1, (ty + 1) * h.th); y++) for (let x = Math.max(c0, tx * h.tw); x < Math.min(c1, (tx + 1) * h.tw); x++) { const X = Math.round((lo - lo0) * N) + x, Y = Math.round((la1 - la - 1) * N) + y; if (X >= 0 && Y >= 0 && X < w && Y < H) z[Y * w + X] = d[(y - ty * h.th) * h.tw + x - tx * h.tw]; } }));
    await Promise.all(jobs); }
  for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) { const la = la1 - (y + .5) / N, lo = lo0 + (x + .5) / N; if (la > 37.075 && la < 37.135 && lo > 25.765 && lo < 25.86) { cov ??= await cover(37.07, 37.14, 25.76, 25.87); const v = cov.z[Math.floor((cov.la1 - la) * 12000) * cov.w + Math.floor((lo - cov.lo0) * 12000)]; z[y * w + x] = v === 80 || v === 0 ? 0 : Math.max(1, srtmAt(la, lo)); } }
  return { w, h: H, z, la1, lo0, step: 1 / N }; }
