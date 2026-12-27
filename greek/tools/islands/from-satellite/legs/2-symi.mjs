// The way from Kastellorizo to Symi: it left the map at the same point where it came in, which made it 122 nautical miles. Straight over the water instead.
import fs from 'node:fs'; import { px } from '../geo.mjs';
const f = 'map.sea.json', S = JSON.parse(fs.readFileSync(f, 'utf8')), near = new Uint8Array(fs.readFileSync('map.l2.bin'));
const K = px(36.145, 29.555), end = [[784.3, 590.8], [750.8, 590.3], [747.9, 587.3]], t = (796 - K[0]) / (end[0][0] - K[0]), edge = [796, +(K[1] + (end[0][1] - K[1]) * t).toFixed(1)];
const len = p => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0), way = [K, edge, ...end], km = len(way);
const land = (a, b) => { let n = 0; const N = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 4); for (let i = 0; i <= N; i++) { const x = a[0] + (b[0] - a[0]) * i / N, y = a[1] + (b[1] - a[1]) * i / N; if (x < 800 && near[Math.floor(y * 4) * 3200 + Math.floor(x * 4)]) n++; } return n; };
console.log('Kastellorizo at', K.map(v => v.toFixed(1)), 'edge', edge, 'km', km.toFixed(1), 'nm', (km / 1.852).toFixed(1), 'land cells on the way', land(edge, end[0]), land(end[0], end[1]));
const leg = S.legs.find(l => l.id === 'symi'); leg.p = [edge, ...end]; leg.nm = +(km / 1.852).toFixed(1); S.back = edge; fs.writeFileSync(f, JSON.stringify(S)); console.log('all legs', S.legs.reduce((s, l) => s + l.nm, 0).toFixed(0), 'nm');
