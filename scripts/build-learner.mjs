// Builds the learner test view into build/learner/ (git-ignored):
//   index.html, app.js, answer.mjs, style.css   copied from tools/learner-test/
//   content.json                                 the lessons, compiled from content/ (YAML → JSON)
// This mirrors how the real app will work: content is compiled to JSON, and the app only reads JSON.
// Usage: npm run learner   (then npm run serve:learner, see tools/learner-test/README.md)
// Options: --root <dir> (tests), --out <dir> (tests).
// How it fails: a broken content file stops the build with the file named (exit 2); files are written to a
// temporary folder first and swapped in at the end, so a failed build never leaves half a site.
// Speakers without a name in world/ or in scripts/lib/roles.mjs are listed as warnings (exit 0).
import { fileURLToPath } from 'node:url';
import { dirname, resolve, join } from 'node:path';
import { mkdirSync, writeFileSync, rmSync, existsSync, renameSync, copyFileSync } from 'node:fs';
import { loadContent, ContentError, normalise, tokenize } from './lib/content.mjs';
import { ROLE_LABELS } from './lib/roles.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const root = resolve(opt('--root') ?? join(here, '..'));
const outDir = resolve(opt('--out') ?? join(root, 'build', 'learner'));
const appDir = join(here, '..', 'tools', 'learner-test');
const APP_FILES = ['index.html', 'app.js', 'answer.mjs', 'style.css'];

const sv = x => (x && typeof x === 'object') ? (x.sv ?? '') : (x ?? '');
const warnings = [];

// ---------- glosses for tap-to-look-up ----------
// Splits an Italian line into display parts: plain text, or a word with a gloss key.
// Multiword entries (per favore) are matched first, longest first, as in the checker.
// Elided words are split into two tokens first (cos'è → cos' + è), so "Che cos'è?" matches the multiword
// entry "che cos'"; a part that gets two glosses shows both (che cos' = vad + è = är).
// One-off lesson names (`names:` in the lesson, incl. L005's number words) get no gloss: plain text.
function glossLine(text, content, glossary) {
  const { index, words } = content;
  const multiToks = new Set([...index.multi.keys()].flatMap(k => k.split(' ')));
  const parts = String(text).split(/([\p{L}\d'’]+)/u);
  const toks = [];                                  // {part, n}
  parts.forEach((p, i) => {
    if (i % 2 === 0) return;
    const n = normalise(p).replace(/^'+/, '');
    const m = n.match(/^(\p{L}+')(\p{L}.*)$/u);
    const whole = index.single.has(n) || multiToks.has(n) || index.names.has(n);
    if (m && !whole) { toks.push({ part: i, n: m[1] }, { part: i, n: m[2] }); }
    else toks.push({ part: i, n });
  });
  const keyOf = ids => {
    const k = ids.join('+');
    if (!glossary[k]) {
      const ws = ids.map(id => words.get(id)).filter(Boolean);
      glossary[k] = { ids, it: ws.map(w => w.it).join(' / '), sv: [...new Set(ws.map(w => w.sv))].join(' / ') };
    }
    return k;
  };
  const tokKey = new Array(toks.length).fill(null);
  // multiword entries, longest first
  const multi = [...index.multi.entries()].map(([form, ids]) => [form.split(' '), [...ids]]).sort((a, b) => b[0].length - a[0].length);
  for (const [mt, ids] of multi) {
    for (let s = 0; s + mt.length <= toks.length; s++) {
      if (tokKey.slice(s, s + mt.length).some(Boolean)) continue;
      if (mt.every((t, j) => toks[s + j].n === t)) { const k = keyOf(ids); for (let j = 0; j < mt.length; j++) tokKey[s + j] = k; }
    }
  }
  // single words and world names
  toks.forEach((t, i) => {
    if (tokKey[i]) return;
    if (index.single.has(t.n)) tokKey[i] = keyOf([...index.single.get(t.n)]);
    else if (index.names.has(t.n)) tokKey[i] = 'name';
  });
  // per display part: one key, or a combined key when an elided part has two glosses
  const partKey = new Map();
  toks.forEach((t, i) => { if (tokKey[i]) partKey.set(t.part, [...new Set([...(partKey.get(t.part) ?? []), tokKey[i]])]); });
  const finalKey = (keys, part) => {
    if (keys.length === 1) return keys[0];
    // an entry whose dictionary form is the whole tapped word wins (l'acqua → "l'acqua = vattnet", not the article too)
    const whole = keys.find(k => normalise(glossary[k].it).replace(/[?!.]/g, '').trim() === normalise(part));
    if (whole) return whole;
    const k = keys.join('|');
    if (!glossary[k]) {
      const gs = keys.map(x => glossary[x]);
      glossary[k] = { ids: gs.flatMap(g => g.ids), it: gs.map(g => g.it).filter(Boolean).join(' + '), sv: gs.map(g => g.sv).join(' + ') };
    }
    return k;
  };
  return parts.map((p, i) => (i % 2 === 1 && partKey.has(i)) ? { t: p, g: finalKey(partKey.get(i), p) } : { t: p }).filter(x => x.t !== '');
}

// ---------- notes, grammar ----------
const noteOut = n => n && ({
  id: n.id, title: sv(n.title), text: sv(n),
  examples: (n.examples ?? []).map(e => ({ it: e.it, sv: e.sv })),
  more: sv(n.more) ? { text: sv(n.more), examples: (n.more.examples ?? []).map(e => ({ it: e.it, sv: e.sv })) } : null,
});

// A grammar point may be split into `parts` (titles); each block says its `part` (1 when missing).
// The learner view shows part n after chapter n (Edvard, L003, 2026-12-08).
function grammarOut(g) {
  const parts = (g.parts ?? []).map(sv);
  for (const b of g.blocks ?? []) {
    const p = b.part ?? 1;
    if (!Number.isInteger(p) || p < 1 || p > Math.max(1, parts.length)) warnings.push(`${g.id}: block ${b.id} has part ${p}, but the point has ${parts.length || 1} part(s)`);
  }
  return {
    id: g.id, title: sv(g.title), parts,
    blocks: (g.blocks ?? []).map(b => ({ part: b.part ?? 1, ...(b.type === 'table'
      ? { type: 'table', headers: b.headers ?? ['person', b.verb ?? '', 'svenska'], rows: (b.persons ?? []).map((p, i) => [p, b.forms?.[i] ?? b.endings?.[i] ?? '', b.sv_persons?.[i] ?? '']) }
      : b.type === 'rule' ? { type: 'rule', text: sv(b) } : { type: 'note', ...noteOut(b) }) })),
  };
}

// ---------- lessons ----------
function lessonOut(L, content, glossary) {
  const who = id => {
    const name = content.characters.get(id)?.name ?? ROLE_LABELS[id];
    if (!name) warnings.push(`${L.id}: speaker "${id}" has no name in world/ or scripts/lib/roles.mjs (shown as "${id}")`);
    return name ?? id;
  };
  const lineById = new Map();
  const chapters = (L.chapters ?? []).map(ch => ({
    id: ch.id, title: sv(ch.title),
    lines: (ch.lines ?? []).map(l => {
      const o = l.action
        ? { id: l.id, action: sv(l.action) }
        : { id: l.id, who: who(l.who), it: l.it, sv: l.sv, parts: glossLine(l.it, content, glossary) };
      lineById.set(l.id, o);
      return o;
    }),
    notes: (ch.shows_notes ?? []).map(id => {
      const n = content.notes.get(id);
      if (!n) warnings.push(`${L.id}: note "${id}" not found`);
      return noteOut(n);
    }).filter(Boolean),
  }));
  const notesOf = ids => (ids ?? []).map(id => noteOut(content.notes.get(id))).filter(Boolean);
  const exercises = (L.exercises ?? []).map(e => {
    const o = {
      id: e.id, type: e.type, after: e.after, mode: e.mode ?? null,
      prompt: sv(e.prompt), context: sv(e.context), hint: sv(e.hint),
      sv: e.sv ?? null, it: e.it ?? null, accept: e.accept ?? [],
      common_errors: (e.common_errors ?? []).map(c => ({ it: c.it, result: c.result ?? null, feedback: sv(c.feedback), notes: notesOf(c.notes) })),
      options: (e.options ?? []).map(op => ({ it: op.it, correct: !!op.correct, feedback: sv(op.feedback), notes: notesOf(op.notes) })),
      notes: notesOf(e.notes),
    };
    if (e.type === 'dictation') {
      const line = lineById.get(e.line);
      if (!line?.it) warnings.push(`${L.id}: ${e.id} points to line "${e.line}", which has no Italian text`);
      o.it = line?.it ?? '';
    }
    if (!['choice', 'gap', 'translate', 'dictation', 'speak'].includes(e.type)) warnings.push(`${L.id}: ${e.id} has type "${e.type}", which the learner view can't show yet (skipped)`);
    return o;
  });
  const wordOut = id => { const w = content.words.get(id); return w ? { id, it: w.it, sv: w.sv, notes: (w.notes ?? []).map(noteOut) } : null; };
  const d = content.desserts.get(L.dessert);
  return {
    id: L.id, theme: sv(L.theme) || L.title || L.id, status: L.status ?? 'draft', scene: sv(L.scene),
    chapters, exercises,
    grammar: (L.grammar ?? []).map(g => content.grammar.get(g)).filter(Boolean).map(grammarOut),
    specials: [...(L.specials ?? []).map(id => noteOut(content.specials.get(id))), ...(L.pronunciation ?? []).map(id => noteOut(content.pronunciation.get(id)))].filter(Boolean),
    vocab: (L.new_words ?? []).map(wordOut).filter(Boolean),
    dessert: d ? { title: sv(d.title), text: sv(d), kind: d.kind } : null,
  };
}

// ---------- main ----------
let content;
try { content = loadContent(root); }
catch (e) {
  if (e instanceof ContentError) { console.error(`✗ Could not read content: ${e.message}`); process.exit(2); }
  throw e;
}
const glossary = { name: { ids: [], it: '', sv: 'ett namn' } };
const lessons = content.lessons.map(L => lessonOut(L, content, glossary));
const forms = [...new Set([...content.words.values()].flatMap(w => w.forms.flatMap(f => tokenize(f))))].sort();
const b = new Date(), p2 = x => String(x).padStart(2, '0');
const data = {
  schema: 1,
  version: `${b.getFullYear()}-${p2(b.getMonth() + 1)}-${p2(b.getDate())} ${p2(b.getHours())}:${p2(b.getMinutes())}`,   // local time, shown on screen
  lessons, glossary, forms,
};

const tmp = outDir + '.tmp';
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });
for (const f of APP_FILES) copyFileSync(join(appDir, f), join(tmp, f));
writeFileSync(join(tmp, 'content.json'), JSON.stringify(data));
if (existsSync(outDir)) rmSync(outDir, { recursive: true, force: true });
renameSync(tmp, outDir);

for (const w of [...new Set(warnings)]) console.warn(`  ! ${w}`);
const nEx = lessons.reduce((s, l) => s + l.exercises.length, 0);
console.log(`✓ Learner view built: ${lessons.length} lessons (${lessons.map(l => l.id).join(', ')}), ${nEx} exercises, version ${data.version}.`);
console.log(`  Output: ${outDir}`);
