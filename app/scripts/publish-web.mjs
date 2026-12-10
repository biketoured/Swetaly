// npm run web: build the app and put it, ready to push, in C:\Ego\Hippolangus\.web (branch gh-pages).
// The gh-pages branch holds only the built app (no source, no history shared with main). It is the public test
// site on GitHub Pages (Edvard, 2026-12-10). This script never pushes: Edvard pushes himself.
//   node scripts/publish-web.mjs               build, copy, commit on gh-pages
//   node scripts/publish-web.mjs --stage-only  build, copy, stage only (commit by hand)
// Fails loudly, before touching .web, if the build fails or dist/ lacks index.html or content.json.
import { execSync } from 'node:child_process';
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const app = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const root = resolve(app, '..');
const web = join(root, '.web');
const dist = join(app, 'dist');
const run = (cmd, cwd = root) => execSync(cmd, { cwd, stdio: 'pipe', encoding: 'utf8' }).trim();
const fail = msg => { console.error(`✗ ${msg}`); process.exit(1); };

// 1. The .web folder: a git worktree on the orphan branch gh-pages. Created the first time.
if (!existsSync(join(web, '.git'))) {
  const hasBranch = run('git branch --list gh-pages') !== '';
  run(hasBranch ? 'git worktree add .web gh-pages' : 'git worktree add --orphan -b gh-pages .web');
  console.log('✓ Created .web (branch gh-pages)');
}
const branch = run('git symbolic-ref --short HEAD', web);   // works on a branch with no commits yet, unlike rev-parse
if (branch !== 'gh-pages') fail(`.web is on branch "${branch}", expected gh-pages. Nothing changed.`);

// 2. Build. A failed build stops here, so the last good site stays as it is.
try { execSync('npm run build', { cwd: app, stdio: 'inherit', shell: true }); } catch { fail('build failed; .web is unchanged.'); }
for (const f of ['index.html', 'content.json', 'sw.js']) if (!existsSync(join(dist, f))) fail(`dist/${f} is missing; .web is unchanged.`);
if (!readFileSync(join(dist, 'index.html'), 'utf8').includes('noindex')) fail('index.html lacks the noindex tag; .web is unchanged.');

// 3. Replace the site with the new build (everything except .git), plus .nojekyll so GitHub serves files as-is.
for (const f of readdirSync(web)) if (f !== '.git') rmSync(join(web, f), { recursive: true, force: true });
cpSync(dist, web, { recursive: true });
writeFileSync(join(web, '.nojekyll'), '');

// 4. Commit (or only stage) on gh-pages.
run('git add -A', web);
if (!run('git status --porcelain', web)) { console.log('✓ No changes since the last web build.'); process.exit(0); }
const version = JSON.parse(readFileSync(join(dist, 'content.json'), 'utf8')).version ?? '?';
if (process.argv.includes('--stage-only')) { console.log(`✓ Staged in .web (content ${version}); commit by hand.`); process.exit(0); }
run(`git commit -q -m "Web build, content ${version}"`, web);
console.log(`✓ Committed web build (content ${version}) on gh-pages in .web`);
console.log('  Push (GitHub Pro, Pages from the private repo):  git -C .web push origin gh-pages');
console.log('  Push (free plan, public repo swetaly-app):       git -C .web push https://github.com/biketoured/swetaly-app.git gh-pages:main');
