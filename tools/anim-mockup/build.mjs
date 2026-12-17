// Animation mockup (Edvard, 2026-12-17): one HTML file to double-click, with no server. The two samples of the design
// page (app/src/ui/AnimSamples.tsx), plus a book around the lesson and screen changes (flow.mjs; not on the design
// page). Embeds the app's whole stylesheet (all colour themes and the "Animation samples" CSS), the font and one
// painting sample, so it looks like the app. The markup copies AnimSamples.tsx by hand: if the samples change there,
// change them here too. Run: node tools/anim-mockup/build.mjs → tools/anim-mockup/index.html
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as flow from './flow.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const font = f => 'data:font/woff2;base64,' + readFileSync(join(root, 'app/src/ui/fonts', f)).toString('base64');
let css = readFileSync(join(root, 'app/src/ui/style.css'), 'utf8')
  .replace(/url\(\.\/fonts\/([\w-]+\.woff2)\)/g, (_, f) => `url(${font(f)})`);
if (css.includes('url(./fonts/')) throw new Error('a font was not embedded');
const jpeg = id => 'data:image/jpeg;base64,' + readFileSync(join(root, 'app/public/paintings', id + '.jpg')).toString('base64');
const painting = jpeg('matera'), coverPainting = jpeg('sorrento');
if (!css.includes('.hd-circle')) throw new Error('style.css has no animation-sample CSS');
const themes = [...css.matchAll(/html\[data-theme="([a-z-]+)"\]/g)].map(m => m[1]).filter((t, i, a) => a.indexOf(t) === i);

const check = (late = false) => `<svg class="hd hd-mark${late ? ' d1' : ''}" viewBox="0 0 40 32" aria-hidden="true"><path pathLength="1" d="M5 17 C8 19 11 22 14 27 C19 17 26 9 36 4"/></svg>`;
const cross = `<svg class="hd hd-mark" viewBox="0 0 40 32" aria-hidden="true"><path pathLength="1" d="M9 6 C15 12 22 20 30 27"/><path class="d1" pathLength="1" d="M31 5 C24 12 16 20 10 27"/></svg>`;
const under = (t, d = 'd1') => `<span class="hd-under">${t}<svg class="hd" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path class="${d}" pathLength="1" d="M2 6 C25 3 55 8 98 4"/></svg></span>`;
const circled = t => `<span class="hd-circle">${t}<svg class="hd" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path class="d1 slow" pathLength="1" d="M62 7 C30 2 4 14 6 32 C8 52 50 60 82 48 C102 38 98 12 70 6 C58 4 46 6 38 10"/></svg></span>`;
const calm = `<label class="anim-calmtoggle"><input type="checkbox" class="calm"> Lugn version (som med "minska rörelse")</label>`;

const tiers = `
<div class="fb ok hd-box"><div class="label">${check()} Rätt!</div><div class="answer">${under('<span lang="it">Sono svedese.</span>')}</div></div>
<div class="fb ok slip hd-box"><div class="label">${check()} Rätt, med ett litet stavfel</div><div class="answer"><span lang="it">Sono sved${circled('e')}se.</span></div>
  <p class="muted">Du skrev <i>svedse</i>: ringen visar bokstaven som saknades.</p></div>
<div class="fb almost hd-box"><div class="label">Nästan</div><div class="answer"><span lang="it">no${circled('nn')}a</span></div>
  <p>Dubbelt n: <b><i>nonna</i></b> (mormor). <b><i>Nona</i></b> betyder den nionde.</p></div>
<div class="fb wrong hd-box"><div class="label">${cross} Inte riktigt</div><div class="answer"><span lang="it">${under('Non', 'd2')} sono tedesco.</span></div>
  <p><b><i>Non</i></b> står före verbet: <b><i>non sono</i></b>.</p></div>`;

const turns = [['nu', 'Som nu', 'nästa kort byts in direkt'], ['lagg', 'Lägg ett blad', 'ett nytt papper läggs ovanpå högen'], ['vand', 'Vänd blad', 'kortet vänds som en boksida']];

const html = `<!DOCTYPE html>
<html lang="sv" data-theme="italia" data-itstyle="italic"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Animationer: prov</title>
<style>
${css}
/* the mockup page itself */
body.mock { margin: 0; }
.mockhead { position: sticky; top: 0; z-index: 50; background: var(--paper); border-bottom: 1px solid var(--stone); padding: 0.5rem 1rem; display: flex; gap: 1.5rem; align-items: center; flex-wrap: wrap; }
.mockhead h1 { font-size: 1.2rem; margin: 0; }
.mockhead select { font-size: 1rem; padding: 0.3rem; width: auto; }
.phones { display: flex; flex-wrap: wrap; gap: 2rem; justify-content: center; padding: 1.5rem 1rem; }
.phone { width: 390px; min-height: 780px; border: 1px solid var(--stone); border-radius: 18px; background: var(--bg); box-shadow: 0 2px 10px rgba(0,0,0,.08); overflow: hidden; }
.phone main { padding-bottom: 2rem; }
.mocknote { max-width: 50rem; margin: 0 auto 2rem; padding: 0 1rem; }
${flow.css}
</style></head>
<body class="mock">
<div class="mockhead"><h1>Animationer: prov</h1>
  <label>Färgtema <select id="theme"><option value="italia">italia</option>${themes.map(t => `<option value="${t}">${t}</option>`).join('')}</select></label>
</div>
<div class="phones">
  <div class="phone"><main id="hand">
    <h2>Handritade svar</h2>
    <p class="muted">Som en lärares penna: bocken, krysset och strecken ritas fram på en halv sekund, en gång. Ingen ring och inget skak.</p>
    <div class="row"><button type="button" class="primary" id="replay">Spela igen</button></div>
    ${calm}
    <div id="tiers">${tiers}</div>
  </main></div>
  <div class="phone"><main id="paper">
    <h2>Papperskänsla</h2>
    <p class="muted">Bara mellan uppgifterna, aldrig medan du läser eller skriver. Under en halv sekund.</p>
    <fieldset class="anim-turns"><legend>Byte av kort</legend>
      ${turns.map(([v, n, w]) => `<label><input type="radio" name="turn" value="${v}"${v === 'lagg' ? ' checked' : ''}> ${n} <span class="muted">(${w})</span></label>`).join('\n      ')}
    </fieldset>
    ${calm}
    <div class="anim-pile turn-lagg" id="pile"></div>
    <div class="row"><button type="button" class="primary" id="next">Nästa kort</button></div>
  </main></div>
${flow.html}
</div>
<p class="muted mocknote">Samma prov som på designsidan (#/design), byggt ${new Date().toISOString().slice(0, 10)} från appens style.css. Inget av det här finns i appen ännu.</p>
<script>
const SHEETS = [['Översätt', 'Jag är svensk.'], ['Välj rätt ord', 'Il gatto ___ nero. (è / ha)'], ['Lyssna och skriv', '🔊 Tryck för att höra meningen.']];
const $ = s => document.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('.calm').forEach(box => {
  const main = box.closest('.flow') ?? box.closest('main');
  box.checked = reduce; main.classList.toggle('anim-calm', reduce);
  box.onchange = () => main.classList.toggle('anim-calm', box.checked);
});
$('#theme').onchange = e => { document.documentElement.dataset.theme = e.target.value; };
// replay: put the four boxes back, so every animation starts again
const tiersHtml = $('#tiers').innerHTML;
$('#replay').onclick = () => { $('#tiers').innerHTML = tiersHtml; };
// the card pile
let at = 0, turn = 'lagg';
const pile = $('#pile');
const sheet = (i, cls) => { const d = document.createElement('div'); d.className = 'anim-sheet ' + cls;
  d.innerHTML = '<div class="muted">' + SHEETS[i][0] + ' · kort ' + (i + 1) + ' av ' + SHEETS.length + '</div><p class="big">' + SHEETS[i][1] + '</p>'; return d; };
const draw = (leaving, entering) => {
  pile.className = 'anim-pile turn-' + turn; pile.innerHTML = '';
  if (turn !== 'nu') { const u = document.createElement('div'); u.className = 'anim-sheet under'; pile.append(u); }
  if (leaving !== null) { const o = sheet(leaving, 'out'); o.onanimationend = () => o.remove(); pile.append(o); }
  pile.append(sheet(at, entering));
};
draw(null, '');
$('#next').onclick = () => { const was = at; at = (at + 1) % SHEETS.length; draw(turn === 'nu' ? null : was, turn === 'nu' ? '' : 'in'); };
document.querySelectorAll('input[name=turn]').forEach(r => { r.onchange = () => { turn = r.value; draw(null, ''); }; });
${flow.js(painting, coverPainting)}
</script>
</body></html>
`;
writeFileSync(join(root, 'tools/anim-mockup/index.html'), html);
console.log(`✓ tools/anim-mockup/index.html (${Math.round(html.length / 1024)} KB; themes: italia, ${themes.join(', ')})`);
