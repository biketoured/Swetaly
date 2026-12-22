// Shared page for every version: sections, one large card, a quiz. A version only draws:
// window.DARK (optional) is the version for dark mode; it adds a switch.
// window.VERSION = {name, idea, draw(id, {t, still, uid, skin})} -> SVG markup inside viewBox 0 0 300 210.
(function () {
  const skin = document.body.dataset.skin, light = window.VERSION, dark = window.DARK, C = window.CARDS, q = new URLSearchParams(location.search);
  let V = light;
  const css = `
@font-face{font-family:'EB Garamond';font-style:normal;font-weight:400 800;src:url(../../app/src/ui/fonts/eb-garamond-latin-wght-normal.woff2) format('woff2')}
@font-face{font-family:'EB Garamond';font-style:italic;font-weight:400 800;src:url(../../app/src/ui/fonts/eb-garamond-latin-wght-italic.woff2) format('woff2')}
*{box-sizing:border-box}:root{--bg:#f7efe0;--paper:#fdfaf4;--main:#1e4731;--onmain:#fdfaf4;--text:#1d1a15;--muted:#716b5f;--stone:#d4c5ac;--accent:#e37e6a;--ok:#157365;--okbg:#ccf1e9;--no:#791a00;--nobg:#ffe0d8}
:root.dark{color-scheme:dark;--bg:#14201a;--paper:#1c2b23;--main:#9fd4b0;--onmain:#10201a;--text:#efe8da;--muted:#aaa395;--stone:#3d4d44;--accent:#ef8f7b;--ok:#6fd3bd;--okbg:#173b33;--no:#ff9583;--nobg:#43201a}
body{margin:0;background:var(--bg);color:var(--text);font:18px/1.45 'EB Garamond',Georgia,serif}
main{max-width:430px;margin:0 auto;padding:1rem}h1{font-size:1.5rem;margin:0}h2{font-size:1.15rem;margin:1.6rem 0 .5rem}p{margin:.2rem 0}
.grey{color:var(--muted)}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.6rem}
button{font:inherit;color:inherit;cursor:pointer}svg{display:block;width:100%;height:auto}
.card{background:var(--paper);border:1px solid var(--stone);border-radius:10px;padding:0;overflow:hidden;text-align:center}
.small{padding-bottom:.4rem}.small[aria-pressed=true]{outline:3px solid var(--main)}.it{display:block;font-weight:700;font-style:italic;font-size:1.25rem;line-height:1.3}
.sv{display:block;color:var(--muted);font-size:.95rem;line-height:1.2}.txt{padding:.7rem .9rem 1rem}.sent{font-size:1.3rem}.sent mark{background:none;color:inherit;font-weight:700;border-bottom:3px solid var(--accent)}
.again,.ans button{min-height:46px;border-radius:10px;border:0;background:var(--main);color:var(--onmain);padding:.4rem 1rem}
.ans{display:grid;grid-template-columns:1fr 1fr;gap:.5rem;padding:.7rem}.ans button{font-style:italic;font-weight:700}
.ans .right{background:var(--okbg);color:var(--ok);outline:2px solid var(--ok)}.ans .wrong{background:var(--nobg);color:var(--no);outline:2px solid var(--no)}
#big{scroll-margin-top:.5rem}.sheet{display:grid;grid-template-columns:repeat(6,150px);gap:8px;padding:8px}.sheet div{font-size:12px;text-align:center;background:var(--paper)}`;
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));
  let n = 0;
  const art = (id, o, title) => { const uid = 'u' + (++n); return `<svg viewBox="0 0 300 210" role="img" data-uid="${uid}"><title>${title}</title><g>${V.draw(id, { t: 1, still: true, uid, skin, ...o })}</g></svg>`; };
  if (q.has('sheet')) { if (dark && q.has('dark')) { V = dark; document.documentElement.classList.add('dark'); } // contact sheet for checking: ?sheet (stills) or ?sheet=0.5 (moment t of the movement)
    const t = q.get('sheet'); const only = t !== '' ? C.filter(c => c.kind === 'way') : C;
    document.body.innerHTML = '<div class="sheet">' + only.map(c => `<div>${art(c.id, t !== '' ? { t: +t, still: false } : {}, '')}${c.it} · ${c.sv}</div>`).join('') + '</div>'; return;
  }
  const hl = c => c.s.replace(c.hl, `<mark>${c.hl}</mark>`);
  const card = c => `<button type="button" class="card small" data-id="${c.id}">${art(c.id, {}, c.t)}<span class="it" lang="it">${c.it}</span><span class="sv">${c.sv}</span></button>`;
  const calm = matchMedia('(prefers-reduced-motion: reduce)'); let big, raf = 0, now = q.get('id') || 'su', last = '';
  function build() {
  document.body.innerHTML = `<main>${dark ? `<button type="button" class="again" id="mode" style="float:right">${V === dark ? 'Ljust läge' : 'Mörkt läge'}</button>` : ''}<h1>${V.name}</h1><p class="grey">${V.idea}</p>
<h2>I lektionen</h2><div class="card" id="big"></div>
<h2>Var? Platsen (stilla bilder)</h2><div class="grid">${C.filter(c => c.kind === 'place').map(card).join('')}</div>
<h2>Vart? Riktningen (rör sig när du trycker)</h2><div class="grid">${C.filter(c => c.kind === 'way').map(card).join('')}</div>
<h2>Öva</h2><div class="card" id="quiz"></div></main>`;
  big = document.getElementById('big');
  document.querySelectorAll('.small').forEach(b => b.addEventListener('click', () => show(b.dataset.id, true)));
  document.getElementById('mode')?.addEventListener('click', () => { cancelAnimationFrame(raf); setMode(V !== dark); document.getElementById('mode').focus(); });
  show(now, false); quiz();
  }
  function setMode(on) { V = on ? dark : light; document.documentElement.classList.toggle('dark', on); build(); }
  function play(svg, c) {
    cancelAnimationFrame(raf); if (c.kind !== 'way' || calm.matches) return;
    const g = svg.querySelector('g'), uid = svg.dataset.uid, D = 1600; let t0 = null;
    const f = now => { t0 ??= now; const k = Math.min(1, (now - t0) / D), t = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
      g.innerHTML = V.draw(c.id, k < 1 ? { t, still: false, uid, skin } : { t: 1, still: true, uid, skin }); if (k < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f);
  }
  function show(id, move) {
    const c = C.find(x => x.id === id); now = id;
    big.innerHTML = `${art(id, {}, c.t)}<div class="txt"><span class="it" lang="it">${c.it}</span><p class="sent" lang="it">${hl(c)}</p><p class="grey">${c.t}</p>${c.kind === 'way' ? '<button type="button" class="again">Visa igen</button>' : ''}</div>`;
    document.querySelectorAll('[data-id]').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
    const svg = big.querySelector('svg'); big.querySelector('.again')?.addEventListener('click', () => play(svg, c));
    if (move) { big.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' }); setTimeout(() => { if (svg.isConnected) play(svg, c); }, 450); }
  }
  function quiz() {
    const pick = a => a[Math.floor(Math.random() * a.length)];
    let c; do c = pick(C); while (c.id === last); last = c.id;
    const ok = x => x.id !== c.id && x.kind === c.kind && x.it !== c.it && !(c.not || []).includes(x.id) && !(x.not || []).includes(c.id);
    const opts = [c]; for (const x of C.filter(ok).sort(() => Math.random() - .5)) if (opts.length < 4 && !opts.some(o => o.it === x.it)) opts.push(x);
    opts.sort(() => Math.random() - .5);
    const el = document.getElementById('quiz');
    el.innerHTML = `${art(c.id, {}, 'Teckning till frågan')}<p class="sent" style="margin-top:.6rem">${c.kind === 'way' ? (/^di/.test(c.id) ? 'Vad ropar du till fåret?' : 'Vart går fåret?') : c.many ? 'Var är fåren?' : 'Var är fåret?'}</p><div class="ans">${opts.map(o => `<button type="button" lang="it" data-ok="${o.id === c.id ? 1 : ''}">${o.it}</button>`).join('')}</div><p class="grey" aria-live="polite">&nbsp;</p>`;
    el.querySelectorAll('.ans button').forEach(b => b.addEventListener('click', () => { const r = !!b.dataset.ok; b.className = r ? 'right' : 'wrong'; if (!/^[✓✗]/.test(b.textContent)) b.prepend(r ? '✓ ' : '✗ ');
      el.querySelector('[aria-live]').textContent = r ? c.t : 'Inte riktigt. Titta en gång till.'; if (r && !el.querySelector('.again')) { const m = Object.assign(document.createElement('button'), { type: 'button', className: 'again', textContent: 'Nästa bild' }); m.style.marginBottom = '.8rem'; m.onclick = quiz; el.append(m); } }));
  }
  setMode(!!dark && q.has('dark'));
})();
