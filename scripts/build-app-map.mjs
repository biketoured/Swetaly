// Builds the app's map files from the map and emblem mockups' data:
//   app/src/ui/map/italy.json    regions, neighbours, lakes, rivers, towns and the small Sweden box
//   app/src/ui/map/emblems.json  the 20 regions' emblems and Hotel Amor's, as SVG text
// Run it after tools/map-mockup/build.mjs or a change in tools/emblem-mockup/emblems.js:  node scripts/build-app-map.mjs
// How it fails: a missing file or emblem stops it and the old files stay.
import { readFileSync, writeFileSync, renameSync } from 'node:fs';
const at = f => new URL(`../${f}`, import.meta.url);
const load = f => { const w = {}; new Function('window', readFileSync(at(f), 'utf8'))(w); return w; };
const M = load('tools/map-mockup/map-data.js').ITALY, E = load('tools/emblem-mockup/emblems.js').EMBLEMS;

// neighbours never share a colour (0–4)
const tint = {};
for (const r of [...M.regions].sort((a, b) => b.nb.length - a.nb.length)) { const taken = r.nb.map(n => tint[n]); tint[r.id] = [0, 1, 2, 3, 4].map(i => (i + r.id) % 5).find(i => !taken.includes(i)); }
if (M.regions.length !== 20 || Object.values(tint).some(t => t === undefined)) { console.error('✗ expected 20 regions, each with a colour of its own'); process.exit(1); }
const EMBLEM = { 1: 'piemonte', 2: 'aosta', 3: 'lombardia', 4: 'trentino', 5: 'veneto', 6: 'friuli', 7: 'liguria', 8: 'emilia', 9: 'toscana', 10: 'umbria', 11: 'marche', 12: 'lazio', 13: 'abruzzo', 14: 'molise', 15: 'campania', 16: 'puglia', 17: 'basilicata', 18: 'calabria', 19: 'sicilia', 20: 'sardegna' };
const emblems = {};
for (const id of [...Object.values(EMBLEM), 'hotel']) { const e = E.find(x => x.id === id); if (!e || /NaN|undefined|<script/i.test(e.svg)) { console.error(`✗ emblem "${id}" is missing or broken`); process.exit(1); } emblems[id] = e.svg.replace(/^<svg[^>]*>|<\/svg>$/g, ''); }

const italy = {
  box: M.box, others: M.others, lakes: M.lakes.map(l => l.d), rivers: M.rivers.map(r => ({ d: r.d, w: r.rank < 7 ? 1.3 : .8 })), sweden: { x: M.sweden.x, y: M.sweden.y, w: M.sweden.w, h: M.sweden.h, d: M.sweden.d },
  regions: M.regions.map(r => ({ id: r.id, name: r.name, km2: r.istat, pop: r.pop, tint: tint[r.id], emblem: EMBLEM[r.id], c: r.c, b: r.b, d: r.d })),
  towns: M.cities.map(c => ({ name: c.name, pop: c.pop, x: c.x, y: c.y, region: c.region, ...(c.capital ? { capital: true } : {}) })),
};
for (const [name, data] of [['italy', italy], ['emblems', emblems]]) { const file = at(`app/src/ui/map/${name}.json`), tmp = at(`app/src/ui/map/${name}.json.tmp`), text = JSON.stringify(data); writeFileSync(tmp, text); renameSync(tmp, file); console.log(`✓ app/src/ui/map/${name}.json, ${Math.round(text.length / 1024)} KB`); }
