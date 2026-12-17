// The second round of samples (Edvard, 2026-12-17: "sleek, soft and fast"; a book that opens and closes around a
// lesson; the dot pictures in transitions). Used by build.mjs; CSS, markup and script for two more phones:
//   3. Bok: the next-lesson card grows into a closed book (the lesson's picture in mosaic on the cover, a double rule
//      round the edges); a swipe to the left (or a tap) opens it onto the lesson; at the end the book closes and the
//      main page's picture paints itself in, dot by dot (or tile by tile). Half the speed of the first try.
//   4. Byte av skärm: three ways to go from one screen to another: as now (a cut), a soft slide, a dot curtain.
//   5. Små detaljer: before/after for small polish: button press, a progress bar that glides, no grey tap flash.
// The painting code is a copy of app/src/ui/painting.ts (dots and mosaic), drawn in batches so it can be watched.

export const css = `
/* 3. the book */
.phone.flow { position: relative; height: 780px; perspective: 800px; }
.flow .scr { position: absolute; inset: 0; overflow-y: auto; background: var(--bg); }
.flow .scr[hidden] { display: none; }
.flow canvas.painting { height: 230px; opacity: 1; } /* the app fades it in with .shown; the mockup paints it in instead */
.flow .homehero { height: 230px; margin: 0; }
.flow .homehead { margin-top: -60px; padding: 0 1rem; }
.flow .lessonpage main { padding-top: 0.5rem; }
.cover { position: absolute; z-index: 10; border-radius: 4px 12px 12px 4px; background: var(--main); color: var(--on-main); overflow: hidden;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.9rem; text-align: center; touch-action: pan-y; user-select: none;
  transform-origin: left center; backface-visibility: hidden; box-shadow: inset 10px 0 14px -8px rgba(0,0,0,.45), 0 10px 30px rgba(0,0,0,.25); }
/* a double rule round the edges, as on a cloth-bound book */
.cover::before { content: ''; position: absolute; inset: 14px 14px 14px 22px; border: 1.5px solid color-mix(in srgb, var(--accent) 85%, transparent); border-radius: 6px; pointer-events: none; }
.cover::after { content: ''; position: absolute; inset: 20px 20px 20px 28px; border: 0.75px solid color-mix(in srgb, var(--accent) 70%, transparent); border-radius: 4px; pointer-events: none; }
.cover .num { font-variant: small-caps; letter-spacing: 0.15em; font-size: 1rem; }
.cover .ttl { font-size: 2.1rem; font-weight: 700; padding: 0 2rem; line-height: 1.1; }
/* the lesson's own picture, in mosaic, set into the cover in a thin gold frame */
.cover canvas.coverpic { width: min(56%, 210px); aspect-ratio: 1; display: block; border-radius: 2px;
  box-shadow: 0 0 0 4px var(--main), 0 0 0 5px color-mix(in srgb, var(--accent) 85%, transparent), 0 3px 8px 5px rgba(0,0,0,.25); }
.cover .hint { position: absolute; bottom: 88px; left: 0; right: 0; font-size: 0.95rem; opacity: 0.85; }
.cover .cback { position: absolute; top: 26px; left: 34px; z-index: 1; color: var(--on-main); min-height: 44px; padding: 0.25rem 0.4rem; }
.cover[hidden] { display: none; }
/* half the speed of the first sample (Edvard, 2026-12-17): the card grows into the book in 0.56 s, the cover swings in 0.9 s */
.cover.grow { transition: left .56s cubic-bezier(.3,.7,.3,1), top .56s cubic-bezier(.3,.7,.3,1), width .56s cubic-bezier(.3,.7,.3,1), height .56s cubic-bezier(.3,.7,.3,1), border-radius .56s, opacity .56s; }
.cover.swing { transition: transform .9s cubic-bezier(.45,.05,.35,1); }
.cover.waiting { animation: cover-nudge 1.1s ease-in-out .4s 1; }
@keyframes cover-nudge { 0%, 100% { transform: rotateY(0); } 45% { transform: rotateY(-16deg); } }
.flow .lessonpage.shade { animation: sheet-shade .9s ease-out both; }
.anim-calm .cover.swing { transition: opacity .3s; } .anim-calm .cover.waiting { animation: none; }
.anim-calm .cover.grow { transition: opacity .3s; }
.flow .ctl { position: absolute; z-index: 20; left: 0; right: 0; bottom: 0; background: color-mix(in srgb, var(--paper) 94%, transparent);
  border-top: 1px solid var(--stone); padding: 0.4rem 0.9rem; font-size: 0.95rem; }
.flow .ctl label { display: inline-flex; align-items: center; gap: 0.3rem; min-height: 40px; margin-right: 0.8rem; }
.flow .ctl select { width: auto; font-size: 0.95rem; padding: 0.2rem; }
/* 4. screen changes */
.scrA, .scrB { padding-top: 0.5rem; }
.flow .scr.slide-in { animation: scr-in .26s cubic-bezier(.2,.7,.3,1) both; }
.flow .scr.slide-out { animation: scr-out .2s ease-in both; }
@keyframes scr-in { from { opacity: 0; transform: translateX(28px); } to { opacity: 1; transform: none; } }
@keyframes scr-out { to { opacity: 0; transform: translateX(-16px); } }
.anim-calm .flow .scr.slide-in, .anim-calm.flow .scr.slide-in { animation: hd-fade .2s both; }
.anim-calm .flow .scr.slide-out, .anim-calm.flow .scr.slide-out { animation: hd-fade .15s reverse both; }
/* 5. small polish, on when .polish is set */
.polish button { -webkit-tap-highlight-color: transparent; transition: transform .08s ease-out, filter .08s; }
.polish button:active { transform: scale(0.97); filter: brightness(0.94); }
.polish .bar > div { transition: width .35s cubic-bezier(.3,.7,.3,1); }
.anim-calm.polish button:active { transform: none; }
@property --dot { syntax: '<length>'; inherits: false; initial-value: 0px; }
.curtain { position: absolute; inset: 0; z-index: 15; pointer-events: none; --dot: 0px;
  background: radial-gradient(circle, var(--main) var(--dot), transparent calc(var(--dot) + 0.6px)) 0 0 / 22px 22px; }
.curtain.cover-on { animation: dot-on .24s ease-in both; } .curtain.cover-off { animation: dot-on .26s ease-out reverse both; }
@keyframes dot-on { from { --dot: 0px; } to { --dot: 16.5px; } }
.anim-calm .curtain { display: none; }
`;

export const html = `
  <div class="phone flow" id="book">
    <div class="scr homepage">
      <div class="homehero"><canvas class="painting" id="bookpaint"></canvas></div>
      <main class="home"><div class="homehead"><div class="place">Matera, Basilicata</div><h1>Buongiorno</h1></div>
        <button type="button" class="nextlesson" id="openbook"><span class="nl-kind">Nästa lektion</span><span class="nl-title">L005 · Ho fame!</span><span class="nl-go">Starta · ≈ 10 min</span></button>
        <p class="muted">Tryck på lektionen: kortet blir en bok. Svep omslaget åt vänster (eller tryck på det) för att öppna. Klar med lektionen: boken stängs och bilden målas fram igen.</p>
      </main>
    </div>
    <div class="scr lessonpage" hidden>
      <main>
        <div class="top"><button type="button" class="link" id="closebook1">← Tillbaka</button><span class="title">L005 · Ho fame!</span></div>
        <div class="bar"><div style="width: 8%"></div></div>
        <h1>Ho fame!</h1>
        <p class="tl"><span class="dropcap">A</span>xel och Teresa har gått hela förmiddagen. Magen kurrar, och i en gränd luktar det nybakat …</p>
        <button type="button" class="primary" id="closebook">Hoppa till slutet (för provet)</button>
      </main>
    </div>
    <div class="cover" hidden tabindex="0" role="button" aria-label="Öppna boken"><button type="button" class="link cback">← Tillbaka</button><div class="num">Lezione 5</div><canvas class="coverpic" aria-hidden="true"></canvas><div class="ttl">Ho fame!</div><div class="hint">Svep åt vänster för att öppna ←</div></div>
    <div class="ctl"><label><input type="checkbox" class="calm"> Lugn version</label>
      <label>Bilden <select id="paintstyle"><option value="dots">prickar</option><option value="mosaic">mosaik</option></select></label></div>
  </div>
  <div class="phone flow" id="swap">
    <div class="scr scrA"><main>
      <h2>Byte av skärm</h2>
      <p class="muted">I dag byts skärmen på ett ögonblick, utan övergång. Prova tre sätt mellan två skärmar.</p>
      <fieldset class="anim-turns"><legend>Övergång</legend>
        <label><input type="radio" name="swap" value="cut"> Som nu <span class="muted">(direkt)</span></label>
        <label><input type="radio" name="swap" value="slide" checked> Mjuk glidning <span class="muted">(0,25 s)</span></label>
        <label><input type="radio" name="swap" value="dots"> Prickridå <span class="muted">(0,5 s, prickarna från bilderna)</span></label>
      </fieldset>
      <button type="button" class="primary" data-go="B">Till Ordlista →</button>
    </main></div>
    <div class="scr scrB" hidden><main>
      <div class="top"><button type="button" class="link" data-go="A">← Tillbaka</button></div>
      <h1>Ordlista</h1>
      <div class="card"><b><i>ciao</i></b> · hej; hej då</div><div class="card"><b><i>essere</i></b> · att vara</div><div class="card"><b><i>la fame</i></b> · hungern</div>
    </main></div>
    <div class="curtain" hidden></div>
    <div class="ctl"><label><input type="checkbox" class="calm"> Lugn version</label></div>
  </div>
  <div class="phone flow polish" id="small">
    <div class="scr"><main>
      <h2>Små detaljer</h2>
      <p class="muted">Tre små saker som gör appen mjukare. Växla mellan före och efter och tryck på knapparna.</p>
      <label class="anim-calmtoggle"><input type="checkbox" id="polish" checked> Efter (avbocka = som i dag)</label>
      <div class="bar"><div id="pbar" style="width: 10%"></div></div>
      <ul><li>Knappen trycks ned en aning när du trycker (i dag händer inget förrän nästa skärm).</li>
        <li>Framstegsstapeln glider i stället för att hoppa.</li>
        <li>Ingen grå blixt över knappen när du trycker på Android.</li></ul>
      <button type="button" class="primary" id="pnext">Nästa uppgift</button>
      <div class="row" style="margin-top: 1rem"><button type="button">Vet inte</button><button type="button">Ledtråd</button><button type="button" class="solid">Kontrollera</button></div>
    </main></div>
    <div class="ctl"><label><input type="checkbox" class="calm"> Lugn version</label></div>
  </div>`;

export const js = (painting, coverPainting) => `
// ---- the painting, copied from app/src/ui/painting.ts, drawn in batches so it paints itself in ----
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function rgb2hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return [0, 0, l * 100]; const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s * 100, l * 100]; }
function boxBlur(px, w, h, radius, passes = 3) { const tmp = new Float32Array(px.length), span = radius * 2 + 1;
  for (let p = 0; p < passes; p++) {
    for (let y = 0; y < h; y++) for (let c = 0; c < 3; c++) { let sum = 0; for (let i = -radius; i <= radius; i++) sum += px[(y * w + Math.min(w - 1, Math.max(0, i))) * 4 + c];
      for (let x = 0; x < w; x++) { tmp[(y * w + x) * 4 + c] = sum / span; sum += px[(y * w + Math.min(w - 1, x + radius + 1)) * 4 + c] - px[(y * w + Math.max(0, x - radius)) * 4 + c]; } }
    for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) { let sum = 0; for (let i = -radius; i <= radius; i++) sum += tmp[(Math.min(h - 1, Math.max(0, i)) * w + x) * 4 + c];
      for (let y = 0; y < h; y++) { px[(y * w + x) * 4 + c] = sum / span; sum += tmp[(Math.min(h - 1, y + radius + 1) * w + x) * 4 + c] - tmp[(Math.max(0, y - radius) * w + x) * 4 + c]; } } } }
const mainImg = new Image(); mainImg.src = '${painting}';
const coverImg = new Image(); coverImg.src = '${coverPainting}'; // the lesson's own picture (a stand-in: lessons have no picture yet)
/** Plans every dab or tile (as in painting.ts), then draws them over 'ms' milliseconds; 0 = at once. o: { img, W, H, tile (mosaic, px) }. */
function paintIn(canvas, style, ms, o = {}) {
  const img = o.img ?? mainImg;
  if (!img.naturalWidth) { img.addEventListener('load', () => paintIn(canvas, style, ms, o), { once: true }); return; }
  const W = o.W ?? canvas.clientWidth, H = o.H ?? canvas.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const iw = img.naturalWidth, ih = img.naturalHeight, off = document.createElement('canvas'); off.width = iw; off.height = ih;
  const oc = off.getContext('2d', { willReadFrequently: true }); oc.drawImage(img, 0, 0);
  const sharp = oc.getImageData(0, 0, iw, ih), src = new Uint8ClampedArray(sharp.data); boxBlur(src, iw, ih, 1);
  const k = Math.max(W / iw, H / ih), ox = (W - iw * k) / 2, oy = (H - ih * k) / 2, R = rng(7);
  const cs = getComputedStyle(document.documentElement), bg = cs.getPropertyValue('--bg').trim(), grout = cs.getPropertyValue('--stone').trim();
  const tone = (x, y, hueJ, lightJ, lift) => { const sx = Math.min(iw - 1, Math.max(0, Math.floor((x - ox) / k))), sy = Math.min(ih - 1, Math.max(0, Math.floor((y - oy) / k)));
    const i = (sy * iw + sx) * 4; let [h, s, l] = rgb2hsl(src[i], src[i + 1], src[i + 2]); h += (R() - 0.5) * hueJ;
    s = Math.min(100, s * 1.25 + (R() - 0.5) * 10); l = Math.max(4, Math.min(97, 50 + (l - 50) * 1.15 + (R() - 0.5) * lightJ + lift));
    return 'hsl(' + h.toFixed(1) + ' ' + s.toFixed(1) + '% ' + l.toFixed(1) + '%)'; };
  const marks = []; // [draw function] in painting order; each layer shuffled, so it builds up all over at once
  const shuffled = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  let base = null;
  if (style === 'mosaic') {
    base = () => { ctx.fillStyle = grout; ctx.fillRect(0, 0, W, H); };
    const t = o.tile ?? 3, tiles = [];
    for (let y = 0; y < H + t; y += t) { const shift = (R() - 0.5) * t * 0.5;
      for (let x = -t; x < W + t; x += t) { const cx = x + shift + t / 2, cy = y + t / 2, size = t * (0.84 + R() * 0.1), rot = (R() - 0.5) * 0.16, col = tone(cx, cy, 8, 8, 0), hh = size * (0.9 + R() * 0.12);
        tiles.push(() => { ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.fillStyle = col; ctx.fillRect(-size / 2, -size / 2, size, hh); ctx.restore(); }); } }
    marks.push(...shuffled(tiles));
  } else {
    const blur = new ImageData(new Uint8ClampedArray(sharp.data), iw, ih); boxBlur(blur.data, iw, ih, 1);
    const bc = document.createElement('canvas'); bc.width = iw; bc.height = ih; bc.getContext('2d').putImageData(blur, 0, 0);
    base = (a) => { ctx.globalAlpha = a; ctx.drawImage(bc, ox, oy, iw * k, ih * k); ctx.globalAlpha = 1; };
    const layer = (step, rMin, rMax, alpha, lightJ, lift) => { const out = [];
      for (let y = -step / 2; y < H + step; y += step) for (let x = -step / 2; x < W + step; x += step) {
        const cx = x + (R() - 0.5) * step * 1.1, cy = y + (R() - 0.5) * step * 1.1, rad = rMin + R() * (rMax - rMin), col = tone(cx, cy, 14, lightJ, lift), ry = rad * (0.8 + R() * 0.35), rot = R() * Math.PI;
        out.push(() => { ctx.globalAlpha = alpha; ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(cx, cy, rad, ry, rot, 0, Math.PI * 2); ctx.fill(); }); }
      return shuffled(out); };
    const d = 2; marks.push(...layer(d * 1.6, d * 0.9, d * 1.3, 0.45, 6, 0), ...layer(d, d * 0.42, d * 0.62, 0.9, 12, 0), ...layer(d * 2.2, d * 0.18, d * 0.3, 0.85, 10, 8));
  }
  if (!ms) { base(1); marks.forEach(f => f()); ctx.globalAlpha = 1; return; }
  // the smudge underneath comes in faintly first (dots), or the grout (mosaic); then the marks, a share per frame
  base(0.35);
  let done = 0; const t0 = performance.now();
  const step = now => { const share = Math.min(1, (now - t0) / ms), eased = 1 - Math.pow(1 - share, 2), upto = Math.floor(eased * marks.length);
    for (; done < upto; done++) marks[done](); ctx.globalAlpha = 1; if (share < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

// ---- 3. the book: tap the card, it grows into a closed book; swipe the cover to the left (or tap it) to open ----
const book = document.querySelector('#book'), cover = book.querySelector('.cover'), homeP = book.querySelector('.homepage'), lessonP = book.querySelector('.lessonpage');
const calmIn = el => el.classList.contains('anim-calm');
const bookPaint = () => paintIn(document.querySelector('#bookpaint'), document.querySelector('#paintstyle').value, calmIn(book) ? 0 : 900);
const rectIn = (el, box) => { const a = el.getBoundingClientRect(), b = box.getBoundingClientRect(); return { left: a.left - b.left, top: a.top - b.top, width: a.width, height: a.height }; };
const place = r => Object.assign(cover.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
const full = () => ({ left: 0, top: 0, width: book.clientWidth, height: book.clientHeight });
const wait = ms => new Promise(r => setTimeout(r, ms));
const swingTo = deg => { cover.style.transform = deg ? 'rotateY(' + deg + 'deg)' : ''; };
const coverPic = () => { const s = Math.min(book.clientWidth * 0.56, 210); paintIn(cover.querySelector('.coverpic'), 'mosaic', 0, { img: coverImg, W: s, H: s, tile: 6 }); };
let state = 'home'; // home → growing → closed (waiting for the swipe) → opening → open → closing → home
document.querySelector('#openbook').onclick = async () => {
  if (state !== 'home') return; state = 'growing';
  const card = rectIn(document.querySelector('#openbook'), book);
  cover.className = 'cover'; swingTo(0); cover.style.opacity = ''; cover.hidden = false; place(card); coverPic();
  cover.getBoundingClientRect(); cover.classList.add('grow'); place(full());     // the card grows into a closed book
  await wait(580);
  homeP.hidden = true; lessonP.hidden = false;                                    // the lesson waits under the cover
  cover.className = 'cover waiting'; state = 'closed'; cover.focus({ preventScroll: true });
};
const openFrom = async deg => {                                                  // the cover swings the rest of the way
  state = 'opening';
  lessonP.classList.remove('shade'); void lessonP.offsetWidth; lessonP.classList.add('shade');
  const left = 1 - Math.abs(deg) / 105;
  cover.className = 'cover swing'; cover.style.transitionDuration = Math.max(0.25, 0.9 * left) + 's'; swingTo(deg); cover.getBoundingClientRect();
  if (calmIn(book)) cover.style.opacity = '0'; else swingTo(-105);
  await wait(Math.max(250, 900 * left) + 30);
  cover.hidden = true; cover.style.transitionDuration = ''; cover.style.opacity = ''; swingTo(0); state = 'open';
};
// the swipe: the cover follows the finger; let go past a third of the way, or with a flick, and it opens; else it falls back
let drag = null;
cover.addEventListener('pointerdown', e => {
  if (state !== 'closed' || e.target.closest('.cback')) return;
  drag = { x0: e.clientX, t0: performance.now(), deg: 0, moved: false };
  cover.setPointerCapture(e.pointerId); cover.className = 'cover';
});
cover.addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = drag.x0 - e.clientX; if (Math.abs(dx) > 6) drag.moved = true;
  drag.deg = -Math.min(105, Math.max(0, dx / cover.clientWidth * 150)); if (!calmIn(book)) swingTo(drag.deg);
});
cover.addEventListener('pointerup', async e => {
  if (!drag) return; const d = drag; drag = null;
  const speed = (d.x0 - e.clientX) / Math.max(1, performance.now() - d.t0);   // px per ms; a flick is above 0.5
  if (!d.moved || d.deg < -35 || speed > 0.5) { openFrom(d.moved ? d.deg : 0); return; }  // a tap opens too
  cover.className = 'cover swing'; cover.style.transitionDuration = '0.35s'; swingTo(0);
  await wait(380); cover.style.transitionDuration = ''; cover.className = 'cover'; state = 'closed';
});
cover.addEventListener('keydown', e => { if (state === 'closed' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openFrom(0); } });
cover.querySelector('.cback').onclick = async () => {                           // changed your mind: back to the card
  if (state !== 'closed') return; state = 'growing';
  lessonP.hidden = true; homeP.hidden = false;
  const card = rectIn(document.querySelector('#openbook'), book);
  cover.className = 'cover grow'; place(card); cover.style.opacity = '0';
  await wait(580); cover.hidden = true; cover.style.opacity = ''; state = 'home';
};
const closeBook = async () => {
  if (state !== 'open') return; state = 'closing';
  cover.className = 'cover'; place(full()); swingTo(calmIn(book) ? 0 : -105); cover.style.opacity = calmIn(book) ? '0' : ''; cover.hidden = false; cover.getBoundingClientRect();
  cover.className = 'cover swing'; swingTo(0); cover.style.opacity = '';             // the book closes
  await wait(920);
  lessonP.hidden = true; homeP.hidden = false; bookPaint();                       // and the picture paints itself in
  const card = rectIn(document.querySelector('#openbook'), book);
  cover.className = 'cover grow'; cover.getBoundingClientRect(); place(card); cover.style.opacity = '0';
  await wait(580); cover.hidden = true; cover.style.opacity = ''; state = 'home';
};
document.querySelector('#closebook').onclick = closeBook; document.querySelector('#closebook1').onclick = closeBook;
document.querySelector('#paintstyle').onchange = bookPaint;
setTimeout(bookPaint, 50);

// ---- 4. screen changes ----
const swap = document.querySelector('#swap'), curtain = swap.querySelector('.curtain');
swap.querySelectorAll('[data-go]').forEach(b => b.onclick = async () => {
  const to = swap.querySelector('.scr' + b.dataset.go), from = swap.querySelector('.scr:not([hidden])');
  const how = swap.querySelector('input[name=swap]:checked').value;
  if (how === 'dots' && !calmIn(swap)) {
    curtain.hidden = false; curtain.className = 'curtain cover-on'; await wait(250);
    from.hidden = true; to.hidden = false; curtain.className = 'curtain'; void curtain.offsetWidth; curtain.className = 'curtain cover-off';
    await wait(270); curtain.hidden = true; return;
  }
  if (how === 'cut') { from.hidden = true; to.hidden = false; return; }
  from.classList.add('slide-out'); await wait(150);
  from.hidden = true; from.classList.remove('slide-out'); to.hidden = false; to.classList.remove('slide-in'); void to.offsetWidth; to.classList.add('slide-in');
});
// ---- 5. small polish ----
document.querySelector('#polish').onchange = e => document.querySelector('#small').classList.toggle('polish', e.target.checked);
let pw = 10; document.querySelector('#pnext').onclick = () => { pw = pw >= 100 ? 10 : pw + 15; document.querySelector('#pbar').style.width = Math.min(100, pw) + '%'; };
document.querySelector('#theme').addEventListener('change', () => setTimeout(bookPaint, 30));
`;
