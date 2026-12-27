// What Natural Earth has for Greece: names, how detailed, which islands
import fs from 'node:fs'; import { px } from './geo.mjs';
const D = import.meta.dirname + '/ne/a1/ne_10m_admin_1_states_provinces', td = new TextDecoder();
const b = fs.readFileSync(D + '.dbf'), n = b.readUInt32LE(4), h = b.readUInt16LE(8), r = b.readUInt16LE(10), fl = []; for (let o = 32; b[o] !== 13; o += 32) fl.push([td.decode(b.subarray(o, o + 11)).replace(/\0.*/s, ''), b[o + 16]]);
const rows = Array.from({ length: n }, (_, i) => { let o = h + i * r + 1; const e = {}; for (const [k, l] of fl) { if (['name', 'name_el', 'name_sv', 'adm0_a3', 'region', 'type_en', 'gn_name'].includes(k)) e[k] = td.decode(b.subarray(o, o + l)).replace(/\0/g, '').trim(); o += l; } return e; });
const s = fs.readFileSync(D + '.shp'); let o = 100, i = 0; const out = [];
while (o < s.length) { const len = s.readInt32BE(o + 4) * 2, p = o + 8, type = s.readInt32LE(p); o += 8 + len; const row = rows[i++]; if (!type || !['GRC', 'TUR', 'ALB', 'MKD', 'BGR', 'ITA'].includes(row.adm0_a3)) continue;
  const np = s.readInt32LE(p + 36), nv = s.readInt32LE(p + 40), parts = []; for (let j = 0; j < np; j++) parts.push(s.readInt32LE(p + 44 + j * 4)); parts.push(nv); const v = p + 44 + np * 4; const rings = parts.slice(0, -1).map((a, j) => { const q = []; for (let k = a; k < parts[j + 1]; k++) q.push([s.readDoubleLE(v + k * 16 + 8), s.readDoubleLE(v + k * 16)]); return q; });
  out.push({ ...row, rings }); }
fs.writeFileSync(import.meta.dirname + '/ne/around.json', JSON.stringify(out));
for (const x of out.filter(x => x.adm0_a3 === 'GRC')) console.log(x.name, '|', x.name_el, '|', x.name_sv, '|', x.type_en, '| rings', x.rings.length, 'points', x.rings.flat().length);
console.log(out.length, 'areas in all; corners of the map:', [[41.75, 26.3], [39.85, 19.39], [34.80, 24.1], [36.4, 28.24], [36.145, 29.585]].map(([a, b]) => px(a, b).map(Math.round).join(',')).join(' | '));
