// The hundred real islands in route order, from the coordinator's 30 m code with my fixed heights (island-fixed.mjs → fixed.json), on my 200 canvas → hundred.json
import fs from 'node:fs'; import { ROUTE } from '../route.mjs';
const D = import.meta.dirname, F = JSON.parse(fs.readFileSync(D + '/fixed.json', 'utf8')), half = d => d.replace(/-?\d+(\.\d+)?/g, n => String(+(n / 2).toFixed(1)));
export const one = (r, o) => ({ id: r.id, n: r.n, el: r.el, sea: r.sea, name: r.el.split(' ').slice(1).join(' '), coast: half(o.coast), near: half(o.near), layers: o.bands.map((d, i) => ({ i: i + 1, d: half(d) })).filter(l => l.d), km: o.km, top: o.top, c: o.c, shape: o.shape, km2: o.km2 });
fs.writeFileSync(D + '/hundred.json', JSON.stringify(ROUTE.map(r => one(r, F[r.id])))); console.log('hundred.json written');
