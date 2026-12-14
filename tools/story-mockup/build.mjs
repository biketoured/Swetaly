// Builds index.html: lesson 1 as the app shows it now and with the new story layout (Edvard, 2026-12-14):
// bold speaker names in their own column, right-aligned so they end on one vertical line, the Italian starting on
// the other side; narration across the whole width; a book feel (a large initial on the scene, an ornament between
// chapters). Built into the app on 2026-12-14. Now compares the app with a proposal (the name plays the line) in every colour theme,
// plus two browner Toscana notte proposals.
// Reads the real app/public/content.json and the theme colours from app/src/ui/style.css; the font is embedded so
// the page works when opened as a local file. Run: node tools/story-mockup/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const content = JSON.parse(readFileSync(join(root, 'app/public/content.json'), 'utf8'));
// the colour themes, read from the app's stylesheet (:root is Italia), so the mockup always shows the app's colours
const css = readFileSync(join(root, 'app/src/ui/style.css'), 'utf8');
const themes = {};
for (const m of css.matchAll(/(?:^|\n)(:root|html\[data-theme="([a-z-]+)"\]) \{([^}]*)\}/g)) {
  themes[m[2] ?? 'italia'] = Object.fromEntries([...m[3].matchAll(/--([a-z-]+):\s*(#[0-9a-fA-F]{3,6})/g)].map(x => [x[1], x[2]]));
}
// proposals for Toscana notte (Edvard, 2026-12-14: "a little more dark and brownish"); only in this mockup until he picks one
const BROWN = {
  'toscana-notte-a': { bg: '#231512', paper: '#321f1b', stone: '#4f3730' },
  'toscana-notte-b': { bg: '#1c1310', paper: '#2a1d18', stone: '#47352d' },
};
for (const [n, v] of Object.entries(BROWN)) themes[n] = { ...themes['toscana-notte'], ...v };
const NAMES = { 'toscana-notte-a': 'Toscana notte, förslag A (lite mörkare, brunare)', 'toscana-notte-b': 'Toscana notte, förslag B (ännu mörkare, mer brunt)', italia: 'Italia', ink: 'Bläck', venezia: 'Venezia', toscana: 'Toscana', 'italia-notte': 'Italia notte', 'venezia-notte': 'Venezia notte', 'toscana-notte': 'Toscana notte' };
const font = f => 'data:font/woff2;base64,' + readFileSync(join(root, 'app/src/ui/fonts', f)).toString('base64');
const L = content.lessons.find(l => l.id === (process.argv[2] ?? 'L001'));
const focus = new Set([...L.newWords, ...L.hiddenWords]);
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const marked = g => (content.glossary[g]?.ids ?? []).some(id => focus.has(id));
const italian = l => (l.parts ?? [{ t: l.it }]).map(p => p.g ? `<span class="w${marked(p.g) ? '' : ' plain'}">${esc(p.t)}</span>` : esc(p.t)).join('');
const lines = (ls, layout) => ls.map((l, i) => {
  const showSv = i === 1;   // one line with its Swedish open, to show how that looks
  if (l.action) return `<p class="action">${esc(l.action)}</p>`;
  const extra = `<div class="cl">${esc(l.cl)}</div>${showSv ? `<div class="sv">${esc(l.sv)}</div>` : ''}`;
  if (layout === 'now') return `<div class="line"><div class="head"><span class="who">${esc(l.who)}</span><button class="small">▶</button><button class="small"${showSv ? ' aria-pressed="true"' : ''}>sv</button></div><div class="it">${italian(l)}</div>${extra}</div>`;
  const sv = `<button class="small"${showSv ? ' aria-pressed="true"' : ''}>sv</button>`;
  // proposal (Edvard, 2026-12-14): the name is the play button, a small ▶ under it; only sv stays on the right
  if (layout === 'name') return `<div class="line"><button class="who speak" aria-label="Spela upp: ${esc(l.who)}"><span class="nm">${esc(l.who)}</span><span class="pl" aria-hidden="true">▶</span></button><div class="txt"><div class="it">${italian(l)}</div>${extra}</div><span class="btns">${sv}</span></div>`;
  return `<div class="line"><span class="who">${esc(l.who)}</span><div class="txt"><div class="it">${italian(l)}</div>${extra}</div><span class="btns"><button class="small">▶</button><button class="small"${showSv ? ' aria-pressed="true"' : ''}>sv</button></span></div>`;
}).join('\n');
const lesson = layout => {
  const chapters = L.chapters.map((ch, n) => `
    ${layout !== 'now' ? `<div class="ornament" aria-hidden="true"><span>❦</span></div><div class="chapno">Capitolo ${n + 1}</div>` : ''}
    <h2>${esc(ch.title)}</h2>
    <div class="story">${lines(ch.lines, layout)}</div>`).join('\n');
  return `<div class="phone ${layout === 'name' ? 'new name' : layout}"><div class="scroll">
    <div class="top">← Tillbaka <span>${L.id} · ${esc(L.theme)}</span></div>
    <h1>${esc(L.theme)}</h1>
    <p class="scene">${esc(L.scene)}</p>
    ${chapters}
  </div></div>`;
};
const themeCss = Object.entries(themes).map(([n, t]) => `.t-${n} .phone { ${Object.entries(t).map(([k, v]) => `--${k}: ${v};`).join(' ')} }`).join('\n');
const html = `<!DOCTYPE html>
<html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Hippolangus – ${L.id} med nya berättelselayouten (mockup)</title>
<!-- Generated by build.mjs from app/public/content.json; do not edit by hand. -->
<style>
@font-face { font-family: 'EB Garamond'; font-style: normal; font-weight: 400 800; src: url(${font('eb-garamond-latin-wght-normal.woff2')}) format('woff2'); }
@font-face { font-family: 'EB Garamond'; font-style: italic; font-weight: 400 800; src: url(${font('eb-garamond-latin-wght-italic.woff2')}) format('woff2'); }
body { margin: 0; background: #e9e6df; font-family: system-ui, sans-serif; }
header.ctl { position: sticky; top: 0; z-index: 5; background: #fffdf8; border-bottom: 1px solid #d4c5ac; padding: 0.6rem 1rem; display: flex; gap: 1.25rem; align-items: center; flex-wrap: wrap; font-size: 0.95rem; }
header.ctl h1 { font-size: 1.1rem; margin: 0 1rem 0 0; }
.frames { display: flex; gap: 2rem; justify-content: center; flex-wrap: wrap; padding: 1.5rem 1rem 3rem; }
figure { margin: 0; } figcaption { font-weight: 700; margin-bottom: 0.4rem; } figcaption small { display: block; font-weight: 400; color: #555; max-width: 390px; }
${themeCss}
.phone { width: 390px; height: 800px; border: 8px solid #222; border-radius: 30px; overflow: hidden; background: var(--bg); color: var(--text); box-shadow: 0 6px 24px rgba(0,0,0,.18);
  font-family: 'EB Garamond', Georgia, serif; font-size: 18px; font-size-adjust: 0.46; line-height: 1.55; }
.scroll { height: 100%; overflow-y: auto; padding: 0 16px 40px; box-sizing: border-box; }
.top { position: sticky; top: 0; background: var(--bg); padding: 10px 0 8px; color: var(--main); font-size: 0.95rem; display: flex; gap: 10px; z-index: 1; }
.top span { color: var(--muted); }
h1 { font-size: 1.6rem; margin: 6px 0 8px; } h2 { font-size: 1.3rem; margin: 6px 0 8px; }
.scene { background: var(--paper); border: 1px solid var(--stone); border-radius: 10px; padding: 12px 14px; margin: 8px 0 14px; }
button.small { font: inherit; font-size: 0.95rem; min-width: 40px; min-height: 40px; border-radius: 10px; border: 2px solid var(--main); background: var(--paper); color: var(--main); padding: 0 6px; }
button.small[aria-pressed="true"] { background: var(--sky-pale); }
.it { font-size: 1.25rem; }
.w { border-bottom: 2px dashed var(--sky-deep); } .w.plain { border-bottom: none; }
.cl { display: none; font-style: italic; color: var(--story-cl); font-size: 1.06rem; }
.show-cl .cl { display: block; }
.sv { color: var(--story-sv); font-size: 1.125rem; margin-top: 2px; }
.action { color: var(--story-sv); }
/* the app today */
.now .line { margin: 14px 0; } .now .head { display: flex; align-items: center; gap: 6px; } .now .head .who { flex: 1; font-weight: 400; font-size: 1rem; }
.now .action { margin: 14px 0; padding-left: 10px; border-left: 4px solid var(--stone); }
/* the new layout: one grid per chapter, so the name column is as wide as the longest name */
.new .story { display: grid; grid-template-columns: max-content minmax(0, 1fr) auto; column-gap: 10px; row-gap: 12px; align-items: start; margin-bottom: 8px; }
.new .line { display: contents; }
.new .who { grid-column: 1; text-align: right; font-weight: 700; font-size: 1.1rem; padding-top: 0.1rem; }
.new .txt { grid-column: 2; }
.new .btns { grid-column: 3; display: flex; gap: 4px; }
.new .action { grid-column: 1 / -1; margin: 2px 0; }
/* the book feel: a large initial on the scene, an ornament and "Capitolo n" before each chapter */
.new .scene { background: none; border: none; padding: 0; font-size: 1.12rem; }
.new .scene::first-letter { float: left; font-size: 3.6rem; line-height: 0.85; padding: 6px 8px 0 0; color: var(--accent); font-weight: 600; }
.ornament { display: flex; align-items: center; gap: 12px; color: var(--accent); margin: 22px 0 4px; }
.ornament::before, .ornament::after { content: ''; flex: 1; border-top: 1px solid var(--stone); }
.chapno { text-align: center; font-variant: small-caps; letter-spacing: 0.08em; color: var(--muted); font-size: 1rem; }
.new h2 { text-align: center; margin-top: 0; }
/* proposal: the speaker's name is the play button (bold name, a small ▶ under it in the main colour); the button column keeps only sv */
.name .who.speak { font: inherit; font-weight: 700; font-size: 1.1rem; color: var(--text); background: none; border: none; padding: 0.1rem 0 0; margin: 0;
  min-height: 44px; min-width: 44px; display: flex; flex-direction: column; align-items: flex-end; line-height: 1.25; cursor: pointer; }
.name .who.speak .pl { font-size: 0.75rem; color: var(--main); margin-top: 2px; }
.name .who.speak:active .nm { color: var(--main); }
</style></head>
<body class="t-italia">
<header class="ctl"><h1>${L.id}: ny berättelselayout (mockup)</h1>
  <label>Tema <select id="theme">
    ${Object.keys(themes).map(n => `<option value="t-${n}">${NAMES[n] ?? n}</option>`).join('')}</select></label>
  <label><input type="checkbox" id="cl"> Ordagrant</label>
</header>
<div class="frames">
  <figure><figcaption>Nu, i appen <small>Bold names right-aligned in one column; the Italian starts on the other side; narration across the full width. A large initial on the scene, an ornament and "Capitolo n" before each chapter. The second line has its Swedish open.</small></figcaption>${lesson('new')}</figure>
  <figure><figcaption>Förslag: namnet spelar upp <small>Tap the speaker's name to hear the line; a small ▶ under the name shows it can be tapped. ▶ leaves the right-hand column, so only sv stays there and the Italian gets about 48 px more width.</small></figcaption>${lesson('name')}</figure>
</div>
<script>
  const t = document.getElementById('theme'), cl = document.getElementById('cl');
  t.addEventListener('input', () => { document.body.className = t.value + (cl.checked ? ' show-cl' : ''); });
  cl.addEventListener('input', () => { document.body.className = t.value + (cl.checked ? ' show-cl' : ''); });
</script>
</body></html>
`;
writeFileSync(join(here, 'index.html'), html);
console.log('wrote index.html for', L.id, (html.length / 1024).toFixed(0) + ' KB');
