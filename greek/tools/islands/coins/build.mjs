// node build.mjs [other folder, to compare] → app/src/ui/map/coins.json
import fs from 'node:fs'; import path from 'node:path'; import { UI } from '../files.mjs'; import { Die } from './die.mjs'; import { A } from './glyphs-1.mjs'; 
import { A as B } from './glyphs-2.mjs';
const G = { ...A, ...B };
const out = {}; const leaves = G.leaves(); delete G.leaves; for (const [id, f] of Object.entries(G)) { if (typeof f === 'string') { out[id] = f; console.log(id, f.length + ' B', '(lines)'); continue; } const d = new Die(); f(d); out[id] = d.cast(id === '6' ? 520 : 1500); if (id === '6') out[id] = out[id].replace('"/>', leaves + '"/>'); const s = d.stat(); console.log(id, out[id].length + ' B', 'black', s.black + '%', 'reach', s.far); }
fs.writeFileSync(path.join(process.argv[2] ?? UI, 'map/coins.json'), JSON.stringify(out));
