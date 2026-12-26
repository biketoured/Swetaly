// Builds read-only review pages into build/pages/ (git-ignored):
//   index.html      curriculum overview: all lessons, planned and written
//   L0NN.html       one scroll page per lesson: story, words, grammar, exercises, dessert, checker
//   grammar.html    all grammar points, specials and pronunciation, in course order
//   words.html      every taught word, by lesson
//   desserts.html   all desserts
// Usage: npm run pages   (then open build/pages/index.html, or npm run serve:pages for the phone)
// A broken content file stops the build with the file named; pages are only written when all are built.
import { fileURLToPath } from 'node:url';
import { dirname, resolve, join } from 'node:path';
import { mkdirSync, writeFileSync, rmSync, existsSync, renameSync } from 'node:fs';
import { loadContent, ContentError, normalise, tokenize } from './lib/content.mjs';
import { analyse, lessonNumber } from './lib/rules.mjs';
import { ROLE_LABELS } from './lib/roles.mjs';

const args = process.argv.slice(2);
const rootArg = args.indexOf('--root');
const root = resolve(rootArg >= 0 ? args[rootArg + 1] : resolve(dirname(fileURLToPath(import.meta.url)), '..'));
const outDir = join(root, 'build', 'pages');

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sv = x => (x && typeof x === 'object') ? (x.sv ?? '') : (x ?? '');
// Swedish text with Italian words marked *…* (content model P7): shown bold italic, as in the app's default style.
const rich = s => esc(s).replace(/\*([^*\n]+)\*/g, '<b><i lang="it">$1</i></b>');

const CSS = `
:root { --text:#1A1A18; --white:#FDFAF4; --green:#1E3D2F; --stone:#d4c5ac; --sky-pale:#B8D4E0; --red:#a0503b; --green-mid:#3A6B4A; --yellow-soft:#F3E3A6; --muted:#5f5a4c; }
body { font: 18px/1.55 system-ui, sans-serif; color: var(--text); background: var(--white); margin: 0 auto; padding: 12px 14px 60px; max-width: 760px; }
h1 { font-size: 24px; margin-bottom: 4px; } h2 { font-size: 20px; margin-top: 32px; border-top: 1px solid var(--stone); padding-top: 12px; } h3 { font-size: 18px; margin: 18px 0 6px; }
nav { font-size: 15px; margin-bottom: 12px; } nav a { margin-right: 12px; color: var(--green); }
a { color: var(--green); }
.meta { color: var(--muted); font-size: 15px; }
.line { margin: 8px 0; } .who { font-weight: 600; } .sv { color: var(--muted); font-size: 16px; display: block; }
.action { font-style: italic; color: var(--muted); margin: 8px 0; }
mark { background: var(--sky-pale); padding: 0 2px; border-radius: 3px; }
.side { border-bottom: 2px dotted var(--muted); cursor: help; }
table { border-collapse: collapse; width: 100%; font-size: 16px; margin: 6px 0; } td, th { border-bottom: 1px solid var(--stone); padding: 4px 6px; text-align: left; vertical-align: top; }
.box { border: 1px solid var(--stone); border-radius: 6px; padding: 8px 12px; margin: 10px 0; background: #fff; }
.note { background: #fff; border-left: 4px solid var(--stone); padding: 6px 10px; margin: 8px 0; font-size: 16px; }
.block { color: var(--red); } .warn { color: #7a5a00; } .report { color: var(--muted); }
.ex { border: 1px solid var(--stone); border-radius: 6px; padding: 8px 12px; margin: 10px 0; background: #fff; }
.ex .type { font-size: 13px; text-transform: uppercase; letter-spacing: .04em; color: var(--muted); }
.answer { color: var(--green-mid); font-weight: 600; }
.small { font-size: 15px; } .tag { font-size: 13px; border: 1px solid var(--stone); border-radius: 10px; padding: 0 6px; margin-left: 4px; color: var(--muted); }
`;

const page = (title, body) => `<!DOCTYPE html>
<html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><style>${CSS}</style></head>
<body><nav><a href="index.html">Overview</a><a href="grammar.html">Grammar</a><a href="words.html">Words</a><a href="desserts.html">Desserts</a></nav>
${body}
<p class="meta small">Generated ${new Date().toISOString().slice(0, 16).replace('T', ' ')} from content/. Read-only review page.</p>
</body></html>`;

// Highlights new words (mark) and side words (dotted, gloss on hover) inside an Italian line.
function highlight(text, newForms, sideForms) {
  const parts = String(text).split(/([\p{L}\d'’]+)/u);
  const words = [];
  parts.forEach((p, i) => { if (i % 2 === 1) words.push({ i, n: normalise(p).replace(/^'+/, '') }); });
  const cls = new Map();
  // multiword forms first
  for (const [form, kind] of [...[...newForms].map(f => [f, 'new']), ...[...sideForms.keys()].map(f => [f, 'side'])]) {
    const toks = tokenize(form); if (toks.length < 2) continue;
    for (let k = 0; k + toks.length <= words.length; k++) {
      if (toks.every((t, j) => words[k + j].n === t)) for (let j = 0; j < toks.length; j++) cls.set(words[k + j].i, { kind, gloss: sideForms.get(form) });
    }
  }
  for (const w of words) {
    if (cls.has(w.i)) continue;
    const candidates = [w.n, ...(w.n.includes("'") ? [w.n.slice(0, w.n.indexOf("'") + 1), w.n.slice(w.n.indexOf("'") + 1)] : [])];
    for (const cnd of candidates) {
      if (newForms.has(cnd)) { cls.set(w.i, { kind: 'new' }); break; }
      if (sideForms.has(cnd)) { cls.set(w.i, { kind: 'side', gloss: sideForms.get(cnd) }); break; }
    }
  }
  return parts.map((p, i) => {
    if (i % 2 === 0) return esc(p);
    const c = cls.get(i);
    if (!c) return esc(p);
    return c.kind === 'new' ? `<mark>${esc(p)}</mark>` : `<span class="side" title="${esc(c.gloss)}">${esc(p)}</span>`;
  }).join('');
}

function noteHtml(n) {
  if (!n) return '';
  const title = sv(n.title);
  const ex = (n.examples ?? []).map(e => `<br><i>${esc(e.it)}</i> – ${esc(e.sv)}`).join('');
  const more = sv(n.more) ? `<details><summary>Läs mer</summary>${rich(sv(n.more))}${(n.more.examples ?? []).map(e => `<br><i>${esc(e.it)}</i> – ${esc(e.sv)}`).join('')}</details>` : '';
  const t = n.table?.sv;
  const table = t ? `<table>${t.caption ? `<caption>${rich(t.caption)}</caption>` : ''}<tr>${(t.headers ?? []).map(h => `<th>${rich(h)}</th>`).join('')}</tr>` +
    (t.rows ?? []).map(r => `<tr>${r.map((c, j) => j ? `<td>${rich(c)}</td>` : `<th>${rich(c)}</th>`).join('')}</tr>`).join('') + '</table>' : '';
  return `<div class="note">${title ? `<b>${rich(title)}</b><br>` : ''}${rich(sv(n))}${table}${ex}${more}</div>`;
}

function grammarHtml(g) {
  let h = `<h3 id="${esc(g.id)}">${rich(sv(g.title))} <span class="tag">${esc(g.id)}</span></h3>`;
  let part = 0;
  for (const b of g.blocks ?? []) {
    // a point split into parts (shown after chapter 1, 2… in the app): a sub-heading per part
    if ((g.parts ?? []).length > 1 && (b.part ?? 1) !== part) { part = b.part ?? 1; h += `<h4>Part ${part}: ${rich(sv(g.parts[part - 1]))}</h4>`; }
    if (b.type === 'table') {
      // optional `headers` for tables that are not verb tables (e.g. a question-word list)
      h += `<table><tr>${(b.headers ?? ['person', b.verb ?? '', 'svenska']).map(x => `<th>${esc(x)}</th>`).join('')}</tr>` +
        (b.persons ?? []).map((p, i) => `<tr><td>${esc(p)}</td><td>${esc(b.forms?.[i] ?? b.endings?.[i] ?? '')}</td><td>${esc(b.sv_persons?.[i] ?? '')}</td></tr>`).join('') + '</table>';
    } else if (b.type === 'rule') h += `<p>${rich(sv(b))}</p>`;
    else h += noteHtml(b);
  }
  return h;
}

function exerciseHtml(e, content, lesson) {
  const w = id => content.words.get(id);
  let body = '';
  const prompt = sv(e.prompt) || sv(e.context);
  if (prompt) body += `<p>${esc(prompt)}</p>`;
  switch (e.type) {
    case 'choice': case 'gap':
      if (e.it) body += `<p><i>${esc(e.it)}</i></p>`;
      body += '<ul>' + (e.options ?? []).map(o => `<li class="${o.correct ? 'answer' : ''}">${esc(o.it)}${o.correct ? ' ✓' : ''}${o.feedback ? ` <span class="meta">– ${rich(sv(o.feedback))}</span>` : ''}${!o.correct && o.approved === false ? ' <span class="tag">not approved</span>' : ''}</li>`).join('') + '</ul>';
      break;
    case 'translate':
      body += `<p>${esc(e.sv)}</p><p class="answer">${esc(e.it)}</p>`;
      break;
    case 'verb-grid':
      body += `<p>Models: ${(e.models ?? []).map(m => esc(w(m)?.it ?? m)).join(', ')} · practise: <b>${esc(w(e.verb)?.it ?? e.verb)}</b></p>`;
      body += `<p class="answer">${(e.answers ?? []).map(esc).join(' · ')}</p>`;
      if (e.then) body += `<p>Then: ${esc(e.then.sv)} → <span class="answer">${esc(e.then.it)}</span></p>`;
      break;
    case 'dictation': {
      const line = (lesson.chapters ?? []).flatMap(c => c.lines ?? []).find(l => l.id === e.line);
      body += `<p class="answer">${esc(line?.it ?? e.line)}</p>`; break;
    }
    case 'listen-pair':
      body += `<p class="answer">${(e.pair ?? []).map(esc).join(' / ')}</p>`; break;
    case 'speak':
      body += `<p>${esc(e.sv)}</p><p class="answer">${esc(e.it)}</p>`; break;
    default:
      body += `<pre>${esc(JSON.stringify(e, null, 2))}</pre>`;
  }
  if (e.accept?.length) body += `<p class="meta small">Also accepted: ${e.accept.map(esc).join(' · ')}</p>`;
  if (e.common_errors?.length) body += `<p class="meta small">Common errors: ${e.common_errors.map(c => `${esc(c.it)}${c.feedback ? ` – ${rich(sv(c.feedback))}` : ''}`).join(' · ')}</p>`;
  return `<div class="ex"><span class="type">${esc(e.type)}${e.et ? ` · ${e.et} s` : ''}</span>${body}</div>`;
}

function findingsHtml(fs) {
  if (!fs.length) return '<p class="meta">No findings.</p>';
  const order = { block: 0, warn: 1, report: 2 };
  return '<ul class="small">' + [...fs].sort((a, b) => order[a.level] - order[b.level])
    .map(f => `<li class="${f.level}"><b>${f.level}</b> [${esc(f.rule)}] ${esc(f.msg)}</li>`).join('') + '</ul>';
}

function lessonPage(r, content, findings) {
  const L = r.lesson;
  const fs = findings.filter(f => f.where === L.id);
  const nBlock = fs.filter(f => f.level === 'block').length, nWarn = fs.filter(f => f.level === 'warn').length;
  const newForms = new Set((L.new_words ?? []).flatMap(id => content.words.get(id)?.forms ?? []));
  const sideForms = new Map((L.side_words ?? []).flatMap(id => (content.words.get(id)?.forms ?? []).map(f => [f, content.words.get(id).sv])));
  // unnamed roles get a Swedish label (Linnea, L003 review) from the one shared list in scripts/lib/roles.mjs
  // (the one list); new roles go there, not here
  const who = id => content.characters.get(id)?.name ?? ROLE_LABELS[id] ?? id;
  const wordRow = id => { const w = content.words.get(id); return `<tr><td><b>${esc(w?.it ?? id)}</b></td><td>${rich(w?.sv ?? "?")}</td><td class="meta small">${esc(w?.pos ?? '')}${w?.gender ? ' ' + esc(w.gender) : ''}</td></tr>`; };
  let h = `<h1>${esc(L.id)} · ${esc(sv(L.theme) || L.title || '')}</h1>
<p class="meta">${esc(L.kind ?? 'core')}${L.arc ? ' · ' + esc(L.arc) : ''} · ${esc(L.level ?? '')} · status: ${esc(L.status ?? 'draft')} · ${r.counts.total} Italian words · new ${r.newWords.length} · coverage after the lesson ${(r.reread * 100).toFixed(0)}%</p>
<div class="box"><b>Checker:</b> <span class="${nBlock ? 'block' : ''}">${nBlock} block</span>, <span class="${nWarn ? 'warn' : ''}">${nWarn} warn</span> <a href="#checker">details</a></div>`;
  if (L.scene) h += `<div class="note"><b>Scen</b><br>${esc(sv(L.scene))}</div>`;
  h += '<h2>Story</h2><p class="meta small"><mark>new word</mark> · <span class="side">side word</span> (gloss on hover)</p>';
  for (const ch of L.chapters ?? []) {
    h += `<h3>${esc(sv(ch.title) || ch.id)}${ch.et ? ` <span class="tag">${ch.et} s</span>` : ''}</h3>`;
    for (const l of ch.lines ?? []) {
      if (l.action) h += `<p class="action">(${esc(sv(l.action))})</p>`;
      else h += `<p class="line${l.who ? '' : ' action'}">${l.who ? `<span class="who">${esc(who(l.who))}:</span> ` : ''}${highlight(l.it, newForms, sideForms)}<span class="sv">${esc(l.sv)}</span></p>`;
    }
    for (const n of ch.shows_notes ?? []) h += noteHtml(content.notes.get(n));
  }
  h += `<h2>Words</h2><h3>New words (drilled)</h3><table>${(L.new_words ?? []).map(wordRow).join('')}</table>`;
  if (L.known_words?.length) h += `<h3>Known words (cognates, not drilled)</h3><table>${L.known_words.map(wordRow).join('')}</table>`;
  if (L.side_words?.length) h += `<h3>Side words (glossed, not drilled)</h3><table>${L.side_words.map(wordRow).join('')}</table>`;
  const wordNotes = (L.new_words ?? []).flatMap(id => content.words.get(id)?.notes ?? []);
  if (wordNotes.length) h += '<h3>Word notes</h3>' + wordNotes.map(noteHtml).join('');
  if ((L.grammar ?? []).length + (L.specials ?? []).length + (L.pronunciation ?? []).length) {
    const heads = [(L.grammar ?? []).length + (L.specials ?? []).length ? 'Grammar' : '', (L.pronunciation ?? []).length ? 'Pronunciation' : ''].filter(Boolean);
    h += `<h2>${heads.join(' and ')}</h2>`;
    for (const g of L.grammar ?? []) h += content.grammar.has(g) ? grammarHtml(content.grammar.get(g)) : `<p class="block">Missing grammar point ${esc(g)}</p>`;
    for (const s of L.specials ?? []) h += noteHtml(content.specials.get(s));
    for (const p of L.pronunciation ?? []) h += noteHtml(content.pronunciation.get(p));
  }
  if (L.exercises?.length) {
    h += '<h2>Exercises</h2>';
    for (const ch of L.chapters ?? []) {
      const ex = L.exercises.filter(e => e.after === ch.id);
      if (ex.length) h += `<h3>After ${esc(sv(ch.title) || ch.id)}</h3>` + ex.map(e => exerciseHtml(e, content, L)).join('');
    }
    const loose = L.exercises.filter(e => !(L.chapters ?? []).some(ch => ch.id === e.after));
    if (loose.length) h += '<h3>Other</h3>' + loose.map(e => exerciseHtml(e, content, L)).join('');
  }
  const d = content.desserts.get(L.dessert);
  h += `<h2>Dessert</h2>${d ? noteHtml(d) + (d.source ? `<p class="meta small">Source: ${esc(d.source)}</p>` : '') : '<p class="meta">None yet.</p>'}`;
  h += `<h2 id="checker">Checker</h2>${findingsHtml(fs)}`;
  return page(`${L.id} – Hippolangus`, h);
}

function indexPage(content, results, findings) {
  const byId = new Map(results.map(r => [r.id, r]));
  const slots = content.curriculum?.lessons ?? results.map(r => ({ id: r.id }));
  const points = new Map((content.curriculum?.grammar_points ?? []).map(p => [p.id, p]));
  let h = `<h1>Hippolangus · course overview</h1>
<p class="meta">${slots.length} lessons planned · ${results.length} written · ${content.words.size} words in the dictionary</p>`;
  const cf = findings.filter(f => f.where === 'curriculum' && f.level !== 'report');
  h += `<div class="box"><b>Curriculum check:</b> ${cf.length ? findingsHtml(cf) : 'order OK (every grammar point comes after what it needs)'}</div>`;
  h += '<table><tr><th>#</th><th>Kind / arc</th><th>Theme</th><th>New grammar</th><th>Words</th></tr>';
  for (const s of slots) {
    const r = byId.get(s.id);
    const name = r ? `<a href="${esc(s.id)}.html">${esc(s.id)}</a>` : esc(s.id);
    const gram = (s.grammar ?? []).map(g => rich(sv(points.get(g)?.title) || g)).join('<br>');
    const words = r ? `${r.newWords.length} new` : (s.new_max != null ? `≤ ${s.new_max}` : '');
    h += `<tr><td>${name}</td><td class="small">${esc(s.kind ?? '')}${s.arc ? '<br>' + esc(s.arc) : ''}</td><td class="small">${esc(sv(s.theme) || s.theme || '')}${s.functions ? `<br><span class="meta">${esc([].concat(s.functions).join('; '))}</span>` : ''}</td><td class="small">${gram}</td><td class="small">${words}</td></tr>`;
  }
  return page('Hippolangus – overview', h + '</table>');
}

function grammarPage(content) {
  const firstIn = new Map();
  for (const s of content.curriculum?.lessons ?? []) for (const g of s.grammar ?? []) if (!firstIn.has(g)) firstIn.set(g, s.id);
  for (const L of content.lessons) for (const g of L.grammar ?? []) if (!firstIn.has(g)) firstIn.set(g, L.id);
  const pts = [...content.grammar.values()].sort((a, b) => lessonNumber(firstIn.get(a.id) ?? 'L999') - lessonNumber(firstIn.get(b.id) ?? 'L999'));
  let h = '<h1>Grammar book</h1><p class="meta">In course order. Points the curriculum plans but that have no file yet are listed at the end.</p>';
  for (const g of pts) h += `<p class="meta small">${esc(firstIn.get(g.id) ?? 'not placed')}</p>` + grammarHtml(g);
  if (content.specials.size) h += '<h2>Specials</h2>' + [...content.specials.values()].map(noteHtml).join('');
  if (content.pronunciation.size) h += '<h2>Pronunciation</h2>' + [...content.pronunciation.values()].map(noteHtml).join('');
  const planned = (content.curriculum?.grammar_points ?? []).filter(p => !content.grammar.has(p.id));
  if (planned.length) h += '<h2>Planned, not written yet</h2><table>' + planned.map(p => `<tr><td>${esc(firstIn.get(p.id) ?? '')}</td><td>${rich(sv(p.title) || p.id)}</td><td class="meta small">${esc(p.id)}${p.requires?.length ? ' · needs ' + p.requires.map(esc).join(', ') : ''}</td></tr>`).join('') + '</table>';
  return page('Grammar – Hippolangus', h);
}

function wordsPage(content, results) {
  let h = '<h1>Words by lesson</h1>';
  let total = 0;
  for (const r of results) {
    total += r.newWords.length;
    h += `<h3><a href="${esc(r.id)}.html">${esc(r.id)}</a> <span class="tag">${r.newWords.length} new · ${total} in total</span></h3><table>` +
      r.newWords.map(id => { const w = content.words.get(id); return `<tr><td><b>${esc(w?.it ?? id)}</b></td><td>${rich(w?.sv ?? '')}</td></tr>`; }).join('') + '</table>';
  }
  return page('Words – Hippolangus', h);
}

function dessertsPage(content) {
  let h = '<h1>Desserts</h1>';
  for (const d of content.desserts.values()) h += `<p class="meta small">${esc(d.lesson ?? '')} · ${esc(d.kind)} · ${esc(d.status ?? 'draft')}</p>${noteHtml(d)}${d.source ? `<p class="meta small">Source: ${esc(d.source)}</p>` : ''}`;
  return page('Desserts – Hippolangus', h);
}

// ---------- main ----------
let content;
try { content = loadContent(root); }
catch (e) {
  if (e instanceof ContentError) { console.error(`✗ Could not read content: ${e.message}`); process.exit(2); }
  throw e;
}
const { findings, results } = analyse(content);
const pages = new Map();
pages.set('index.html', indexPage(content, results, findings));
pages.set('grammar.html', grammarPage(content));
pages.set('words.html', wordsPage(content, results));
pages.set('desserts.html', dessertsPage(content));
for (const r of results) pages.set(`${r.id}.html`, lessonPage(r, content, findings));

// Write to a temporary folder first, then swap, so a failed build never leaves half a site.
const tmp = outDir + '.tmp';
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });
for (const [name, html] of pages) writeFileSync(join(tmp, name), html);
if (existsSync(outDir)) rmSync(outDir, { recursive: true, force: true });
renameSync(tmp, outDir);
const nb = findings.filter(f => f.level === 'block').length;
console.log(`✓ ${pages.size} pages written to build/pages/ (${results.length} lessons). Checker: ${nb} block, ${findings.filter(f => f.level === 'warn').length} warn.`);
console.log(`  Open: ${join('build', 'pages', 'index.html')}`);
