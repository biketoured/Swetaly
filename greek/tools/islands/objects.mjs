// ui/ship/objects.json: island id -> the drawing of its object (SVG markup, 96 x 96), from drawings/. node objects.mjs [other folder, to compare]. A missing one gets an empty label and is listed.
import fs from 'node:fs'; import path from 'node:path'; import { UI, YAML } from './files.mjs'; import { ROUTE } from './route.mjs';
const OUT = path.join(process.argv[2] ?? UI, 'ship/objects.json');
const load = async f => (await import(`./drawings/${f}.mjs`)).O;
const FIRST = { elephant: 'tilos', pistachio: 'aigina', snake: 'kefalonia' };
const yaml = fs.readFileSync(YAML, 'utf8'), word = Object.fromEntries([...yaml.matchAll(/- id: (\S+)[\s\S]*?object: \{it: ([^,]+),/g)].map(m => [m[1], m[2]]));
const byWord = Object.fromEntries(Object.entries(word).map(([id, w]) => [w, id]));
const files = ['first', 'c1', 'c2', 'b1', 'b2'], out = {}, odd = [];
for (const f of files) for (const [k, v] of Object.entries(await load(f))) { const [w, body] = v, id = word[k] ? k : byWord[w] ?? FIRST[k]; if (!id) { odd.push(`${f}: ${k} (${w}) belongs to no island`); continue; } if (word[id] !== w) odd.push(`${f}: ${k} says "${w}", islands.yaml says "${word[id]}"`); if (out[id]) odd.push(`${id} twice`); out[id] = body; }
const missing = ROUTE.filter(r => !out[r.id]).map(r => r.id), final = {}; for (const r of ROUTE) final[r.id] = out[r.id] ?? '<path class="i" d="M20 20H76V76H20Z"/>';
const bad = Object.entries(final).filter(([, b]) => /<script|on\w+=|href="(?!#)|url\((?!#)/i.test(b)).map(x => x[0]);
fs.writeFileSync(OUT, JSON.stringify(final)); console.log(Object.keys(out).length, 'drawn,', (fs.statSync(OUT).size / 1024).toFixed(0), 'KB; missing', missing.length + ':', missing.join(' ')); if (odd.length) console.log('odd:\n ' + odd.join('\n ')); if (bad.length) console.log('UNSAFE MARKUP', bad);
