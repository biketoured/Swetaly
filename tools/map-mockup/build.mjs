// Builds map-data.js: Italy with its 20 regions as SVG paths, from open data. No packages, no network.
//   node tools/map-mockup/build.mjs <folder with the unpacked downloads>
// The folder holds (unzip each into its own folder):
//   2026/       https://www.istat.it/storage/cartografia/confini_amministrativi/generalizzati/2026/Limiti01012026_g.zip  (ISTAT, CC BY 4.0: credit, link, "changed")
//   countries/  https://naciscdn.org/naturalearth/10m/cultural/ne_10m_admin_0_countries.zip            (Natural Earth, public domain)
//   lakes/      https://naciscdn.org/naturalearth/10m/physical/ne_10m_lakes.zip                        (Natural Earth, public domain)
//   rivers/     https://naciscdn.org/naturalearth/10m/physical/ne_10m_rivers_lake_centerlines.zip      (Natural Earth, public domain)
//   roads/      https://naciscdn.org/naturalearth/10m/cultural/ne_10m_roads.zip                        (Natural Earth, public domain)
//   pop/        https://demo.istat.it/data/posas/POSAS_2026_it_Comuni.zip  (ISTAT, residents by municipality 1 January 2026, CC BY 4.0)
//   dem/        elevation tiles, only for build-images.mjs (see there)
// Not used: Natural Earth's *_europe supplements (EU source with narrower terms).
// Everything is in UTM zone 32N, as ISTAT delivers it; 1 map unit = 1 km, so a relief image can be laid under it later.
import fs from 'node:fs';
import { DL, file, dbf, shp, utm, X0, Y1, W, H, population, SWEDEN, sweden, px, num, d, area } from './geo.mjs';

// Visvalingam: drops the points that matter least (triangle area in km²); the end points stay
function simplify(pts, tol, min = 2) { const n = pts.length, prev = pts.map((_, i) => i - 1), next = pts.map((_, i) => i + 1), dead = new Uint8Array(n); let left = n;
  const tri = i => { const a = pts[prev[i]], b = pts[i], c = pts[next[i]]; return Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2; };
  const heap = []; const up = e => { let i = heap.push(e) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const t = heap[0], e = heap.pop(); if (heap.length) { heap[0] = e; let i = 0; for (;;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < heap.length && heap[c][0] < heap[m][0]) m = c; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return t; };
  const cur = new Float64Array(n); for (let i = 1; i < n - 1; i++) up([cur[i] = tri(i), i]);
  while (heap.length && left > min) { const [a, i] = pop(); if (dead[i] || a !== cur[i]) continue; if (a > tol) break; dead[i] = 1; left--; next[prev[i]] = next[i]; prev[next[i]] = prev[i];
    for (const j of [prev[i], next[i]]) if (j > 0 && j < n - 1) up([cur[j] = Math.max(a, tri(j)), j]); }
  return pts.filter((_, i) => !dead[i]); }

// --- regions: one shared set of border lines (arcs), so neighbours always meet exactly ---
const provs = dbf(file('2026', /ProvCM.*\.dbf$/)), provShapes = shp(file('2026', /ProvCM.*\.shp$/)), regs = dbf(file('2026', /Reg.*\.dbf$/));
const key = p => Math.round(p[0]) + ',' + Math.round(p[1]);
const rings = []; provShapes.forEach((rs, i) => rs.forEach(r => { const pts = []; for (const p of r) if (!pts.length || key(p) !== key(pts.at(-1))) pts.push(p); if (key(pts[0]) === key(pts.at(-1))) pts.pop(); if (pts.length > 2) rings.push({ prov: i, reg: +provs[i].COD_REG, pts }); }));
const nb = new Map(); for (const { pts } of rings) pts.forEach((p, i) => { const k = key(p), a = key(pts[(i + pts.length - 1) % pts.length]), b = key(pts[(i + 1) % pts.length]); (nb.get(k) ?? nb.set(k, new Set()).get(k)).add(a).add(b); });
const node = p => nb.get(key(p)).size > 2;
const arcs = new Map(); // id -> {pts, regs, provs}
for (const r of rings) { const n = r.pts.length; let s = r.pts.findIndex(node); if (s < 0) s = r.pts.reduce((m, p, i) => key(p) < key(r.pts[m]) ? i : m, 0); /* a town wholly inside another province: both copies of its border must start at the same point */ let run = [r.pts[s]];
  for (let i = 1; i <= n; i++) { const p = r.pts[(s + i) % n]; run.push(p); if (i === n || node(p)) { const a = run.map(key), f = a.join(';'), b = a.slice().reverse().join(';'), id = f < b ? f : b;
    const arc = arcs.get(id) ?? arcs.set(id, { pts: f < b ? run : run.slice().reverse(), uses: [] }).get(id); arc.uses.push(r); (r.arcs ??= []).push([arc, f < b]); run = [p]; } } }
for (const a of arcs.values()) { const km = a.pts.map(px), closed = key(a.pts[0]) === key(a.pts.at(-1)); a.s = simplify(km, .6, closed ? 5 : 2); }
let kept = 0, dropped = []; const holes = [];
const regions = regs.map(r => { const id = +r.COD_REG, own = rings.filter(x => x.reg === id);
  // outer line of a region: the arcs that only this region uses, or that it shares with another region
  const use = []; for (const ring of own) for (const [arc, fwd] of ring.arcs) if (!(arc.uses.length === 2 && arc.uses.every(u => u.reg === id))) use.push(fwd ? arc.s : arc.s.slice().reverse());
  const k = p => num(p[0]) + ' ' + num(p[1]), start = new Map(); for (const a of use) (start.get(k(a[0])) ?? start.set(k(a[0]), []).get(k(a[0]))).push(a);
  const loops = []; const used = new Set(); for (const a of use) { if (used.has(a)) continue; used.add(a); let loop = a.slice(); while (k(loop[0]) !== k(loop.at(-1))) { const nx = (start.get(k(loop.at(-1))) || []).find(x => !used.has(x)); if (!nx) throw new Error(`BLOCK: open border in ${r.DEN_REG}`); used.add(nx); loop = loop.concat(nx.slice(1)); } loops.push(loop); }
  const big = loops.filter(l => Math.abs(area(l)) > 1.5); kept += big.length; dropped.push(...loops.filter(l => !big.includes(l)).map(l => Math.abs(area(l))));
  const lead = big.reduce((m, l) => Math.abs(area(l)) > Math.abs(area(m)) ? l : m); for (const l of big) if (area(l) * area(lead) < 0) holes.push([r.DEN_REG, Math.abs(area(l))]);
  const main = big.reduce((m, l) => Math.abs(area(l)) > Math.abs(area(m)) ? l : m); let cx = 0, cy = 0, A = 0; main.forEach((p, i) => { const q = main[(i + 1) % main.length], c = p[0] * q[1] - q[0] * p[1]; A += c; cx += (p[0] + q[0]) * c; cy += (p[1] + q[1]) * c; });
  return { id, name: r.DEN_REG.split('/')[0], areas: big.map(l => Math.abs(area(l))), km2: Math.round(big.reduce((s, l) => s + Math.abs(area(l)), 0)), istat: Math.round(+r.Shape_Area / 1e6), nb: [...new Set([...arcs.values()].filter(a => a.uses.length === 2 && a.uses.some(u => u.reg === id)).flatMap(a => a.uses.map(u => u.reg)).filter(x => x !== id))], b: [0, 1].flatMap(i => [Math.min(...big.flat().map(p => p[i])), Math.max(...big.flat().map(p => p[i]))]).map(Math.round), c: [Math.round(cx / 3 / A), Math.round(cy / 3 / A)], d: big.map(l => d(l, true)).join('') }; });
// a hole is only right where another region has a piece of land inside this one
const pieces = regions.flatMap(r => r.areas.map(a => [r.name, a])); for (const [n, a] of holes) if (!pieces.some(([m, b]) => m !== n && Math.abs(a - b) < .05)) { console.error(`BLOCK: a hole of ${a.toFixed(1)} km² in ${n} that no other region fills`); process.exit(1); }
for (const r of regions) delete r.areas;
const inner = [...arcs.values()].filter(a => a.uses.length === 2 && a.uses[0].prov !== a.uses[1].prov && a.uses[0].reg === a.uses[1].reg).map(a => d(a.s)).join('');

// --- neighbours, lakes and rivers (longitude/latitude, so projected here) ---
const inBox = r => r.some(([x, y]) => x > 5 && x < 20 && y > 35 && y < 48.2), clampLL = ([x, y]) => [Math.max(3, Math.min(22, x)), Math.max(33.5, Math.min(49.5, y))];
const cDbf = dbf(file('countries', /\.dbf$/)), others = []; shp(file('countries', /\.shp$/)).forEach((rs, i) => { if (cDbf[i].ADMIN === 'Italy') return; for (const r of rs) { if (!inBox(r)) continue; const s = simplify(r.map(clampLL).map(p => px(utm(...p))), 2, 4); if (Math.abs(area(s)) > 3 && s.some(p => p[0] > -40 && p[0] < W + 40 && p[1] > -40 && p[1] < H + 40)) others.push(d(s, true)); } });
const lDbf = dbf(file('lakes', /ne_10m_lakes\.dbf$/)), lakes = []; shp(file('lakes', /ne_10m_lakes\.shp$/)).forEach((rs, i) => { if (!rs[0] || !inBox(rs[0])) return; const p = rs.map(r => simplify(r.map(q => px(utm(...q))), .3, 5)); if (p[0].some(q => q[0] > 0 && q[0] < W && q[1] > 0 && q[1] < H)) lakes.push({ name: lDbf[i].name_it || lDbf[i].name, c: p[0][0].map(Math.round), d: p.map(r => d(r, true)).join('') }); });
const rDbf = dbf(file('rivers', /\.dbf$/)), rivers = []; shp(file('rivers', /\.shp$/)).forEach((rs, i) => { const p = rs.filter(inBox).map(r => simplify(r.map(q => px(utm(...q))), .5)).filter(r => r.some(q => q[0] > 0 && q[0] < W && q[1] > 0 && q[1] < H)); if (p.length) rivers.push({ name: rDbf[i].name_it || rDbf[i].name, rank: +rDbf[i].scalerank, d: p.map(r => d(r)).join('') }); });

// --- what Natural Earth lacks, sketched by hand (drawn.json) ---
const drawn = JSON.parse(fs.readFileSync(new URL('./drawn.json', import.meta.url), 'utf8')), ll = l => l.map(([a, o]) => px(utm(o, a)));
for (const l of drawn.lakes) lakes.push({ name: l.name, c: ll(l.ll)[0].map(Math.round), d: d(ll(l.ll), true) });
for (const r of drawn.rivers) rivers.push({ name: r.name, rank: 7, d: d(ll(r.ll)) });

// --- places: the middle of the municipality (ISTAT), unless places.json gives a point ---
const cd = dbf(file('2026', /Com01.*\.dbf$/)), cs = shp(file('2026', /Com01.*\.shp$/)), pop = population(cd), people = [...pop.values()].reduce((a, b) => a + b, 0);
const mid = i => { const ring = cs[i].reduce((m, r) => Math.abs(area(r)) > Math.abs(area(m)) ? r : m); let x = 0, y = 0, A = 0; const [ox, oy] = ring[0]; ring.forEach((p, j) => { const q = ring[(j + 1) % ring.length], c = (p[0] - ox) * (q[1] - oy) - (q[0] - ox) * (p[1] - oy); A += c; x += (p[0] + q[0] - 2 * ox) * c; y += (p[1] + q[1] - 2 * oy) * c; }); return px([ox + x / 3 / A, oy + y / 3 / A]); };
const { points, places } = JSON.parse(fs.readFileSync(new URL('./places.json', import.meta.url), 'utf8')), topo = JSON.parse(fs.readFileSync(new URL('./topo.json', import.meta.url), 'utf8'));
cd.forEach(r => r.COMUNE = r.COMUNE.split('/')[0]); // Bolzano/Bozen -> Bolzano
const byName = new Map(); cd.forEach((r, i) => (byName.get(r.COMUNE) ?? byName.set(r.COMUNE, []).get(r.COMUNE)).push(i));
const spot = i => { const n = cd[i].COMUNE, p = points[n] ? px(utm(points[n][1], points[n][0])) : mid(i); return { x: +num(p[0]), y: +num(p[1]), region: +cd[i].COD_REG }; };
const CAPITALS = ['Torino', 'Aosta', 'Milano', 'Trento', 'Venezia', 'Trieste', 'Genova', 'Bologna', 'Firenze', 'Perugia', 'Ancona', 'Roma', "L'Aquila", 'Campobasso', 'Napoli', 'Bari', 'Potenza', 'Catanzaro', 'Palermo', 'Cagliari'];
const cities = cd.map((r, i) => [pop.get(+r.PRO_COM), i]).sort((a, b) => b[0] - a[0]).filter(([p, i]) => p >= 50000 || +cd[i].CC_UTS || CAPITALS.includes(cd[i].COMUNE)).map(([p, i]) => ({ name: cd[i].COMUNE, pop: p, ...(CAPITALS.includes(cd[i].COMUNE) && { capital: 1 }), ...spot(i) }));
if (cities.filter(c => c.capital).length !== 20 || new Set(cities.filter(c => c.capital).map(c => c.region)).size !== 20) { console.error('BLOCK: a region without its capital'); process.exit(1); }
const out = {}; let errors = 0;
for (const [layer, list] of Object.entries(places)) out[layer] = list.map(([comune, what, flag, note]) => { const hit = byName.get(comune) || []; if (hit.length !== 1 || (flag && !['trakt', 'omtvistat'].includes(flag))) { console.error(`BLOCK: ${layer}: "${comune}" found ${hit.length} times, flag ${flag}`); errors++; return; } return { name: comune, what, flag, note, ...spot(hit[0]) }; });
if (errors) process.exit(1);

// --- roads (Natural Earth): motorways and main roads inside Italy ---
const italy = regions.flatMap(r => r.d.split('Z').filter(Boolean).map(p => p.slice(1).split('L').map(q => q.split(' ').map(Number))));
const inside = ([x, y]) => { let c = false; for (const r of italy) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const rd = dbf(file('roads', /\.dbf$/)), roads = { motorway: '', main: '' }; let roadKm = 0;
shp(file('roads', /\.shp$/)).forEach((parts, i) => { if (/Ferry/.test(rd[i].type)) return; for (const r of parts) { if (!inBox(r)) continue; const k = simplify(r.map(q => px(utm(...q))), .15); if (k.filter(inside).length * 2 < k.length) continue; roads[/Major/.test(rd[i].type) ? 'motorway' : 'main'] += d(k); for (let j = 1; j < k.length; j++) roadKm += Math.hypot(k[j][0] - k[j - 1][0], k[j][1] - k[j - 1][1]); } });
const topoOut = Object.fromEntries(Object.entries(topo).map(([k, l]) => [k, l.map(([name, la, lo, h]) => { const p = px(utm(lo, la)); return { name, h, x: +num(p[0]), y: +num(p[1]) }; })]));

// --- southern Sweden for the small box, cut at its northern edge ---
const swe = shp(file('countries', /\.shp$/))[cDbf.findIndex(r => r.ADMIN === 'Sweden')].map(r => { const out = [], N = SWEDEN.north; r.forEach((p, i) => { const q = r[(i + 1) % r.length]; if (p[1] <= N) out.push(p); if ((p[1] <= N) !== (q[1] <= N)) out.push([p[0] + (q[0] - p[0]) * (N - p[1]) / (q[1] - p[1]), N]); }); return out; }).filter(r => r.length > 3).map(r => simplify(r.map(p => sweden(p[1], p[0])), .5, 4)).filter(r => Math.abs(area(r)) > 2);
const data = { box: [W, H], sweden: { ...SWEDEN, d: swe.map(r => d(r, true)).join('') }, frame: { epsg: 32632, x0: X0 * 1000, y1: Y1 * 1000, unit: 1000 }, regions: regions.map(r => ({ ...r, pop: cd.reduce((a, c) => a + (+c.COD_REG === r.id ? pop.get(+c.PRO_COM) : 0), 0) })), provinces: inner, others: others.join(''), lakes, rivers, roads, cities, places: out, topo: topoOut };
fs.writeFileSync(new URL('./map-data.js', import.meta.url), '// Built by build.mjs; do not edit. Regions, towns and population: ISTAT, 1 January 2026 (CC BY 4.0), simplified. Neighbours, lakes, rivers, roads: Natural Earth (public domain).\nwindow.ITALY = ' + JSON.stringify(data) + ';\n');
const worst = regions.map(r => [r.name, 100 * (r.km2 / r.istat - 1)]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0];
console.log(`Regions ${regions.length}, pieces ${kept}. Holes filled by another region: ${holes.map(h => `${h[0]} ${h[1].toFixed(1)} km²`).join(', ')}. Area against ISTAT, worst: ${worst[0]} ${worst[1].toFixed(2)} %.`);
console.log(`People ${people}, cities (over 50 000, or capital of a province or region): ${cities.length}. The 20 largest: ${cities.slice(0, 20).map(c => c.name + ' ' + Math.round(c.pop / 1000)).join(', ')}.`);
console.log(`Places: ${Object.entries(out).map(([k, l]) => k + ' ' + l.length).join(', ')}. Roads ${Math.round(roadKm)} km, ${((roads.motorway.length + roads.main.length) / 1024).toFixed(0)} KB. File ${(fs.statSync(new URL('./map-data.js', import.meta.url)).size / 1024).toFixed(0)} KB.`);
