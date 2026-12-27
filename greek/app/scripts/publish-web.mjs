// npm run web: build the Greek app and commit it, ready to push, in greek/.web.
// greek/.web is a small git folder of its own that holds only the built app. Edvard pushes it to the PUBLIC repo
// biketoured/hellenized, which GitHub Pages shows at https://biketoured.github.io/hellenized/. It is not a branch of the
// private repo, so a mistyped push can't put the source or its commits on the public one.
// This script never pushes. If something is wrong it says what and stops, and the last site stays as it was.
import { execFileSync, execSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { userInfo } from 'node:os';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REMOTE = 'https://github.com/biketoured/hellenized.git';
const PAGE = 'https://biketoured.github.io/hellenized/';
const NAME = 'biketoured', MAIL = 'biketoured@users.noreply.github.com';   // GitHub's no-reply address for the public commits

const app = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const greek = resolve(app, '..'), dist = join(app, 'dist'), web = join(greek, '.web');
const fail = msg => { console.error(`✗ ${msg}\n  Nothing is committed. The last site is as it was.`); process.exit(1); };
const gitIn = (cwd, args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: 'pipe' }).trim();
const git = (...args) => gitIn(greek, args);
/** Git in greek/.web only. Its folder is always named: without that, git would fall back on the private repo around it. */
const site = (...args) => gitIn(web, [`--git-dir=${join(web, '.git')}`, `--work-tree=${web}`, ...args]);
const ask = (...args) => { try { return git(...args); } catch { return ''; } };

// 1. Build.
try { execSync('npm run build', { cwd: app, stdio: 'inherit' }); } catch { fail('The build failed.'); }

// 2. Is it whole, and may it be public?
for (const f of ['index.html', 'content.json', 'sw.js', 'manifest.webmanifest']) if (!existsSync(join(dist, f))) fail(`dist/${f} is missing.`);
if (!readFileSync(join(dist, 'index.html'), 'utf8').includes('noindex')) fail('index.html lacks the noindex tag, so search engines would list the page.');
const content = JSON.parse(readFileSync(join(dist, 'content.json'), 'utf8'));
if (!content.lessons?.length) fail('content.json has no lessons.');

const files = readdirSync(dist, { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => join(f.parentPath, f.name));
const mail = ask('config', 'user.email');
const words = ['Edvard', userInfo().username, mail, mail.split('@')[0]].filter(Boolean).map(w => w.replace(/[^\w@]/g, '\\$&'));
const personal = new RegExp(`\\b(${words.join('|')})|@gmail|appdata|\\b[a-z]:[\\\\/]+(users|ego)\\b`, 'i');
for (const f of files.filter(name => extname(name) !== '.woff2')) {
  const hit = readFileSync(f, 'utf8').match(personal);
  if (hit) fail(`Personal data in dist/${relative(dist, f).replaceAll('\\', '/')}: "${hit.input.slice(Math.max(0, hit.index - 30), hit.index + 50).replace(/\s+/g, ' ')}"`);
}

// 3. The site's own git folder, made the first time. A folder with anything else in it is never emptied.
if (!existsSync(join(web, '.git'))) {
  if (existsSync(web) && readdirSync(web).length) fail('greek/.web has files but no git folder of its own. Look at them, and delete the folder by hand if they may go.');
  mkdirSync(web, { recursive: true });
  git('init', '-q', '-b', 'main', web);
}
const remote = site('config', '--default', '', '--get', 'remote.origin.url');
if (remote && remote !== REMOTE) fail(`greek/.web belongs to ${remote}, not to ${REMOTE}.`);
if (!remote) site('remote', 'add', 'origin', REMOTE);
for (const [key, value] of [['user.name', NAME], ['user.email', MAIL], ['core.autocrlf', 'false']]) site('config', key, value);

// 4. The new build in place of the old one, and .nojekyll so that GitHub serves the files as they are.
try {
  for (const f of readdirSync(web)) if (f !== '.git') rmSync(join(web, f), { recursive: true, force: true });
  cpSync(dist, web, { recursive: true });
  writeFileSync(join(web, '.nojekyll'), '');
} catch (e) { fail(`The files couldn't be copied (${e.message}). Run it again.`); }

// 5. Commit. The message names the source commit, so an old build can be traced.
const from = ask('rev-parse', '--short', 'HEAD') || 'no commit', dirty = ask('status', '--porcelain', '--', '.') !== '';
site('add', '-A');
if (!site('status', '--porcelain')) { console.log('✓ Nothing has changed since the last build.'); process.exit(0); }
site('commit', '-q', '-m', `Web build, content ${content.version}`, '-m', `From ${from}${dirty ? ' with uncommitted changes' : ''}.`);
console.log(`✓ Site ready in greek/.web: content ${content.version}, ${content.lessons.length} lessons, ${files.length} files, no personal data found.`);
if (dirty) console.log('! greek/ has changes that are not committed. The site includes them.');
console.log(`  Push it: git -C ${web.replaceAll('\\', '/')} push -u origin main\n  The page: ${PAGE} (a minute or two after the push)`);
