// Hippolangus learner test view (Edvard's one-sitting usability test of L001–L008, decided 2026-12-07).
// A throwaway prototype of the lesson screen, NOT the v1 app: no FSRS, no IndexedDB, no offline cache.
// It reads content.json (built by scripts/build-learner.mjs) and logs what happens to localStorage,
// so the results can be copied out with "Visa resultat". Nothing is sent anywhere.
import { checkTyped, LABELS } from './answer.mjs';

const app = document.getElementById('app');
const glossBox = document.getElementById('gloss');
const LOG_KEY = 'hippolangus-test-log-v1';
const RATE_KEY = 'hippolangus-rate';
const PERSONA_KEY = 'hippolangus-persona';
const MAX_ATTEMPTS = 2;            // a wrong exercise or an "Igen" word comes back at most once more in the lesson

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SPEAKER = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
const playBtn = (text, label = 'Lyssna') => `<button class="small play" data-say="${esc(text)}" aria-label="${label}">${SPEAKER}</button>`;

let DATA = null, FORMS = new Set(), run = null, logBroken = false;

// ---------- log (localStorage) ----------
function readLog() {
  try { return JSON.parse(localStorage.getItem(LOG_KEY) ?? '[]'); } catch { return []; }
}
function log(ev, data = {}) {
  const entry = { t: Date.now(), ev, ...(run ? { run: run.id, lesson: run.L.id } : {}), ...data };
  try {
    const list = readLog(); list.push(entry);
    localStorage.setItem(LOG_KEY, JSON.stringify(list));
  } catch (e) {
    // Storage full or blocked: say so on screen instead of losing events silently.
    if (!logBroken) { logBroken = true; alert('Loggen kunde inte sparas (' + e.name + '). Kopiera resultaten nu och säg till Claude.'); }
  }
}
document.addEventListener('visibilitychange', () => log(document.hidden ? 'hidden' : 'visible'));

// ---------- speech (TTS) ----------
let voice = null;
function pickVoice() {
  const vs = 'speechSynthesis' in window ? speechSynthesis.getVoices() : [];
  voice = vs.find(v => /^it([-_]|$)/i.test(v.lang)) ?? null;
}
if ('speechSynthesis' in window) { speechSynthesis.onvoiceschanged = pickVoice; pickVoice(); }
const rate = () => Number(localStorage.getItem(RATE_KEY) ?? '1') || 1;
function say(text, { slow = false, onend } = {}) {
  if (!('speechSynthesis' in window)) { onend?.(); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'it-IT'; if (voice) u.voice = voice;
  u.rate = slow ? Math.min(0.7, rate()) : rate();
  u.onend = () => onend?.(); u.onerror = () => onend?.();
  speechSynthesis.speak(u);
}
function stopSpeech() { if ('speechSynthesis' in window) speechSynthesis.cancel(); }

// ---------- helpers ----------
function shuffle(a) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
function noteHtml(n, open = true) {
  if (!n) return '';
  const ex = (n.examples ?? []).map(e => `<br><i>${esc(e.it)}</i> – ${esc(e.sv)}`).join('');
  const more = n.more ? `<details><summary>Läs mer</summary>${esc(n.more.text)}${(n.more.examples ?? []).map(e => `<br><i>${esc(e.it)}</i> – ${esc(e.sv)}`).join('')}</details>` : '';
  return `<div class="note" data-note="${esc(n.id)}">${n.title ? `<b>${esc(n.title)}</b><br>` : ''}${esc(n.text)}${ex}${more}</div>`;
}
// part: which part to show (null = all). skip: note ids already shown in the chapter just before.
function grammarHtml(g, part = null, skip = new Set()) {
  const blocks = g.blocks.filter(b => (part === null || (b.part ?? 1) === part) && !(b.type === 'note' && skip.has(b.id)));
  if (!blocks.length) return '';
  const sub = part !== null && g.parts?.length > 1 ? g.parts[part - 1] : '';
  let h = `<h3>${esc(sub || g.title)}</h3>`;
  for (const b of blocks) {
    if (b.type === 'table') h += `<table><tr>${b.headers.map(x => `<th>${esc(x)}</th>`).join('')}</tr>${b.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`;
    else if (b.type === 'rule') h += `<p>${esc(b.text)}</p>`;
    else h += noteHtml(b);
  }
  return h;
}
function hideGloss() { glossBox.hidden = true; document.querySelectorAll('.w.on').forEach(x => x.classList.remove('on')); }
function showGloss(key, el, lineId) {
  const g = DATA.glossary[key]; if (!g) return;
  hideGloss(); el.classList.add('on');
  glossBox.innerHTML = `<div class="inner"><div class="txt"><b>${esc(g.it || el.textContent)}</b>${esc(g.sv)}</div>${g.it ? playBtn(g.it) : ''}<button class="small" id="gloss-close" aria-label="Stäng">✕</button></div>`;
  glossBox.hidden = false;
  glossBox.querySelector('#gloss-close').onclick = hideGloss;
  log('lookup', { word: el.textContent, ids: g.ids, line: lineId });
}
// one delegated handler for every speaker button and every tappable word
document.addEventListener('click', ev => {
  const p = ev.target.closest('button.play');
  if (p) { say(p.dataset.say, { slow: p.dataset.slow === '1' }); log('play', { text: p.dataset.say, slow: p.dataset.slow === '1' }); return; }
  const w = ev.target.closest('.w');
  if (w) { showGloss(w.dataset.g, w, w.closest('.line')?.dataset.id); return; }
  if (!ev.target.closest('#gloss')) hideGloss();
});

// ---------- home ----------
function home() {
  stopSpeech(); hideGloss();
  const events = readLog();
  const done = new Set(events.filter(e => e.ev === 'lesson-finish').map(e => e.lesson));
  const voiceInfo = !('speechSynthesis' in window) ? '<div class="warnbox">Den här webbläsaren kan inte läsa upp text.</div>'
    : voice ? `<p class="muted">Italiensk röst: ${esc(voice.name)}</p>`
    : '<div class="warnbox">Ingen italiensk röst hittades ännu. Uppläsningen kan låta fel. (Ladda om sidan om rösterna laddas sent.)</div>';
  app.innerHTML = `
    <h1>Hippolangus</h1>
    <p class="muted">Testversion för lektionerna. Allt italienskt är utkast som inte är granskat av en infödd talare.</p>
    ${DATA.lessons.map(L => `<a class="lesson" href="#/${esc(L.id)}"><span class="id">${esc(L.id)}</span><span class="th">${esc(L.theme)}</span>${done.has(L.id) ? '<span class="tag done">klar</span>' : ''}</a>`).join('')}
    <h2>Inställningar</h2>
    <label>Uppläsningshastighet
      <select id="rate" style="font:inherit;min-height:44px;margin-left:8px">
        ${[['0.7', 'långsam'], ['0.85', 'lite långsam'], ['1', 'normal']].map(([v, l]) => `<option value="${v}" ${String(rate()) === v ? 'selected' : ''}>${l}</option>`).join('')}
      </select></label>
    ${voiceInfo}
    <h2>Resultat</h2>
    <p class="muted">${events.length} händelser sparade på den här telefonen. De skickas ingenstans.</p>
    <button id="show-results">Visa resultat att kopiera</button>
    <div id="results"></div>
    <p class="muted" style="margin-top:24px">Version ${esc(DATA.version)}</p>`;
  app.querySelector('#rate').onchange = e => { localStorage.setItem(RATE_KEY, e.target.value); log('setting', { rate: e.target.value }); };
  app.querySelector('#show-results').onclick = showResults;
}
function showResults() {
  const payload = JSON.stringify({ exported: new Date().toISOString(), version: DATA.version, voice: voice?.name ?? null, rate: rate(), events: readLog() });
  const box = app.querySelector('#results');
  box.innerHTML = `<textarea id="res" readonly></textarea><div class="row"><button id="copy">Kopiera</button></div><p class="muted" id="copy-status"></p>`;
  const ta = box.querySelector('#res'); ta.value = payload;
  box.querySelector('#copy').onclick = () => {
    ta.focus(); ta.select(); ta.setSelectionRange(0, ta.value.length);
    // navigator.clipboard needs https; this page is plain http on the home Wi-Fi, so use the older command.
    let ok = false; try { ok = document.execCommand('copy'); } catch { ok = false; }
    box.querySelector('#copy-status').textContent = ok ? `Kopierat (${Math.round(payload.length / 1024)} kB). Klistra in det till Claude.` : 'Kunde inte kopiera automatiskt: håll fingret på texten, välj "Markera allt" och kopiera.';
    log('export', { ok, bytes: payload.length });
  };
}

// ---------- lesson runner ----------
const SUPPORTED = new Set(['choice', 'gap', 'translate', 'dictation', 'speak']);
function startLesson(L) {
  stopSpeech(); hideGloss();
  const steps = [];
  let seg = 0;
  steps.push({ k: 'scene', seg: seg++ });
  const chIds = new Set(L.chapters.map(c => c.id));
  L.chapters.forEach((ch, i) => {
    steps.push({ k: 'chapter', ch, seg });
    // grammar part i+1 after chapter i (a point without parts is all part 1); specials go with part 1
    const skip = new Set(ch.notes.map(n => n.id));
    const hasPart = L.grammar.some(g => g.blocks.some(b => (b.part ?? 1) === i + 1 && !(b.type === 'note' && skip.has(b.id))));
    if (hasPart || (i === 0 && L.specials.length)) steps.push({ k: 'grammar', seg, part: i + 1, skip });
    const ex = L.exercises.filter(e => SUPPORTED.has(e.type) && (e.after === ch.id || (i === L.chapters.length - 1 && !chIds.has(e.after))));
    ex.forEach(e => steps.push({ k: 'ex', e, seg, attempt: 1 }));
    seg++;
  });
  if (L.vocab.length) { steps.push({ k: 'vocab-intro', seg }); L.vocab.forEach(w => steps.push({ k: 'vocab', w, seg, attempt: 1 })); seg++; }
  if (L.dessert) steps.push({ k: 'dessert', seg: seg++ });
  steps.push({ k: 'end', seg: seg++ });
  run = { id: `${L.id}-${Date.now().toString(36)}`, L, steps, pos: 0, started: null, stats: { ok: 0, almost: 0, wrong: 0, dontKnow: 0 }, finished: false };
  log('lesson-open');
  show();
}
// Puts a step back at the end of its own part of the lesson (keeps its chapter: L001 review requirement).
function requeue(step) {
  if (step.attempt >= MAX_ATTEMPTS) return;
  let last = run.pos;
  for (let i = run.pos + 1; i < run.steps.length; i++) if (run.steps[i].seg === step.seg) last = i;
  run.steps.splice(last + 1, 0, { ...step, attempt: step.attempt + 1 });
}
function next() { stopSpeech(); hideGloss(); run.pos++; show(); window.scrollTo(0, 0); }

function topBar() {
  const pct = Math.round(100 * run.pos / (run.steps.length - 1));
  return `<div class="top"><button class="link" id="leave">← Översikt</button><span class="title">${esc(run.L.id)} · ${esc(run.L.theme)}</span></div><div class="bar"><div style="width:${pct}%"></div></div>`;
}
function show() {
  const s = run.steps[run.pos];
  log('step', { k: s.k, item: s.e?.id ?? s.ch?.id ?? s.w?.id ?? null, attempt: s.attempt ?? null });
  ({ scene: showScene, chapter: showChapter, grammar: showGrammar, ex: showExercise, 'vocab-intro': showVocabIntro, vocab: showVocab, dessert: showDessert, end: showEnd })[s.k](s);
  const leave = app.querySelector('#leave');
  if (leave) leave.onclick = () => { location.hash = '#/'; };
}

function showScene() {
  const L = run.L;
  app.innerHTML = `${topBar()}
    <h1>${esc(L.theme)}</h1>
    ${L.scene ? `<div class="scene">${esc(L.scene)}</div>` : ''}
    <p class="muted">Utkast: det italienska är inte granskat av en infödd talare än.</p>
    <label>Vem spelar du den här gången? (valfritt)<input type="text" id="persona" value="${esc(localStorage.getItem(PERSONA_KEY) ?? '')}" placeholder="t.ex. nybörjare, trött, Oskar"></label>
    <button class="primary" id="go">Börja</button>`;
  app.querySelector('#go').onclick = () => {
    const persona = app.querySelector('#persona').value.trim();
    localStorage.setItem(PERSONA_KEY, persona);
    run.started = Date.now(); run.persona = persona;
    log('lesson-start', { persona });
    next();
  };
}

function lineHtml(l) {
  if (l.action) return `<p class="action">${esc(l.action)}</p>`;
  const it = l.parts.map(p => p.g ? `<span class="w" data-g="${esc(p.g)}">${esc(p.t)}</span>` : esc(p.t)).join('');
  // speaker name and both buttons on one row, so a 25-line chapter needs less scrolling
  return `<div class="line" data-id="${esc(l.id)}" data-it="${esc(l.it)}">
    <div class="head"><span class="who">${esc(l.who)}</span>${playBtn(l.it)}<button class="small showsv" aria-label="Visa svenska">sv</button></div>
    <div class="it">${it}</div>
    <div class="sv" hidden>${esc(l.sv)}</div></div>`;
}
function showChapter({ ch }) {
  app.innerHTML = `${topBar()}
    <h2>${esc(ch.title)}</h2>
    <div class="row" style="margin-top:0"><button id="playall">${SPEAKER} Läs upp hela</button></div>
    <p class="muted">Tryck på ett ord för att se vad det betyder. "sv" visar repliken på svenska.</p>
    ${ch.lines.map(lineHtml).join('')}
    ${ch.notes.length ? `<h3>Bra att veta</h3>${ch.notes.map(n => noteHtml(n)).join('')}` : ''}
    <button class="primary" id="next">Fortsätt</button>`;
  app.querySelectorAll('.showsv').forEach(b => b.onclick = () => {
    const line = b.closest('.line'); const svEl = line.querySelector('.sv');
    svEl.hidden = !svEl.hidden;
    if (!svEl.hidden) log('show-sv', { line: line.dataset.id });
  });
  // read-along by sentence (architecture §4: sentence highlighting in v1)
  let playing = false;
  const btn = app.querySelector('#playall');
  btn.onclick = () => {
    if (playing) { playing = false; stopSpeech(); app.querySelectorAll('.line.playing').forEach(x => x.classList.remove('playing')); btn.innerHTML = `${SPEAKER} Läs upp hela`; return; }
    const lines = [...app.querySelectorAll('.line')];
    playing = true; btn.textContent = '■ Stoppa'; log('play-all', { chapter: ch.id });
    const step = i => {
      app.querySelectorAll('.line.playing').forEach(x => x.classList.remove('playing'));
      if (!playing || i >= lines.length) { playing = false; btn.innerHTML = `${SPEAKER} Läs upp hela`; return; }
      lines[i].classList.add('playing'); lines[i].scrollIntoView({ block: 'center', behavior: 'smooth' });
      say(lines[i].dataset.it, { onend: () => setTimeout(() => step(i + 1), 350) });
    };
    step(0);
  };
  app.querySelector('#next').onclick = next;
}

function showGrammar(s) {
  const L = run.L;
  const specials = s.part === 1 ? L.specials.map(n => noteHtml(n)).join('') : '';
  app.innerHTML = `${topBar()}<h2>Grammatik</h2>${L.grammar.map(g => grammarHtml(g, s.part, s.skip)).join('')}${specials}<button class="primary" id="next">Fortsätt</button>`;
  app.querySelector('#next').onclick = next;
}

// ---------- exercises ----------
const KIND = { choice: 'Välj rätt', gap: 'Fyll i luckan', translate: 'Skriv på italienska', dictation: 'Lyssna och skriv', speak: 'Säg det högt' };
const accentBar = () => `<div class="accents">${['à', 'è', 'é', 'ì', 'ò', 'ù', "'"].map(c => `<button class="small acc" type="button">${c}</button>`).join('')}</div>`;

function showExercise(step) {
  const e = step.e;
  const t0 = performance.now();
  const ms = () => Math.round(performance.now() - t0);
  let h = `${topBar()}<div class="kind">${KIND[e.type]}${step.attempt > 1 ? ' · en gång till' : ''}</div>`;
  if (e.type === 'choice' || e.type === 'gap') {
    if (e.prompt) h += `<p class="prompt">${esc(e.prompt)}</p>`;
    if (e.context) h += `<p class="muted">${esc(e.context)}</p>`;
    if (e.type === 'gap' && e.it) h += `<p class="gapline">${esc(e.it).replace('___', '<span class="blank"></span>')}</p>`;
    else if (e.it) h += `<p class="gapline">${esc(e.it)}</p>`;
    const opts = shuffle(e.options.map((o, i) => ({ ...o, i })));
    h += opts.map(o => `<button class="opt" data-i="${o.i}">${esc(o.it)}</button>`).join('');
    h += `<div id="fb"></div>`;
    app.innerHTML = h;
    app.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      const o = e.options[Number(b.dataset.i)];
      // Colour plus a text mark, never colour alone (Edvard, 2026-12-09)
      const mark = (x, t) => x.insertAdjacentHTML('afterbegin', `<span class="mark" aria-hidden="true">${t} </span>`);
      app.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (e.options[Number(x.dataset.i)].correct) { x.classList.add('right'); mark(x, '✓'); x.setAttribute('aria-label', `${x.textContent.slice(2)} – rätt svar`); } });
      if (!o.correct) { b.classList.add('chosen-wrong'); mark(b, '✗'); b.setAttribute('aria-label', `${b.textContent.slice(2)} – ditt svar, fel`); }
      const right = e.options.find(x => x.correct);
      const full = e.type === 'gap' && e.it && right ? e.it.replace('___', right.it) : right?.it;
      finish(step, { grade: o.correct ? 'ok' : 'wrong', result: o.correct ? 'exact' : 'wrong', given: o.it, ms: ms(), answer: full, feedback: o.feedback, notes: [...o.notes, ...e.notes] });
    });
  } else if (e.type === 'translate' || e.type === 'dictation') {
    if (e.type === 'translate') h += `<p class="prompt">${esc(e.sv)}</p>${e.hint ? `<p class="muted">${esc(e.hint)}</p>` : ''}`;
    else h += `<div class="row">${playBtn(e.it)}<button class="small play" data-say="${esc(e.it)}" data-slow="1">Långsamt</button></div>`;
    h += `<input type="text" id="ans" lang="it" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done">${accentBar()}
      <div class="row"><button id="dk">Vet inte</button><button id="check" style="background:var(--green);color:var(--white)">Kontrollera</button></div><p class="muted" id="msg"></p><div id="fb"></div>`;
    app.innerHTML = h;
    const inp = app.querySelector('#ans');
    app.querySelectorAll('.acc').forEach(b => b.onclick = () => {
      const s = inp.selectionStart ?? inp.value.length, en = inp.selectionEnd ?? s;
      inp.value = inp.value.slice(0, s) + b.textContent + inp.value.slice(en); inp.focus(); inp.setSelectionRange(s + 1, s + 1);
    });
    const submit = () => {
      const r = checkTyped(inp.value, e, FORMS);
      if (r.grade === 'empty') { app.querySelector('#msg').textContent = LABELS.empty; return; }
      inp.disabled = true; app.querySelector('#check').disabled = true; app.querySelector('#dk').disabled = true;
      finish(step, { grade: r.grade, result: r.result, given: inp.value, ms: ms(), answer: e.it, feedback: r.error?.feedback, notes: [...(r.error?.notes ?? []), ...e.notes] });
    };
    app.querySelector('#check').onclick = submit;
    inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') submit(); });
    app.querySelector('#dk').onclick = () => {
      inp.disabled = true; app.querySelector('#check').disabled = true; app.querySelector('#dk').disabled = true;
      finish(step, { grade: 'dont-know', result: 'dont-know', given: inp.value, ms: ms(), answer: e.it, notes: e.notes });
    };
    if (e.type === 'dictation') say(e.it);
  } else if (e.type === 'speak') {
    const repeat = e.mode === 'repeat';
    h += `<p class="prompt">${esc(e.sv)}</p>`;
    if (repeat) h += `<p class="big">${esc(e.it)}</p><div class="row">${playBtn(e.it)}</div><p class="muted">Lyssna och säg efter. Mikrofonen används inte i det här testet.</p>
      <div class="row"><button id="skip">Hoppa över</button><button id="said" style="background:var(--green);color:var(--white)">Jag sa det</button></div>`;
    else h += `<p class="muted">Säg det högt på italienska. Tryck sedan på Visa svaret.</p><div id="reveal"><button class="primary" id="show">Visa svaret</button></div>
      <div class="row"><button id="skip">Hoppa över (kan inte prata nu)</button></div>`;
    h += `<div id="fb"></div>`;
    app.innerHTML = h;
    const done = (grade, result) => finish(step, { grade, result, given: null, ms: ms(), answer: e.it, notes: e.notes, self: true });
    app.querySelector('#skip').onclick = () => { log('answer', { item: e.id, type: e.type, result: 'skipped', ms: ms(), attempt: step.attempt }); next(); };
    if (repeat) { say(e.it); app.querySelector('#said').onclick = () => done('ok', 'self-said'); }
    else app.querySelector('#show').onclick = () => {
      say(e.it);
      app.querySelector('#reveal').innerHTML = `<p class="big">${esc(e.it)}</p><div class="row">${playBtn(e.it)}</div>
        <div class="row"><button id="no">Inte riktigt</button><button id="yes" style="background:var(--green);color:var(--white)">Jag sa det rätt</button></div>`;
      app.querySelector('#yes').onclick = () => done('ok', 'self-right');
      app.querySelector('#no').onclick = () => done('wrong', 'self-wrong');
    };
  }
}

// Shows feedback after an answer and logs it. Wrong answers come back later in the same chapter part;
// "Vet inte" is neutral (architecture §5) and does not come back; "Jag hade rätt" overrules the checker.
function finish(step, r) {
  const e = step.e;
  log('answer', { item: e.id, type: e.type, given: r.given, result: r.result, grade: r.grade, ms: r.ms, attempt: step.attempt, self: !!r.self });
  if (r.grade === 'dont-know') run.stats.dontKnow++; else run.stats[r.grade]++;
  if (r.self && e.type === 'speak') { next(); return; }
  const cls = r.grade === 'dont-know' ? '' : r.grade;
  const label = r.grade === 'dont-know' ? 'Här är svaret.' : (LABELS[r.result] ?? (r.grade === 'ok' ? 'Rätt!' : 'Inte riktigt.'));
  const notes = r.notes ?? [];
  const showAnswer = r.answer && !(r.grade === 'ok' && r.result === 'exact' && e.type !== 'gap');
  document.getElementById('fb').innerHTML = `<div class="fb ${cls}">
    <div class="label">${esc(label)}</div>
    ${showAnswer ? `<div class="answer">${esc(r.answer)} ${playBtn(r.answer)}</div>` : ''}
    ${r.feedback ? `<p>${esc(r.feedback)}</p>` : ''}
    ${notes.length ? (r.grade === 'ok' ? `<details><summary>Bra att veta</summary>${notes.map(n => noteHtml(n)).join('')}</details>` : notes.map(n => noteHtml(n)).join('')) : ''}
    ${r.grade === 'wrong' || r.grade === 'almost' ? '<button class="link" id="override">Jag hade rätt</button>' : ''}
    <button class="primary" id="next">Fortsätt</button></div>`;
  let overruled = false;
  const ov = document.getElementById('override');
  if (ov) ov.onclick = () => { overruled = true; log('override', { item: e.id, given: r.given, result: r.result }); ov.textContent = 'Noterat: räknas som rätt, och frågan flaggas för Claude.'; ov.disabled = true; };
  document.getElementById('next').onclick = () => { if (r.grade === 'wrong' && !overruled) requeue(step); next(); };
  document.getElementById('fb').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

// ---------- vocabulary round (self-rated; no FSRS in this test) ----------
function showVocabIntro() {
  app.innerHTML = `${topBar()}<h2>Ordrunda</h2><p>Lektionens nya ord. Tänk efter vad ordet betyder, tryck på <b>Visa</b> och bedöm dig själv ärligt.</p><button class="primary" id="next">Börja</button>`;
  app.querySelector('#next').onclick = next;
}
function showVocab(step) {
  const w = step.w; const t0 = performance.now();
  app.innerHTML = `${topBar()}<div class="kind">Ord${step.attempt > 1 ? ' · en gång till' : ''}</div>
    <p class="big">${esc(w.it)}</p><div class="row">${playBtn(w.it)}</div>
    <div id="rev"><button class="primary" id="show">Visa</button></div>`;
  say(w.it);
  app.querySelector('#show').onclick = () => {
    app.querySelector('#rev').innerHTML = `<p class="prompt">${esc(w.sv)}</p>${w.notes.map(n => noteHtml(n)).join('')}
      <p class="muted">Hur väl kunde du det?</p>
      <div class="row">${[['again', 'Igen'], ['hard', 'Svårt'], ['good', 'Bra'], ['easy', 'Lätt']].map(([k, l]) => `<button data-r="${k}">${l}</button>`).join('')}</div>`;
    app.querySelectorAll('[data-r]').forEach(b => b.onclick = () => {
      log('vocab', { item: w.id, rating: b.dataset.r, ms: Math.round(performance.now() - t0), attempt: step.attempt });
      if (b.dataset.r === 'again') requeue(step);
      next();
    });
  };
}

function showDessert() {
  const d = run.L.dessert;
  app.innerHTML = `${topBar()}<h2>Efterrätt</h2><div class="dessert">${d.title ? `<b>${esc(d.title)}</b><br>` : ''}${esc(d.text)}</div><button class="primary" id="next">Fortsätt</button>`;
  app.querySelector('#next').onclick = next;
}

function showEnd() {
  const s = run.stats;
  const min = run.started ? (Date.now() - run.started) / 60000 : 0;
  app.innerHTML = `${topBar()}<h2>Klart!</h2>
    <p>${s.ok} rätt · ${s.almost} nästan · ${s.wrong} fel${s.dontKnow ? ` · ${s.dontKnow} vet inte` : ''}. Ungefär ${Math.max(1, Math.round(min))} ${Math.max(1, Math.round(min)) === 1 ? 'minut' : 'minuter'}.</p>
    <label>Kommentar till Claude (valfritt): vad var bra, vad störde, var tappade du tråden?<textarea id="comment"></textarea></label>
    <button class="primary" id="save">Spara och gå till översikten</button>`;
  app.querySelector('#save').onclick = () => {
    log('lesson-finish', { comment: app.querySelector('#comment').value.trim(), minutes: Math.round(min * 10) / 10, stats: s, persona: run.persona ?? '' });
    run.finished = true;
    location.hash = '#/';
  };
}

// ---------- routing ----------
function route() {
  const id = location.hash.replace(/^#\/?/, '');
  if (run && !run.finished && run.L.id !== id) { log('lesson-leave', { at: run.pos, of: run.steps.length, k: run.steps[run.pos]?.k }); run = null; }
  const L = DATA.lessons.find(l => l.id === id);
  if (L) { if (!run || run.L.id !== L.id) startLesson(L); }
  else { run = null; home(); }
}
window.addEventListener('hashchange', route);

fetch('content.json', { cache: 'no-store' })
  .then(r => { if (!r.ok) throw new Error(`content.json: HTTP ${r.status}`); return r.json(); })
  .then(d => { DATA = d; FORMS = new Set(d.forms); log('app-opened', { version: d.version }); route(); })
  .catch(err => { app.innerHTML = `<div class="warnbox">Kunde inte ladda lektionerna: ${esc(err.message)}. Kör <b>npm run learner</b> på datorn och ladda om.</div>`; });
