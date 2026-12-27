// Tests for app/scripts/publish-web.mjs, which makes the public web page. It runs for real, on a made-up app in a temporary
// folder: what it commits, and that it stops with the last site as it was when something is wrong.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile, execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir, userInfo } from 'node:os';
import { dirname, join } from 'node:path';

const SCRIPT = readFileSync(new URL('../../app/scripts/publish-web.mjs', import.meta.url));
const content = (version, text = '') => JSON.stringify({ version, lessons: [{ id: 'L001', text }] });

/** A made-up app that is already built. `build` is what its "npm run build" does. */
function project(t, build = 'node -e 0') {
  const dir = mkdtempSync(join(tmpdir(), 'hippo-web-'));
  t.after(() => rmSync(dir, { recursive: true, force: true, maxRetries: 3 }));
  const put = (path, text) => { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), text); };
  const setBuild = b => put('app/package.json', JSON.stringify({ type: 'module', scripts: { build: b } }));
  put('app/scripts/publish-web.mjs', SCRIPT); setBuild(build);
  put('app/dist/index.html', '<meta name="robots" content="noindex">\n'); put('app/dist/sw.js', ''); put('app/dist/manifest.webmanifest', '{}');
  put('app/dist/content.json', content('one')); put('app/dist/pictures/old.svg', '<svg/>');
  const run = () => new Promise(done => execFile(process.execPath, [join(dir, 'app/scripts/publish-web.mjs')], (e, out, err) => done({ code: e?.code ?? 0, says: out + err })));
  const site = (...args) => execFileSync('git', ['-C', join(dir, '.web'), ...args], { encoding: 'utf8', stdio: 'pipe' }).trim();
  return { put, setBuild, run, site, drop: f => rmSync(join(dir, f)), has: f => existsSync(join(dir, f)) };
}

describe('the script that makes the web page', { concurrency: true }, () => {
  test('commits the built app, and only that, in a git folder of its own, under the no-reply address', async t => {
    const p = project(t), r = await p.run();
    assert.equal(r.code, 0, r.says);
    assert.deepEqual(p.site('ls-files').split('\n'), ['.nojekyll', 'content.json', 'index.html', 'manifest.webmanifest', 'pictures/old.svg', 'sw.js']);
    assert.equal(p.site('log', '--format=%an %ae %cn %ce|%s'), 'biketoured biketoured@users.noreply.github.com biketoured biketoured@users.noreply.github.com|Web build, content one');
    assert.equal(p.site('branch', '--show-current'), 'main');
    assert.equal(p.site('remote', 'get-url', 'origin'), 'https://github.com/biketoured/hellenized.git');
    assert.match(r.says, /Push it: git -C \S+\/\.web push -u origin main/);
  });

  test('a new build replaces the old one, and what the app no longer has leaves the site', async t => {
    const p = project(t); await p.run();
    p.put('app/dist/content.json', content('two')); p.drop('app/dist/pictures/old.svg');
    assert.equal((await p.run()).code, 0);
    assert.equal(p.site('rev-list', '--count', 'HEAD'), '2');
    assert.ok(!p.site('ls-files').includes('old.svg'));
    assert.match((await p.run()).says, /Nothing has changed/);
  });

  test('stops, says why and leaves the last site alone when the build is broken or not whole', async t => {
    const p = project(t); await p.run();
    const before = p.site('rev-parse', 'HEAD'), stops = async why => { const r = await p.run(); assert.equal(r.code, 1, r.says); assert.match(r.says, why); };
    p.put('app/dist/content.json', content('two'));
    p.setBuild('node -e process.exit(1)'); await stops(/The build failed/); p.setBuild('node -e 0');
    p.put('app/dist/index.html', '<title>x</title>'); await stops(/noindex/); p.put('app/dist/index.html', 'noindex');
    p.drop('app/dist/sw.js'); await stops(/dist\/sw\.js is missing/); p.put('app/dist/sw.js', '');
    p.put('app/dist/content.json', '{"lessons":[]}'); await stops(/no lessons/);
    assert.deepEqual([p.site('rev-parse', 'HEAD'), p.site('status', '--porcelain')], [before, '']);
  });

  for (const [what, text] of [['his name', 'Edvards foto'], ['a mail address', 'skriv till någon@gmail.com'], ['the Windows user', `av ${userInfo().username}`], ['a path on the computer', 'C:\\Users\\någon\\bild.png']])
    test(`stops before anything is made if the built app holds ${what}`, async t => {
      const p = project(t); p.put('app/dist/content.json', content('one', text));
      const r = await p.run();
      assert.equal(r.code, 1, r.says); assert.match(r.says, /Personal data in dist\/content\.json/); assert.ok(!p.has('.web'));
    });

  test('a web address that looks a little like a path is no personal data', async t => {
    const p = project(t); p.put('app/dist/content.json', content('one', 'https://users.example.org/ego'));
    assert.equal((await p.run()).code, 0);
  });

  test('never empties a folder it did not make', async t => {
    const p = project(t); p.put('.web/notes.txt', 'mine');
    const r = await p.run();
    assert.equal(r.code, 1); assert.match(r.says, /no git folder of its own/); assert.ok(p.has('.web/notes.txt'));
    p.site('init', '-q'); p.site('remote', 'add', 'origin', 'https://example.org/other.git');
    const other = await p.run();
    assert.equal(other.code, 1); assert.match(other.says, /belongs to https:\/\/example\.org\/other\.git/); assert.ok(p.has('.web/notes.txt'));
  });
});
