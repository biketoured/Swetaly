// Builds the learner test view into build/learner/ (git-ignored):
//   index.html, app.js, answer.mjs, style.css   copied from tools/learner-test/
//   content.json                                 the lessons, compiled from content/ (YAML → JSON)
// This mirrors how the real app will work: content is compiled to JSON, and the app only reads JSON.
// Usage: npm run learner   (then npm run serve:learner, see tools/learner-test/README.md)
// Options: --root <dir> (tests), --out <dir> (tests).
// How it fails: a broken content file stops the build with the file named (exit 2); files are written to a
// temporary folder first and swapped in at the end, so a failed build never leaves half a site.
// Speakers without a name in world/ or in scripts/lib/roles.mjs are listed as warnings (exit 0).
import { fileURLToPath } from 'node:url';
import { dirname, resolve, join } from 'node:path';
import { mkdirSync, writeFileSync, rmSync, existsSync, renameSync, copyFileSync } from 'node:fs';
import { loadContent, ContentError, tokenize } from './lib/content.mjs';
import { makeCompiler } from './lib/compile.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const root = resolve(opt('--root') ?? join(here, '..'));
const outDir = resolve(opt('--out') ?? join(root, 'build', 'learner'));
const appDir = join(here, '..', 'tools', 'learner-test');
const APP_FILES = ['index.html', 'app.js', 'answer.mjs', 'style.css'];

const warnings = [];
const { lessonOut } = makeCompiler(warnings);

// ---------- main ----------
let content;
try { content = loadContent(root); }
catch (e) {
  if (e instanceof ContentError) { console.error(`✗ Could not read content: ${e.message}`); process.exit(2); }
  throw e;
}
const glossary = { name: { ids: [], it: '', sv: 'ett namn' } };
const lessons = content.lessons.map(L => lessonOut(L, content, glossary));
const forms = [...new Set([...content.words.values()].flatMap(w => w.forms.flatMap(f => tokenize(f))))].sort();
const b = new Date(), p2 = x => String(x).padStart(2, '0');
const data = {
  schema: 1,
  version: `${b.getFullYear()}-${p2(b.getMonth() + 1)}-${p2(b.getDate())} ${p2(b.getHours())}:${p2(b.getMinutes())}`,   // local time, shown on screen
  lessons, glossary, forms,
};

const tmp = outDir + '.tmp';
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });
for (const f of APP_FILES) copyFileSync(join(appDir, f), join(tmp, f));
writeFileSync(join(tmp, 'content.json'), JSON.stringify(data));
if (existsSync(outDir)) rmSync(outDir, { recursive: true, force: true });
renameSync(tmp, outDir);

for (const w of [...new Set(warnings)]) console.warn(`  ! ${w}`);
const nEx = lessons.reduce((s, l) => s + l.exercises.length, 0);
console.log(`✓ Learner view built: ${lessons.length} lessons (${lessons.map(l => l.id).join(', ')}), ${nEx} exercises, version ${data.version}.`);
console.log(`  Output: ${outDir}`);
