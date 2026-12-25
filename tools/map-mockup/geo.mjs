// Shared by build.mjs and build-images.mjs: reading the downloads (shapefiles) and the map's coordinates.
import fs from 'node:fs'; import path from 'node:path';
export { utm, px, X0, Y1, W, H, SWEDEN, sweden } from '../../scripts/lib/map-frame.mjs';
export const DL = process.argv[2]; if (!DL) { console.error('Usage: node <script> <folder with the unpacked downloads>'); process.exit(1); }
export const file = (dir, re) => { const all = fs.existsSync(path.join(DL, dir)) ? fs.readdirSync(path.join(DL, dir), { recursive: true }).map(String).filter(f => re.test(f)) : [];
  if (all.length !== 1) { console.error(`BLOCK: expected one file ${re} in ${path.join(DL, dir)}, found ${all.length}`); process.exit(1); } return path.join(DL, dir, all[0]); };

const td = new TextDecoder('utf-8');
export function dbf(f) { const b = fs.readFileSync(f), n = b.readUInt32LE(4), h = b.readUInt16LE(8), r = b.readUInt16LE(10), fl = [];
  for (let o = 32; b[o] !== 13; o += 32) fl.push([td.decode(b.subarray(o, o + 11)).replace(/\0.*/s, ''), b[o + 16]]);
  return Array.from({ length: n }, (_, i) => { let o = h + i * r + 1; const e = {}; for (const [k, l] of fl) { e[k] = td.decode(b.subarray(o, o + l)).replace(/\0/g, '').trim(); o += l; } return e; }); }
export function shp(f) { const b = fs.readFileSync(f), out = []; let o = 100;
  while (o < b.length) { const len = b.readInt32BE(o + 4) * 2, p = o + 8, type = b.readInt32LE(p); o += 8 + len; if (!type) { out.push([]); continue; }
    const np = b.readInt32LE(p + 36), nv = b.readInt32LE(p + 40), parts = []; for (let i = 0; i < np; i++) parts.push(b.readInt32LE(p + 44 + i * 4)); parts.push(nv);
    const v = p + 44 + np * 4; out.push(parts.slice(0, -1).map((s, i) => { const r = []; for (let j = s; j < parts[i + 1]; j++) r.push([b.readDoubleLE(v + j * 16), b.readDoubleLE(v + j * 16 + 8)]); return r; })); }
  return out; }

export const num = v => String(Math.round(v * 10) / 10);
export const d = (pts, close) => { let s = '', last = ''; for (const p of pts) { const q = num(p[0]) + ' ' + num(p[1]); if (q !== last) s += (s ? 'L' : 'M') + q; last = q; } return s + (close ? 'Z' : ''); };
export const area = r => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };


// residents by municipality (ISTAT). The codes of Sardinia's 377 municipalities differ between the two files (new provinces), so those are matched by name.
export function population(cd) { const byCode = new Map(); for (const l of fs.readFileSync(file('pop', /\.csv$/), 'utf8').split(/\r?\n/)) { const c = l.split(';'); if (c[2] === '999') byCode.set(+c[0].replace(/"/g, ''), [c[1].slice(1, -1).replace(/""/g, '"'), +c.at(-1)]); }
  const plain = n => n.split('/')[0].normalize('NFD').replace(/[^a-z]/gi, '').toLowerCase(), pop = new Map(), rest = []; for (const r of cd) { const h = byCode.get(+r.PRO_COM); if (h) { pop.set(+r.PRO_COM, h[1]); byCode.delete(+r.PRO_COM); } else rest.push(r); }
  const left = new Map(); for (const [n, p] of byCode.values()) left.set(plain(n), left.has(plain(n)) ? NaN : p); const missing = rest.filter(r => !(left.get(plain(r.COMUNE)) >= 0));
  for (const r of rest) pop.set(+r.PRO_COM, left.get(plain(r.COMUNE))); const sum = [...pop.values()].reduce((a, b) => a + b, 0);
  if (missing.length || !(sum > 55e6 && sum < 62e6)) { console.error(`BLOCK: population ${sum}, ${missing.length} municipalities without a figure: ${missing.slice(0, 5).map(r => r.COMUNE).join(', ')}`); process.exit(1); }
  if (rest.length) console.log(`Population: ${rest.length} municipalities matched by name (region ${[...new Set(rest.map(r => r.COD_REG))].join(', ')}).`); return pop; }
