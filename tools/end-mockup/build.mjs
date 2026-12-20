// Builds index.html: a mockup of the lesson-end screen on the back of the book cover (Edvard, 2026-12-20).
// Shows the total score, the words understood (share of running text and of the 1 000 commonest words, met and
// known), the 1 000 commonest words as two pizzas (met, known; Edvard 2026-12-21, his pizza.png), Känd words with this
// lesson's growth (+n) and a bar to the next milestone, and the skills as a web
// that grows outwards (progress toward A1). Also: the turn from the front cover to the back, and the short note on
// leaving the word dojo. All numbers are made-up samples; nothing is computed yet.
// Reads the lesson title from app/public/content.json and the theme colours from app/src/ui/style.css; the font is
// embedded so the page works as a local file. Run: node tools/end-mockup/build.mjs [L020]
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const content = JSON.parse(readFileSync(join(root, 'app/public/content.json'), 'utf8'));
const css = readFileSync(join(root, 'app/src/ui/style.css'), 'utf8');
const themes = {};
for (const m of css.matchAll(/(?:^|\n)(:root|html\[data-theme="([a-z-]+)"\]) \{([^}]*)\}/g)) {
  themes[m[2] ?? 'italia'] = Object.fromEntries([...m[3].matchAll(/--([a-z-]+):\s*(#[0-9a-fA-F]{3,6})/g)].map(x => [x[1], x[2]]));
}
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mixHex = (a, b, p) => '#' + hex(a).map((v, i) => Math.round(v * p + hex(b)[i] * (1 - p)).toString(16).padStart(2, '0')).join('');
// A: the light theme's cover 60 % + the night theme's 40 %; B: the night theme's cover 45 % + its page 55 % (same hue, darker)
const covers = Object.fromEntries(['italia', 'venezia', 'toscana'].map(day => { const d = themes[day], nt = themes[day + '-notte'];
  return [day + '-notte', { a: mixHex(d.main, nt.main, 0.6), b: mixHex(nt.main, nt.bg, 0.45), text: d['on-main'] }]; }));
const pizzaUrl = 'data:image/png;base64,' + readFileSync(join(here, 'pizza.png')).toString('base64');
const NAMES = { italia: 'Italia', ink: 'Bläck', venezia: 'Venezia', toscana: 'Toscana', 'italia-notte': 'Italia notte', 'venezia-notte': 'Venezia notte', 'toscana-notte': 'Toscana notte' };
const font = f => 'data:font/woff2;base64,' + readFileSync(join(root, 'app/src/ui/fonts', f)).toString('base64');
const L = content.lessons.find(l => l.id === (process.argv[2] ?? 'L020'));
const n = Number(L.id.slice(1));
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ---- sample numbers (made up, roughly a learner after 20 lessons) ----
const S = {
  score: 85, right: 11, total: 13,
  met: { n: 262, plus: 14, next: 500 }, known: { n: 85, plus: 3, next: 100 },
  share: { met: 48, known: 21 }, top: { met: 190, metPlus: 9, known: 70, knownPlus: 2 },
  skills: [   // progress toward A1, 0–100, before and after this lesson
    ['Ordförråd', 20, 22], ['Grammatik', 26, 30], ['Läsa', 31, 34], ['Hörförståelse', 17, 18], ['Skriva', 18, 20], ['Tala', 11, 12],
  ],
};

// ---- the web: six spokes, rings at 25/50/75/100 %, last lesson's shape dashed, today's filled ----
const R = 74, C = 150;
const pt = (i, v) => { const a = -Math.PI / 2 + i * 2 * Math.PI / S.skills.length; return [C + Math.cos(a) * R * v / 100, C + Math.sin(a) * R * v / 100]; };
const poly = k => S.skills.map(([, ...v], i) => pt(i, v[k]).map(x => x.toFixed(1)).join(',')).join(' ');
const rings = [25, 50, 75, 100].map(r => `<polygon class="ring" points="${S.skills.map((_, i) => pt(i, r).map(x => x.toFixed(1)).join(',')).join(' ')}"/>`).join('');
const spokes = S.skills.map((_, i) => { const [x, y] = pt(i, 100); return `<line class="spoke" x1="${C}" y1="${C}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`; }).join('');
const labels = S.skills.map(([name, before, after], i) => {
  const [x, y] = pt(i, 124); const anchor = Math.abs(x - C) < 4 ? 'middle' : x > C ? 'start' : 'end';
  return `<text class="lab" x="${x.toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="${anchor}">${name}</text>`
    + `<text class="val" x="${x.toFixed(1)}" y="${(y + 12).toFixed(1)}" text-anchor="${anchor}"><tspan class="count" data-to="${after}">${after}</tspan>&#160;%<tspan class="plus" dx="4">(+${after - before})</tspan></text>`;
}).join('');
const web = `<svg class="web" viewBox="0 0 300 300" role="img" aria-label="Färdigheter, andel av A1: ${S.skills.map(([s, , v]) => `${s} ${v} %`).join(', ')}">
  ${rings}${spokes}
  <polygon class="before" points="${poly(0)}"/>
  <polygon class="after" points="${poly(1)}" data-from="${poly(0)}" data-to="${poly(1)}"/>
  ${labels}</svg>`;

const bar = (o, label, help) => `<div class="wrow"><div class="wtop"><span>${label}</span><span><b class="count" data-to="${o.n}">${o.n}</b> <span class="plus">(+${o.plus})</span></span></div>
  <div class="track" role="img" aria-label="${o.n} av ${o.next}"><div class="fill" style="--w:${(o.n / o.next * 100).toFixed(1)}%"></div></div>
  <div class="wsub">${o.next - o.n} kvar till ${o.next}${help ? ` · ${help}` : ''}</div></div>`;

// the share of the 1 000 commonest words as a pizza: the eaten part in colour, the rest a pale grey ghost
const pizza = (label, v, plus) => `<figure class="pizza"><div class="pz" data-p="${v / 10}" style="--p:${v / 10}" role="img" aria-label="${label}: ${v} av de 1 000 vanligaste orden"></div>
  <figcaption><b class="count" data-to="${v}">${v}</b> <span class="plus">(+${plus})</span><br>${label}</figcaption></figure>`;

const back = `<div class="back"><div class="inner" tabindex="-1">
  <div class="num">Lezione ${n} · finita</div>
  <div class="ttl">${esc(L.theme)}</div>
  <div class="score"><b class="count" data-to="${S.score}">${S.score}</b><span>poäng av 100</span></div>
  <p class="small">${S.right} av ${S.total} uppgifter rätt på första försöket</p>
  <div class="rule" aria-hidden="true">❦</div>
  <h3>Färdigheter · andel av A1</h3>
  ${web}
  <div class="rule" aria-hidden="true">❦</div>
  <h3>Ord</h3>
  <div class="pizzas">${pizza('mötta', S.top.met, S.top.metPlus)}${pizza('kända', S.top.known, S.top.knownPlus)}</div>
  <p class="small">av de 1 000 vanligaste orden</p>
  ${bar(S.known, 'Kända ord', 'växer mest i Dojon')}
  <div class="rule" aria-hidden="true">❦</div>
  <h3>Läsa italienska</h3>
  <p>Du har mött <b>${S.share.met}&nbsp;%</b> av orden i en vanlig italiensk text och känner <b>${S.share.known}&nbsp;%</b> väl.</p>
  <div class="btns"><button class="close">Stäng boken</button><button class="again">Gör om lektionen</button></div>
</div></div>`;

const front = `<div class="front"><div class="num">Lezione ${n}</div><div class="pic"></div><div class="ttl">${esc(L.theme)}</div></div>`;

const themeCss = Object.entries(themes).map(([k, t]) => `.t-${k} { ${Object.entries(t).map(([a, v]) => `--${a}: ${v};`).join(' ')} --cover: var(--main); --on-cover: var(--on-main); }`).join('\n')
  + '\n' + Object.entries(covers).map(([k, c]) => `.t-${k}.cover-a { --cover: ${c.a}; --on-cover: ${c.text}; } .t-${k}.cover-b { --cover: ${c.b}; --on-cover: ${c.text}; }`).join('\n');
const html = `<!DOCTYPE html>
<html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Hippolangus – slutet av en lektion, bokens baksida (mockup)</title>
<!-- Generated by build.mjs; do not edit by hand. -->
<style>
@font-face { font-family: 'EB Garamond'; font-style: normal; font-weight: 400 800; src: url(${font('eb-garamond-latin-wght-normal.woff2')}) format('woff2'); }
@font-face { font-family: 'EB Garamond'; font-style: italic; font-weight: 400 800; src: url(${font('eb-garamond-latin-wght-italic.woff2')}) format('woff2'); }
${themeCss}
body { margin: 0; background: #e9e6df; font-family: system-ui, sans-serif; }
header.ctl { position: sticky; top: 0; z-index: 5; background: #fffdf8; border-bottom: 1px solid #d4c5ac; padding: 0.6rem 1rem; display: flex; gap: 1rem; align-items: center; flex-wrap: wrap; font-size: 0.95rem; }
header.ctl h1 { font-size: 1.1rem; margin: 0 1rem 0 0; }
.notes { max-width: 62rem; margin: 1rem auto 0; padding: 0 1rem; font-size: 0.95rem; line-height: 1.45; }
.frames { display: flex; gap: 2rem; justify-content: center; flex-wrap: wrap; padding: 1.2rem 1rem 3rem; }
figure { margin: 0; } figcaption { font-size: 0.9rem; margin-top: 0.5rem; max-width: 390px; }
.phone { width: 390px; height: 844px; position: relative; overflow: hidden; border-radius: 28px; box-shadow: 0 6px 24px rgba(0,0,0,.25);
  background: var(--bg); color: var(--text); font-family: 'EB Garamond', Georgia, serif; font-size-adjust: 0.46; perspective: 1400px; }
/* the book: the front cover and the back, the back reached by turning the book over */
.book { position: absolute; inset: 16px; transform-style: preserve-3d; transition: transform 0.9s cubic-bezier(.4,.1,.25,1); }
.book.turned { transform: rotateY(180deg); }
.front, .back { position: absolute; inset: 0; box-sizing: border-box; border-radius: 4px 12px 12px 4px; background: var(--cover); color: var(--on-cover);
  backface-visibility: hidden; -webkit-backface-visibility: hidden; text-align: center;
  box-shadow: inset 10px 0 14px -8px rgba(0,0,0,.45), 0 10px 30px rgba(0,0,0,.25); }
.front::before, .back::before { content: ''; position: absolute; inset: 14px 14px 14px 22px; border: 1.5px solid color-mix(in srgb, var(--accent) 85%, transparent); border-radius: 6px; pointer-events: none; }
.front::after, .back::after { content: ''; position: absolute; inset: 20px 20px 20px 28px; border: 0.75px solid color-mix(in srgb, var(--accent) 70%, transparent); border-radius: 4px; pointer-events: none; }
.front { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.9rem; }
.front .pic { width: 56%; aspect-ratio: 1; background: linear-gradient(160deg, #9fc0d8, #d8c690 55%, #6f8a4a); border-radius: 2px;
  box-shadow: 0 0 0 4px var(--cover), 0 0 0 5px color-mix(in srgb, var(--accent) 85%, transparent), 0 3px 8px 5px rgba(0,0,0,.25); }
/* the back: the spine is on the right now, so the inner shadow and the rule's wider side swap */
.back { transform: rotateY(180deg); border-radius: 12px 4px 4px 12px; box-shadow: inset -10px 0 14px -8px rgba(0,0,0,.45), 0 10px 30px rgba(0,0,0,.25);
  overflow: hidden; }
.back::before { inset: 14px 22px 14px 14px; z-index: 1; } .back::after { inset: 20px 28px 20px 20px; z-index: 1; }
.back .inner { position: absolute; inset: 24px 32px 24px 24px; overflow-y: auto; padding: 1.2rem 0.9rem 1.4rem; scrollbar-width: none; }
.num { font-variant: small-caps; letter-spacing: 0.15em; font-size: 1rem; }
.ttl { font-size: 2.1rem; font-weight: 700; line-height: 1.1; text-wrap: balance; }
.back .ttl { font-size: 1.7rem; margin-top: 0.2rem; }
.score { display: flex; align-items: baseline; justify-content: center; gap: 0.5rem; margin-top: 1rem; }
.score b { font-size: 4rem; line-height: 1; font-weight: 700; color: color-mix(in srgb, var(--accent) 70%, var(--on-cover)); }
.score span { font-size: 1.1rem; }
.back p { margin: 0.35rem 0; font-size: 1.1rem; line-height: 1.35; } .back .small { font-size: 0.95rem; opacity: 0.85; }
.back h3 { font-variant: small-caps; letter-spacing: 0.1em; font-weight: 600; font-size: 1.05rem; margin: 0.2rem 0 0.4rem; }
.rule { color: var(--accent); margin: 0.9rem 0 0.5rem; font-size: 1.2rem; }
/* growth this lesson: green mixed with the cover text colour, so it reads on light and dark covers alike */
.plus { color: color-mix(in srgb, var(--ok) 40%, var(--on-cover)); font-weight: 600; fill: color-mix(in srgb, var(--ok) 40%, var(--on-cover)); }
.web { width: 100%; max-width: 330px; overflow: visible; display: block; margin: 0 auto; }
.web .ring { fill: none; stroke: color-mix(in srgb, var(--accent) 55%, transparent); stroke-width: 0.8; }
.web .spoke { stroke: color-mix(in srgb, var(--accent) 45%, transparent); stroke-width: 0.8; }
.web .before { fill: none; stroke: color-mix(in srgb, var(--on-cover) 55%, transparent); stroke-width: 1.2; stroke-dasharray: 3 3; }
.web .after { fill: color-mix(in srgb, var(--accent) 38%, transparent); stroke: var(--accent); stroke-width: 2; stroke-linejoin: round; }
.web .lab { fill: var(--on-cover); font-size: 13px; font-family: 'EB Garamond', Georgia, serif; }
.web .val { fill: var(--on-cover); font-size: 13px; font-weight: 700; font-family: 'EB Garamond', Georgia, serif; }
.web .val .plus { font-size: 11px; }
.wrow { text-align: left; margin: 0.5rem 0 0.8rem; }
.wtop { display: flex; justify-content: space-between; font-size: 1.1rem; } .wtop b { font-size: 1.25rem; }
.track { height: 8px; border-radius: 4px; background: color-mix(in srgb, var(--on-cover) 22%, transparent); margin-top: 0.3rem; overflow: hidden; }
.fill { height: 100%; width: var(--w); background: var(--accent); border-radius: 4px; transition: width 1s cubic-bezier(.3,.7,.3,1) 0.3s; }
.wsub { font-size: 0.9rem; opacity: 0.85; margin-top: 0.15rem; }
.btns { display: flex; flex-direction: column; gap: 0.6rem; margin-top: 1.4rem; }
.btns button { font: inherit; font-size: 1.15rem; min-height: 48px; border-radius: 10px; cursor: pointer; }
.btns .close { background: var(--accent); color: var(--on-accent); border: 1px solid var(--accent); font-weight: 600; }
.btns .again { background: transparent; color: var(--on-cover); border: 1px solid color-mix(in srgb, var(--on-cover) 50%, transparent); }
@property --p { syntax: '<number>'; inherits: true; initial-value: 0; }
:root { --pizza: url(${pizzaUrl}); }
.pizzas { display: flex; justify-content: space-around; margin: 0.4rem 0 0; }
.pizza { margin: 0; font-size: 1.05rem; line-height: 1.25; } .pizza b { font-size: 1.3rem; }
.pz { position: relative; width: 118px; height: 118px; margin: 0 auto 0.35rem; transition: --p 1.2s cubic-bezier(.3,.7,.3,1) .3s; }
.pz::before, .pz::after { content: ''; position: absolute; inset: 0; background: var(--pizza) center / contain no-repeat; }
.pz::before { filter: grayscale(1); opacity: 0.22; }
.pz::after { -webkit-mask-image: conic-gradient(#000 calc(var(--p) * 1%), transparent 0); mask-image: conic-gradient(#000 calc(var(--p) * 1%), transparent 0); }
/* the word dojo on leaving: a short note slides up and goes */
.dojo { padding: 1rem; } .dojo .top { color: var(--muted); font-size: 0.95rem; } .dojo .card { margin-top: 1rem; background: var(--paper); border: 1px solid var(--stone); border-radius: 12px; padding: 2rem 1rem; text-align: center; font-size: 2rem; }
.toast { position: absolute; left: 16px; right: 16px; bottom: 28px; background: var(--cover); color: var(--on-cover);   /* the book's colours */ border-radius: 12px; padding: 0.8rem 1rem;
  box-shadow: 0 6px 18px rgba(0,0,0,.25); font-size: 1.1rem; display: flex; justify-content: space-between; align-items: center; }
.toast .track { width: 40%; }
.play .toast { animation: toast 3.2s ease; }
@keyframes toast { 0% { transform: translateY(140%); } 12%, 82% { transform: none; } 100% { transform: translateY(140%); } }
@media (prefers-reduced-motion: reduce) { .book { transition: opacity .3s; } .fill { transition: none; } }
</style></head>
<body class="t-italia cover-b">
<header class="ctl"><h1>Slutet av en lektion: bokens baksida (mockup)</h1>
  <label>Tema <select id="theme">${Object.keys(themes).map(t => `<option value="${t}">${NAMES[t] ?? t}</option>`).join('')}</select></label>
  <label>Omslag i nattemana <select id="cover"><option value="b">B: nattemats färg, mörkare</option><option value="a">A: mellan ljusa och mörka temats</option></select></label>
  <button id="replay">Spela upp vändningen igen</button>
</header>
<div class="notes">
  <p><b>Alla siffror är påhittade exempel</b> (ungefär en elev efter 20 lektioner). Inget räknas ännu. Lektionens titel är äkta (${L.id}).</p>
  <p><b>Nytt 2026-12-21:</b> nattemana har ett mörkare omslag (välj A eller B uppe till höger), de 1 000 vanligaste orden visas som två pizzor (mötta, kända) i stället för raden "Ord du har mött", och raden om 95&nbsp;% är borta.</p>
  <p><b>Rörelsen:</b> när lektionen är klar stängs boken och vänds; baksidan visar sammanfattningen. Siffrorna räknas upp, pizzorna äts upp till sin andel, nätet växer från förra lektionens form (streckad) till dagens, och tillväxten (+n) syns i ljusgrönt. "Stäng boken" krymper den till kortet "Nästa lektion" som i dag. Med "minska rörelse": baksidan tonas in, inget räknas upp.</p>
</div>
<div class="frames">
  <figure><div class="phone" id="p1"><div class="book" id="book">${front}${back}</div></div>
    <figcaption>1 · Boken vänds och baksidan visar lektionens resultat. Baksidan går att scrolla (färdigheter, ord, läsa).</figcaption></figure>
  <figure><div class="phone" id="p2"><div class="book turned">${front}${back.replace('class="inner"', 'class="inner" id="back2"')}</div></div>
    <figcaption>2 · Samma baksida, scrollad ner till ord och läsning.</figcaption></figure>
  <figure><div class="phone" id="p3"><div class="dojo"><div class="top">← Tillbaka &nbsp; Dojo</div><div class="card" lang="it">ciao</div></div>
    <div class="toast"><span>Kända ord <b>${S.known.n}</b> <span class="plus">(+2)</span></span><div class="track"><div class="fill" style="--w:${S.known.n}%"></div></div></div></div>
    <figcaption>3 · När man lämnar Orddojon: en kort rad med Kända ord och tillväxten, som glider upp och försvinner efter ett par sekunder.</figcaption></figure>
</div>
<script>
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const setLook = () => { document.body.className = 't-' + document.getElementById('theme').value + ' cover-' + document.getElementById('cover').value; };
document.getElementById('theme').onchange = setLook; document.getElementById('cover').onchange = setLook;
const countUp = root => root.querySelectorAll('.count').forEach(el => {
  const to = Number(el.dataset.to); if (reduce) { el.textContent = to; return; }
  const t0 = performance.now(); const step = t => { const k = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
});
const grow = root => root.querySelectorAll('polygon.after').forEach(p => {
  if (reduce) return; const a = p.dataset.from.split(' ').map(s => s.split(',').map(Number)), b = p.dataset.to.split(' ').map(s => s.split(',').map(Number));
  const t0 = performance.now(); const step = t => { const k = Math.min(1, (t - t0 - 300) / 1100); const e = k < 0 ? 0 : 1 - Math.pow(1 - k, 3);
    p.setAttribute('points', a.map((q, i) => [q[0] + (b[i][0] - q[0]) * e, q[1] + (b[i][1] - q[1]) * e].map(x => x.toFixed(1)).join(',')).join(' ')); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
});
const pizzas = root => root.querySelectorAll('.pz').forEach(p => { p.style.setProperty('--p', 0); requestAnimationFrame(() => requestAnimationFrame(() => p.style.setProperty('--p', p.dataset.p))); });
const fills = root => root.querySelectorAll('.fill').forEach(f => { const w = f.style.getPropertyValue('--w'); f.style.setProperty('--w', '0%'); requestAnimationFrame(() => requestAnimationFrame(() => f.style.setProperty('--w', w))); });
function play() {
  const book = document.getElementById('book'); book.classList.remove('turned'); book.querySelector('.inner').scrollTop = 0;
  setTimeout(() => { book.classList.add('turned'); setTimeout(() => { const b = book.querySelector('.inner'); countUp(b); grow(b); fills(b); pizzas(b); }, reduce ? 0 : 800); }, 900);
  const p3 = document.getElementById('p3'); p3.classList.remove('play'); void p3.offsetWidth; setTimeout(() => p3.classList.add('play'), 400);
}
document.getElementById('replay').onclick = play;
document.getElementById('back2').scrollTop = 420;
play();
</script>
</body></html>`;
writeFileSync(join(here, 'index.html'), html);
console.log(`Wrote tools/end-mockup/index.html (${L.id}, ${Math.round(html.length / 1024)} KB)`);
