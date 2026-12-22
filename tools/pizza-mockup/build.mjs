// Builds two pages from pizzas.mjs (open them in a browser):
// - samples.html: Edvard's pizza.png next to the five samples, at the app's size (118 px) and doubled;
// - index.html: every pizza in the collection, the pizzeria shelf (collected-hot pizzas steam, cold ones don't, empty places wait),
//   the card a tap opens, the welcome screen on the next day (hot and cold), and the line on the lesson-end screen.
// Colours and font come from the app (style.css, Italia theme). Run: node tools/pizza-mockup/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pizzaSvg, PIZZAS, SAMPLES, FROM } from './pizzas.mjs';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..', '..');
const png = 'data:image/png;base64,' + readFileSync(join(root, 'app/src/ui/pizza.png')).toString('base64');
const font = f => 'data:font/woff2;base64,' + readFileSync(join(root, 'app/src/ui/fonts', f)).toString('base64');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const head = title => `<!doctype html><html lang="sv"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<style>@font-face { font-family: 'EB Garamond'; font-weight: 400 800; src: url(${font('eb-garamond-latin-wght-normal.woff2')}) format('woff2'); }
@font-face { font-family: 'EB Garamond'; font-style: italic; font-weight: 400 800; src: url(${font('eb-garamond-latin-wght-italic.woff2')}) format('woff2'); }
:root { --bg: #f7efe0; --paper: #fdfaf4; --main: #1e4731; --on-main: #fdfaf4; --text: #1d1a15; --muted: #716b5f; --accent: #e37e6a; --stone: #d4c5ac; }
body { font-family: 'EB Garamond', Georgia, serif; background: var(--bg); color: var(--text); margin: 2rem; font-size: 18px; }
h1 { margin: 0 0 .3rem; } h2 { margin: 2.2rem 0 .6rem; } .note { color: var(--muted); max-width: 60rem; }`;

// ---- samples.html ----
const sample = p => `<figure class="s">${pizzaSvg(p, { cls: 'big' })}${pizzaSvg(p, { cls: 'small' })}<figcaption><b>${esc(p.name)}</b></figcaption></figure>`;
writeFileSync(join(here, 'samples.html'), `${head('Pizzor: fem prov')}
.row { display: flex; flex-wrap: wrap; gap: 1.2rem; } .s { margin: 0; background: var(--paper); border: 1px solid var(--stone); border-radius: 10px; padding: 12px; text-align: center; }
.big { width: 240px; height: 240px; display: block; } .small { width: 118px; height: 118px; display: block; margin: 6px auto; }</style>
<h1>Pizzor i stil med pizza.png: fem prov</h1><p class="note">Först din teckning, sedan mina. Dubbel storlek och appens storlek (118 px).</p>
<div class="row"><figure class="s"><img class="big" src="${png}" alt=""><img class="small" src="${png}" alt=""><figcaption><b>pizza.png (din)</b></figcaption></figure>
${SAMPLES.map(sample).join('\n')}</div></html>`);

// ---- index.html ----
// a sample collection: which pizzas are collected, hot or cold, and when
const got = { margherita: ['hot', '9 dec'], diavola: ['hot', '10 dec'], vesuvio: ['cold', '12 dec'], 'quattro-formaggi': ['hot', '13 dec'], kebab: ['hot', '15 dec'],
  hawaii: ['cold', '18 dec'], norma: ['hot', '19 dec'], carbonara: ['hot', '20 dec'], 'la-mafia': ['hot', '22 dec'] };
// Edvard 2026-12-22: more steam streaks. Six, of different heights, curves and widths, each on its own rhythm.
const steam = `<svg class="steam" viewBox="0 0 90 44" aria-hidden="true">${[[12, 44, 14, -1], [25, 34, 12, 1], [38, 44, 10, -1], [51, 30, 12, 1], [64, 42, 14, -1], [77, 32, 10, 1]].map(([x, h, top, d]) =>
  `<path d="M${x},${h} C${x - 6 * d},${h - 8} ${x + 6 * d},${(h + top) / 2} ${x},${(h + top) / 2 - 4} C${x - 4 * d},${top + 4} ${x + 3 * d},${top} ${x},${top - 8}"/>`).join('')}</svg>`;
const slot = p => {
  const g = got[p.id];
  if (!g) return `<li class="slot empty"><div class="board"><span>?</span></div><small>&nbsp;</small></li>`;
  return `<li class="slot"><button type="button" class="board" data-id="${p.id}" aria-label="${esc(p.name)}${g[0] === 'hot' ? ', nybakad' : ''}">${pizzaSvg(p, { cls: 'pz' })}${g[0] === 'hot' ? steam : ''}</button><small>${esc(p.name)}</small></li>`;
};
const cards = Object.fromEntries(PIZZAS.map(p => [p.id, { name: p.name, from: FROM[p.from], ing: p.ing, fact: p.fact, got: got[p.id] ?? null, svg: pizzaSvg(p, { cls: 'cardpz' }) }]));
const oven = `<svg class="oven" viewBox="0 0 220 150" aria-hidden="true">
  <path d="M10,150 L10,80 C10,30 60,6 110,6 C160,6 210,30 210,80 L210,150 Z" fill="#b5543a" stroke="#05063c" stroke-width="3"/>
  ${[30, 52, 74].map(y => `<path d="M14,${y + 40} L206,${y + 40}" stroke="#8c3c28" stroke-width="2"/>`).join('')}
  <path d="M50,150 L50,96 C50,62 78,44 110,44 C142,44 170,62 170,96 L170,150 Z" fill="#2b1810" stroke="#05063c" stroke-width="3"/>
  <path d="M70,150 C66,128 80,118 84,104 C92,118 96,124 100,112 C106,124 116,120 118,104 C126,118 138,124 150,150 Z" fill="#ff9e22"/>
  <path d="M86,150 C84,136 92,130 96,122 C102,132 108,132 112,124 C118,134 126,138 132,150 Z" fill="#ffe14a"/></svg>`;
const welcome = (p, hot) => `<div class="phone welcome">
  <p class="kicker">${hot ? 'Buongiorno!' : 'Bentornato!'}</p>${oven}
  <div class="peel">${pizzaSvg(p, { cls: 'wpz' })}${hot ? steam : ''}</div>
  <h3>${hot ? 'Nybakad i dag' : 'Pizzan väntade på dig'}</h3><p class="pname">${esc(p.name)}</p>
  <p class="small">${hot ? 'Ugnen tändes när du gjorde klart en lektion i går.' : 'Den hann kallna, men den är din. Den ställs på hyllan utan ånga.'}</p>
  <button type="button" class="primary">Ställ på hyllan</button></div>`;
writeFileSync(join(here, 'index.html'), `${head('Pizzerian: mockup')}
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 1rem; max-width: 1100px; }
.grid figure { margin: 0; text-align: center; background: var(--paper); border: 1px solid var(--stone); border-radius: 10px; padding: 10px 6px 8px; }
.grid svg { width: 118px; height: 118px; } .grid figcaption { font-weight: 600; line-height: 1.15; } .grid .from { display: block; font-weight: 400; font-size: .85rem; color: var(--muted); }
.phones { display: flex; flex-wrap: wrap; gap: 2rem; align-items: flex-start; }
.phone { width: 390px; min-height: 700px; box-sizing: border-box; background: var(--bg); border: 10px solid #222; border-radius: 34px; padding: 1.2rem 1rem; position: relative; overflow: hidden; }
.top { display: flex; gap: 1rem; align-items: baseline; color: var(--main); } .top a { color: var(--main); }
.phone h2 { margin: .6rem 0 0; font-size: 2rem; } .count { color: var(--muted); margin: 0 0 .6rem; }
.shelf { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); row-gap: 0; }
.slot { text-align: center; padding: .6rem 0 .7rem; border-bottom: 9px solid #a8713f; box-shadow: 0 6px 6px -5px rgba(0,0,0,.35); position: relative; }
.slot small { display: block; font-size: .92rem; line-height: 1.1; min-height: 2.1em; margin-top: .25rem; }
.board { position: relative; width: 104px; height: 104px; margin: 0 auto; border-radius: 50%; background: #d9a066; border: 2px solid #8c5a2e; padding: 0; display: grid; place-items: center; cursor: pointer; font: inherit; }
.board .pz { width: 92px; height: 92px; } .empty .board { background: transparent; border: 2px dashed var(--stone); cursor: default; } .empty span { color: var(--stone); font-size: 1.6rem; }
.steam { position: absolute; left: 50%; top: -24px; width: 84px; height: 42px; translate: -50% 0; overflow: visible; pointer-events: none; filter: drop-shadow(0 0 1px rgba(5,6,60,.55)); }
.steam path { fill: none; stroke: #fff; stroke-width: 2.6; stroke-linecap: round; opacity: 0; animation: steam 3.2s ease-in-out infinite; }
.steam path:nth-child(1) { animation-duration: 3.4s; } .steam path:nth-child(2) { animation-delay: 1.3s; animation-duration: 2.9s; stroke-width: 2; }
.steam path:nth-child(3) { animation-delay: .6s; animation-duration: 3.8s; } .steam path:nth-child(4) { animation-delay: 2.2s; animation-duration: 3.1s; stroke-width: 2; }
.steam path:nth-child(5) { animation-delay: 1.7s; animation-duration: 3.6s; } .steam path:nth-child(6) { animation-delay: .2s; animation-duration: 3s; stroke-width: 2; }
@keyframes steam { 0% { opacity: 0; transform: translateY(8px) scaleY(.8); } 35% { opacity: .9; } 100% { opacity: 0; transform: translateY(-12px) scaleY(1.1); } }
@media (prefers-reduced-motion: reduce) { .steam path { animation: none; opacity: .7; } .steam path:nth-child(even) { display: none; } }
dialog { border: none; padding: 0; background: transparent; } dialog::backdrop { background: rgba(0,0,0,.35); }
.card, .cardstatic { width: 330px; box-sizing: border-box; background: var(--paper); border: 1px solid var(--stone); border-radius: 12px; padding: 1rem 1.1rem 1.1rem; text-align: center; box-shadow: 0 10px 30px rgba(0,0,0,.25); }
.cardpz { width: 170px; height: 170px; } .card h3, .cardstatic h3 { margin: .2rem 0 0; font-size: 1.7rem; } .card .from, .cardstatic .from { color: var(--muted); margin: 0; }
.card ul, .cardstatic ul { list-style: none; padding: 0; margin: .6rem 0; text-align: left; display: inline-block; } .card li i, .cardstatic li i { color: var(--main); font-weight: 600; }
.rule { color: var(--accent); margin: .3rem 0; } .fact { font-size: 1rem; line-height: 1.35; } .got { color: var(--muted); font-size: .95rem; }
.close { margin-top: .6rem; min-height: 44px; padding: 0 1.4rem; border-radius: 10px; border: 1.5px solid var(--main); background: transparent; color: var(--main); font: inherit; font-size: 1.05rem; }
.welcome { text-align: center; } .kicker { font-size: 1.5rem; font-style: italic; margin: .6rem 0 .4rem; color: var(--main); }
.oven { width: 260px; display: block; margin: 0 auto; } .peel { position: relative; width: 200px; margin: -42px auto 0; } .wpz { width: 200px; height: 200px; }
.peel .steam { top: -30px; width: 120px; height: 60px; }
.welcome h3 { margin: .8rem 0 0; font-size: 1.15rem; font-variant: small-caps; letter-spacing: .08em; } .pname { font-size: 2rem; font-weight: 700; margin: 0; }
.small { color: var(--muted); font-size: 1rem; } .primary { min-height: 48px; padding: 0 1.6rem; border-radius: 10px; border: none; background: var(--main); color: var(--on-main); font: inherit; font-size: 1.15rem; font-weight: 600; }
.backline { width: 390px; box-sizing: border-box; background: #1e4731; color: #fdfaf4; border-radius: 12px 4px 4px 12px; padding: 1.2rem; text-align: center; }
.backline .flame { width: 28px; vertical-align: -6px; } .backline p { margin: .3rem 0; }
</style>
<h1>Pizzerian: mockup</h1>
<p class="note">Pizzasamlingen i stället för streaks (Edvard 2026-12-22): en klar lektion tänder ugnen; nästa dag (04.00–23.59) väntar en nybakad pizza. Hämtas den senare är den kall. Ritade av Claude i stil med pizza.png. Fakta märkta UTKAST är inte kontrollerade; alla fakta ska få en källa innan de används.</p>

<h2>Alla ${PIZZAS.length} (${Object.keys(FROM).map(k => [FROM[k], PIZZAS.filter(p => p.from === k).length]).filter(x => x[1]).map(([w, n]) => `${n} ${n === 1 ? w : w === 'svensk pizzeria' ? 'svenska' : w + 'a'}`).join(', ')})</h2>
<div class="grid">${PIZZAS.map(p => `<figure>${pizzaSvg(p)}<figcaption>${esc(p.name)}<span class="from">${FROM[p.from]}</span></figcaption></figure>`).join('')}</div>

<h2>Pizzerian, kortet och välkomsten</h2>
<p class="note">Tryck på en pizza på hyllan för att öppna kortet. De som hämtades varma ångar; de kalla gör det inte. Tomma platser väntar.</p>
<div class="phones">
  <div class="phone"><div class="top"><a href="#">← Tillbaka</a></div><h2>Pizzerian</h2><p class="count">${Object.keys(got).length} av ${PIZZAS.length} pizzor</p>
    <ul class="shelf">${PIZZAS.map(slot).join('')}</ul></div>
  <div><div class="cardstatic" id="example"></div><p class="note" style="max-width:330px">Kortet för en pizza (här: den första på hyllan).</p></div>
  ${welcome(PIZZAS.find(p => p.id === 'la-mafia'), true)}
  ${welcome(PIZZAS.find(p => p.id === 'vesuvio'), false)}
</div>
<h2>Raden på lektionens baksida</h2>
<div class="backline"><p><svg class="flame" viewBox="0 0 24 30" aria-hidden="true"><path d="M12,2 C14,9 21,12 20,20 C19,26 15,29 12,29 C8,29 4,26 4,20 C4,14 9,12 9,7 C11,9 12,11 12,13 C13,10 13,6 12,2Z" fill="#ff9e22" stroke="#05063c" stroke-width="1.6"/></svg>
  <b>Ugnen är tänd.</b> I morgon väntar en nybakad pizza.</p></div>
<dialog id="dlg"><div class="card" id="card"></div></dialog>
<script>
const CARDS = ${JSON.stringify(cards)};
const html = c => c.svg + '<h3 lang="it">' + c.name + '</h3><p class="from">' + c.from + '</p><ul>' +
  c.ing.map(([it, sv]) => '<li><i lang="it">' + it + '</i> – ' + sv + '</li>').join('') + '</ul><div class="rule">❦</div><p class="fact">' + c.fact + '</p>' +
  (c.got ? '<p class="got">' + (c.got[0] === 'hot' ? 'Hämtad nybakad ' : 'Hämtad kall ') + c.got[1] + '</p>' : '');
document.getElementById('example').innerHTML = html(CARDS['margherita']);
const dlg = document.getElementById('dlg');
document.querySelectorAll('.board[data-id]').forEach(b => b.addEventListener('click', () => {
  document.getElementById('card').innerHTML = html(CARDS[b.dataset.id]) + '<button type="button" class="close">Stäng</button>';
  dlg.showModal(); dlg.querySelector('.close').onclick = () => dlg.close();
}));
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
</script></html>`);
console.log('wrote samples.html and index.html');
