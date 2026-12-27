// Licence check (panel G21, v1-scope "npm run check = … + licenses"): every package that ships in the app
// (not dev tools) must have a licence on the allow-list. Reads package-lock.json, so it needs no network.
// Exit 1 lists the offenders. Add a licence to ALLOWED only after checking it fits a closed, paid app.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ALLOWED = new Set(['MIT', 'ISC', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', '0BSD']);
const here = dirname(fileURLToPath(import.meta.url));
const lock = JSON.parse(readFileSync(join(here, '..', 'package-lock.json'), 'utf8'));
const bad = [];
let n = 0;
for (const [path, p] of Object.entries(lock.packages ?? {})) {
  if (!path || p.dev || p.devOptional) continue;      // the app itself, and build/test tools
  n++;
  const lic = typeof p.license === 'string' ? p.license : p.license?.type;
  if (!lic || !String(lic).split(/\s+OR\s+|[()]/).some(x => ALLOWED.has(x.trim()))) bad.push(`${path.replace(/^node_modules\//, '')}: ${lic ?? 'no licence field'}`);
}
if (bad.length) { console.error(`✗ ${bad.length} shipped package(s) with a licence not on the allow-list:\n  ${bad.join('\n  ')}`); process.exit(1); }
console.log(`✓ Licences: ${n} shipped packages, all on the allow-list (${[...ALLOWED].join(', ')}).`);
