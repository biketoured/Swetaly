// npm run web: build the app and put it, ready to push, in C:\Ego\Hippolangus\.web (branch "site").
// The site branch holds only the built app (no source, no history shared with main). It is pushed to the PUBLIC repo
// biketoured/swetaly-app, served by GitHub Pages (Edvard, 2026-12-11: the free plan only serves public repos).
// Its commits use GitHub's no-reply address, so Edvard's private email never reaches the public repo.
// This script never pushes: Edvard pushes himself (Claude's shell has no GitHub login).
//   node scripts/publish-web.mjs               build, copy, commit on site
//   node scripts/publish-web.mjs --stage-only  build, copy, stage only (commit by hand, with the same identity)
// Fails loudly, before touching .web, if the build fails or dist/ lacks index.html, content.json or sw.js.
// History: until 2026-12-11 the branch was gh-pages (commits under the private email; never pushed to a public repo).
import { execSync } from 'node:child_process';
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const BRANCH = 'site';
const IDENTITY = '-c user.name=biketoured -c user.email=biketoured@users.noreply.github.com';
const PUSH = `git -C .web push https://github.com/biketoured/swetaly-app.git ${BRANCH}:main`;

const app = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const root = resolve(app, '..');
const web = join(root, '.web');
const dist = join(app, 'dist');
const run = (cmd, cwd = root) => execSync(cmd, { cwd, stdio: 'pipe', encoding: 'utf8' }).trim();
const fail = msg => { console.error(`✗ ${msg}`); process.exit(1); };

// 1. The .web folder: a git worktree on the orphan branch "site". Created the first time.
if (!existsSync(join(web, '.git'))) {
  const hasBranch = run(`git branch --list ${BRANCH}`) !== '';
  run(hasBranch ? `git worktree add .web ${BRANCH}` : `git worktree add --orphan -b ${BRANCH} .web`);
  console.log(`✓ Created .web (branch ${BRANCH})`);
}
const branch = run('git symbolic-ref --short HEAD', web);   // works on a branch with no commits yet, unlike rev-parse
if (branch !== BRANCH) fail(`.web is on branch "${branch}", expected ${BRANCH}. Nothing changed.`);

// 2. Build. A failed build stops here, so the last good site stays as it is.
try { execSync('npm run build', { cwd: app, stdio: 'inherit', shell: true }); } catch { fail('build failed; .web is unchanged.'); }
for (const f of ['index.html', 'content.json', 'sw.js']) if (!existsSync(join(dist, f))) fail(`dist/${f} is missing; .web is unchanged.`);
if (!readFileSync(join(dist, 'index.html'), 'utf8').includes('noindex')) fail('index.html lacks the noindex tag; .web is unchanged.');

// 3. Replace the site with the new build (everything except .git), plus .nojekyll so GitHub serves files as-is.
for (const f of readdirSync(web)) if (f !== '.git') rmSync(join(web, f), { recursive: true, force: true });
cpSync(dist, web, { recursive: true });
writeFileSync(join(web, '.nojekyll'), '');

// 4. Commit (or only stage) on the site branch, under the no-reply identity.
run('git add -A', web);
if (!run('git status --porcelain', web)) { console.log('✓ No changes since the last web build.'); process.exit(0); }
const version = JSON.parse(readFileSync(join(dist, 'content.json'), 'utf8')).version ?? '?';
if (process.argv.includes('--stage-only')) { console.log(`✓ Staged in .web (content ${version}); commit by hand with: git ${IDENTITY} commit`); process.exit(0); }
run(`git ${IDENTITY} commit -q -m "Web build, content ${version}"`, web);
console.log(`✓ Committed web build (content ${version}) on ${BRANCH} in .web`);
console.log(`  Push: ${PUSH}`);
