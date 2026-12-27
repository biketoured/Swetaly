// Reads the 90 m heights already on disk (../../dem90, read only, never the network). Where the full level is cut off, the 180 m level is used.
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
const DIR = path.join(import.meta.dirname, '../../../dem90'), tiles = new Map();
function level(b, o) { const n = b.readUInt16LE(o), t = {}; for (let i = 0; i < n; i++) { const e = o + 2 + i * 12, id = b.readUInt16LE(e), ty = b.readUInt16LE(e + 2), c = b.readUInt32LE(e + 4), sz = ty === 3 ? 2 : 4, at = c * sz <= 4 ? e + 8 : b.readUInt32LE(e + 8); if (ty === 3 || ty === 4) t[id] = Array.from({ length: c }, (_, j) => ty === 3 ? b.readUInt16LE(at + j * 2) : b.readUInt32LE(at + j * 4)); } return { t, next: b.readUInt32LE(o + 2 + n * 12) }; }
function tile(la, lo) { const k = `N${la}_E${String(lo).padStart(3, '0')}`; if (tiles.has(k)) return tiles.get(k); const f = path.join(DIR, k + '.tif'); let out = null;
  if (fs.existsSync(f)) { const b = fs.readFileSync(f); let o = b.readUInt32LE(4); while (o) { const { t, next } = level(b, o); o = next; if (t[324][0] + t[325][0] > b.length) continue; const w = t[256][0], h = t[257][0], tw = t[322][0], raw = zlib.inflateSync(b.subarray(t[324][0], t[324][0] + t[325][0])), R = tw * 4, z = new Float32Array(w * h), four = new Uint8Array(4), fl = new Float32Array(four.buffer), row = Buffer.alloc(R);
      for (let y = 0; y < h; y++) { let v = 0; for (let x = 0; x < R; x++) row[x] = v = (raw[y * R + x] + v) & 255; for (let x = 0; x < w; x++) { four[0] = row[x + tw * 3]; four[1] = row[x + tw * 2]; four[2] = row[x + tw]; four[3] = row[x]; z[y * w + x] = fl[0]; } } out = { w, h, z }; break; } }
  tiles.set(k, out); return out; }
/** height at a point, m (0 = sea or no tile) */
export function at(la, lo) { const A = Math.floor(la), O = Math.floor(lo), t = tile(A, O); if (!t) return 0; const x = Math.min(t.w - 1, Math.floor((lo - O) * t.w)), y = Math.min(t.h - 1, Math.floor((A + 1 - la) * t.h)); return t.z[y * t.w + x]; }
/** like the shared grid(): north row first, N cells per degree */
export function grid(la0, la1, lo0, lo1, N = 1200) { const w = Math.round((lo1 - lo0) * N), h = Math.round((la1 - la0) * N), z = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) z[y * w + x] = at(la1 - (y + .5) / N, lo0 + (x + .5) / N); return { w, h, z, N, la1, lo0 }; }
