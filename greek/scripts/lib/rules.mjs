// The checker rules (from the Italian course's proposals/checker-rules.md, plus the Greek letters and accents at the
// end). Returns findings with a level:
//   block  = the lesson cannot be marked done
//   warn   = must be looked at; keep it only with a reason in the work file's log
//   report = information
import { linkLine, storyLines, conjugate, tokenize } from './content.mjs';
import { accentProblem, isGreek, isLatin, mixedLetters, normalise } from './greek.mjs';
import { voyageProblems } from './islands.mjs';
import { CONFIG, blockFor } from '../checker-config.mjs';

export const lessonNumber = id => Number(String(id).replace(/\D/g, '')) || 0;
const pct = x => `${(x * 100).toFixed(1)}%`;

// Strings in exercises that may contain Greek, to count encounters of new words.
function exerciseTexts(e, L) {
  const out = [];
  const push = v => { if (typeof v === 'string') out.push(v); };
  push(e.it);
  // a dictation points at a story line: the learner hears and writes that line
  // other exercise types may name their source line too (`line:`, for the "changed line" check); only a dictation shows it
  if (e.line && e.type === 'dictation') push((L?.chapters ?? []).flatMap(ch => ch.lines ?? []).find(l => l.id === e.line)?.it);
  (e.answers ?? []).forEach(push); push(e.then?.it);
  (e.options ?? []).forEach(o => push(o.it)); (e.pair ?? []).forEach(push);
  return out;
}


// The story line an exercise is built on, with the answer filled in: gap → the gap filled with the correct option;
// translate/speak → `it`. null when there is nothing to compare.
const norm = t => t.toLowerCase().replace(/[.,!?;:·…"“”„«»()¿¡–—-]/g, ' ').replace(/\s+/g, ' ').trim();
function exerciseLineText(e) {
  if (e.type === 'gap') { const ok = (e.options ?? []).find(o => o.correct); return ok && typeof e.it === 'string' ? e.it.replace(/_{2,}/, ok.it) : null; }
  if (e.type === 'translate' || e.type === 'speak') return typeof e.it === 'string' ? e.it : null;
  return null;
}

// Greek the learner sees in an exercise, for the untaught-word check: the sentence (a gap with its correct option
// filled in, so phrases like *με λένε* still match), the options, answers and `then`.
// Left out: `accept` (never shown, only used for marking: a correct answer beyond the taught words should pass) and
// common_errors (wrong on purpose). A wrong option may be a made-up form, so for those only real words count.
function exerciseSeen(e, L) {
  const out = [], push = (v, wrong = false) => { if (typeof v === 'string') out.push({ text: v, wrong }); };
  push(e.type === 'gap' ? exerciseLineText(e) ?? e.it : e.it);
  if (e.line && e.type === 'dictation') push((L?.chapters ?? []).flatMap(ch => ch.lines ?? []).find(l => l.id === e.line)?.it);
  (e.answers ?? []).forEach(v => push(v)); push(e.then?.it); (e.pair ?? []).forEach(v => push(v));
  if (e.type !== 'gap') (e.options ?? []).forEach(o => push(o.it, !o.correct));
  else (e.options ?? []).filter(o => !o.correct).forEach(o => push(o.it, true));
  return out;
}

export function analyse(content) {
  const findings = [];
  const add = (level, where, rule, msg) => findings.push({ level, where, rule, msg });
  for (const p of content.problems) add('block', p.file, 'format', p.msg);

  const taughtIn = new Map();        // wordId → lesson where it was taught
  const cognates = new Set();        // known_words seen so far
  const sideLessons = new Map();     // wordId → lessons that declared it as a side word
  const results = [];
  // every story line (dialogue and narration) → its lesson's place in the course ("Tidigare…")
  const lineAt = new Map(), lineById = new Map();
  content.lessons.forEach((L, i) => { for (const ch of L.chapters ?? []) for (const l of ch.lines ?? []) { lineAt.set(l.id, i); lineById.set(l.id, l); } });

  for (const [li, L] of content.lessons.entries()) {
    const pos = lessonNumber(L.id);
    const blk = blockFor(pos);
    const kind = L.kind ?? 'core';
    const T = new Set(L.new_words ?? []);
    const own = new Set(L.known_words ?? []);
    const C = new Set([...own, ...cognates]);
    const S = new Set(L.side_words ?? []);
    const K = new Set(taughtIn.keys());
    const where = L.id;

    // --- references
    for (const id of [...T, ...own, ...S]) if (!content.words.has(id)) add('block', where, 'ref', `unknown word ID "${id}" (not in content/words)`);
    for (const id of T) if (taughtIn.has(id)) add('block', where, 'new-twice', `"${id}" is already taught in ${taughtIn.get(id)}`);
    for (const id of own) {
      const w = content.words.get(id);
      if (w && CONFIG.grammarWordPos.includes(w.pos) && !(CONFIG.knownGrammarWords ?? []).includes(id)) add('warn', where, 'known-grammar-word', `"${id}" is a ${w.pos}; grammar words are never known_words (content rule 5)`);
    }
    for (const g of L.grammar ?? []) if (!content.grammar.has(g)) add('block', where, 'ref', `grammar point "${g}" has no file in content/grammar`);
    for (const s of L.specials ?? []) if (!content.specials.has(s)) add('block', where, 'ref', `special "${s}" not found`);
    for (const p of L.pronunciation ?? []) if (!content.pronunciation.has(p)) add('block', where, 'ref', `pronunciation point "${p}" not found`);
    if (!L.dessert) add('warn', where, 'dessert', 'no dessert (every lesson ends with one)');
    else if (!content.desserts.has(L.dessert)) add('block', where, 'ref', `dessert "${L.dessert}" not found`);
    const lineIds = new Set((L.chapters ?? []).flatMap(ch => (ch.lines ?? []).map(l => l.id)));
    // cl, the word-for-word Swedish under each line
    const noCl = (L.chapters ?? []).flatMap(ch => ch.lines ?? []).filter(l => l.it && !String(l.cl ?? '').trim()).map(l => l.id);
    if (noCl.length) add('warn', where, 'cl', `${noCl.length} line(s) without cl (word for word): ${noCl.slice(0, 3).join(', ')}${noCl.length > 3 ? ' …' : ''}`);
    // `ending:` lines move to the last screen, after the dessert; they should end the story
    const ending = L.ending ?? [];
    for (const id of ending) if (!lineIds.has(id)) add('block', where, 'ending', `ending line "${id}" is not a line of this lesson`);
    const order = (L.chapters ?? []).flatMap(ch => (ch.lines ?? []).map(l => l.id));
    if (ending.length && ending.every(id => lineIds.has(id)) && ending.some(id => !order.slice(-ending.length).includes(id))) {
      add('warn', where, 'ending', 'the ending lines are not the last lines of the story');
    }
    // "Tidigare…": up to three lines (narration counts) from earlier lessons, read aloud in about 20 s
    const prev = L.previously ?? [];
    for (const id of prev) if (!(lineAt.get(id) < li)) add('block', where, 'previously', `"${id}" is not a line of an earlier lesson`);
    if (prev.length > 3) add('warn', where, 'previously', `${prev.length} lines (at most 3; one or two can be enough)`);
    const prevWords = prev.map(id => lineById.get(id)).filter(Boolean).reduce((n, l) => n + tokenize(l.it ?? l.action?.sv ?? '').length, 0);
    if (prevWords > 45) add('warn', where, 'previously', `${prevWords} words; keep "Tidigare…" to about 20 s (about 45 words)`);
    for (const ch of L.chapters ?? []) for (const n of ch.shows_notes ?? []) if (!content.notes.has(n)) add('block', where, 'ref', `note "${n}" (chapter ${ch.id}) not found`);
    for (const e of L.exercises ?? []) {
      for (const n of e.notes ?? []) if (!content.notes.has(n)) add('block', where, 'ref', `note "${n}" (exercise ${e.id}) not found`);
      for (const o of e.common_errors ?? []) for (const n of o.notes ?? []) if (!content.notes.has(n)) add('block', where, 'ref', `note "${n}" (exercise ${e.id}) not found`);
      if (e.line && !lineIds.has(e.line)) add('block', where, 'ref', `exercise ${e.id} points to missing line ${e.line}`);
      else if (e.line && e.type !== 'dictation') {
        const want = exerciseLineText(e), have = lineById.get(e.line)?.it;
        if (want && have && !norm(have).includes(norm(want))) add('warn', where, 'line-changed', `exercise ${e.id} no longer matches line ${e.line}: "${want}" vs "${have}"`);
      }
      if (e.after && !(L.chapters ?? []).some(ch => ch.id === e.after)) add('block', where, 'ref', `exercise ${e.id}: chapter ${e.after} not found`);
      if (e.type === 'verb-grid') {
        for (const m of [...(e.models ?? []), e.verb]) if (m && !content.words.has(m)) add('block', where, 'ref', `exercise ${e.id}: verb "${m}" not found`);
        const v = content.words.get(e.verb);
        if (v?.conj && Array.isArray(e.answers)) {
          const expected = conjugate(v.it, v.conj);
          if (e.answers.map(a => a.toLowerCase()).join() !== expected.join()) add('warn', where, 'verb-grid', `exercise ${e.id}: answers ${e.answers.join(', ')} differ from the regular forms ${expected.join(', ')}`);
        }
      }
      if (e.type === 'speak' && pos <= CONFIG.lightSpeakingUpTo && (e.mode !== 'repeat' || e.fsrs !== false)) add('warn', where, 'light-speaking', `exercise ${e.id}: in lessons 1–${CONFIG.lightSpeakingUpTo} speaking is judged lightly: set mode: repeat and fsrs: false`);
      if (e.type === 'choice' || e.type === 'gap') {
        if (!(e.options ?? []).some(o => o.correct)) add('block', where, 'exercise', `exercise ${e.id} has no correct option`);
      }
    }

    // --- story words
    const counts = { total: 0, T: 0, K: 0, C: 0, N: 0, S: 0, bad: 0 };
    const tUses = new Map([...T].map(id => [id, 0]));
    const sideTokens = new Map();
    const used = new Set();
    const missing = new Map();        // word text → {kind, ids, lines}: one finding per word, not per line
    const miss = (kind, text, ids, lineId) => { const k = kind + "|" + text; if (!missing.has(k)) missing.set(k, { kind, text, ids, lines: [] }); missing.get(k).lines.push(lineId); };
    const lines = storyLines(L);
    if (lines.length === 0) add('block', where, 'story', 'the story has no Greek lines');
    // allowed from L031; listed, so a dialogue line that lost its `who:` is seen
    const told = lines.filter(l => l.narration);
    if (told.length && !blk.swedishNarration) add('report', where, 'narration', `${told.length} Greek lines without a speaker, read as narration: ${told.map(l => `${l.id} "${l.it}"`).join(', ')}`);
    for (const line of lines) {
      const items = linkLine(line.it, content.index, L.names ?? []);
      if (line.narration && blk.swedishNarration) add('warn', where, 'narration', `${line.id}: Greek narration; lessons 1–30 narrate in Swedish`);
      if (items.length > blk.wordsPerLine) add('warn', where, 'line-length', `${line.id}: ${items.length} words in one line (max ${blk.wordsPerLine} in this block)`);
      for (const it of items) {
        counts.total++;
        // the article of "η γάτα" counts for the article word, once a lesson teaches it
        if (it.article) for (const id of content.index.single.get(it.toks[0].tok) ?? []) {
          if (T.has(id)) tUses.set(id, tUses.get(id) + 1);
          if (T.has(id) || K.has(id)) used.add(id);
        }
        if (it.name || it.number) { counts.N++; continue; }
        if (it.unknown) { counts.bad++; miss('unknown', it.text, [], line.id); continue; }
        const pick = it.ids.find(id => T.has(id)) ?? it.ids.find(id => K.has(id)) ?? it.ids.find(id => C.has(id)) ?? it.ids.find(id => S.has(id));
        if (!pick) { counts.bad++; miss('untaught', it.text, it.ids, line.id); continue; }
        used.add(pick);
        if (T.has(pick)) { counts.T++; tUses.set(pick, tUses.get(pick) + 1); }
        else if (K.has(pick)) counts.K++;
        else if (C.has(pick)) counts.C++;
        else { counts.S++; sideTokens.set(pick, (sideTokens.get(pick) ?? 0) + 1); }
      }
    }

    const exMissing = new Map();      // word text → exercise ids
    for (const e of L.exercises ?? []) for (const seen of exerciseSeen(e, L)) for (const it of linkLine(seen.text, content.index, L.names ?? [])) {
      if (it.name || it.number || (it.unknown && seen.wrong)) continue;
      const ok = !it.unknown && it.ids.some(id => T.has(id) || K.has(id) || C.has(id) || S.has(id));
      if (ok) continue;
      if (!exMissing.has(it.text)) exMissing.set(it.text, { unknown: !!it.unknown, ids: it.ids ?? [], ex: new Set() });
      exMissing.get(it.text).ex.add(e.id);
    }
    for (const [text, m] of exMissing) add('warn', where, 'exercise-untaught', `"${text}"${m.unknown ? ' is not in the dictionary' : ` (${m.ids.join('/')}) is not taught yet`}, in exercise ${[...m.ex].join(', ')}`);

    for (const m of missing.values()) {
      const at = m.lines.length > 3 ? `${m.lines.slice(0, 3).join(', ')} … (${m.lines.length}×)` : m.lines.join(', ');
      if (m.kind === 'unknown') add('block', where, 'unknown-word', `"${m.text}" is not in the dictionary (misspelt, or add it to content/words): ${at}`);
      else add('block', where, 'untaught', `"${m.text}" (${m.ids.join('/')}) is not taught yet: add it to new_words, known_words or side_words: ${at}`);
    }

    // exercise encounters of new words
    const exUses = new Map([...T].map(id => [id, 0]));
    for (const e of L.exercises ?? []) for (const s of exerciseTexts(e, L)) for (const it of linkLine(s, content.index, L.names ?? [])) {
      for (const id of [...(it.ids ?? []), ...(it.article ? content.index.single.get(it.toks[0].tok) ?? [] : [])]) if (exUses.has(id)) exUses.set(id, exUses.get(id) + 1);
    }

    // --- rules
    const nNew = T.size;
    if (nNew > CONFIG.newWordsHardMax) add('block', where, 'new-words', `${nNew} new words (max ${CONFIG.newWordsHardMax})`);
    else if (kind === 'filler' && nNew > CONFIG.fillerNewMax) add('block', where, 'new-words', `extra lesson with ${nNew} new words (max ${CONFIG.fillerNewMax}): make them side_words`);
    else if (nNew > blk.newMax) add('warn', where, 'new-words', `${nNew} new words (aim ≤ ${blk.newMax} in this block)`);
    for (const [id, n] of tUses) {
      if (n === 0) add('block', where, 'new-unused', `new word "${id}" never appears in the story`);
      else if (n < blk.ownUsesMin) add('warn', where, 'new-once', `new word "${id}" appears ${n}× in the story (aim ≥ ${blk.ownUsesMin})`);
      if (n > 0 && n + exUses.get(id) < 3) add('warn', where, 'new-encounters', `new word "${id}": ${n + exUses.get(id)} encounters in story + exercises (aim ≥ 3)`);
    }
    const g = (L.grammar ?? []).length;
    if (g >= CONFIG.grammarNewBlock) add('block', where, 'grammar-load', `${g} new grammar points (max 1)`);
    else if (g >= CONFIG.grammarNewWarn) add('warn', where, 'grammar-load', `${g} new grammar points (aim 1)`);
    if ((L.specials ?? []).length >= CONFIG.specialsWarn) add('warn', where, 'specials', `${L.specials.length} new specials (aim ≤ 1)`);
    if ((L.pronunciation ?? []).length >= CONFIG.pronunciationWarn) add('warn', where, 'pronunciation', `${L.pronunciation.length} new pronunciation points (aim ≤ 1)`);

    const sideMax = kind === 'filler' ? CONFIG.fillerSideTypesBlock : CONFIG.sideTypesBlock;
    if (S.size > sideMax) add('block', where, 'side-words', `${S.size} side words (max ${sideMax})`);
    else if (S.size > CONFIG.sideTypesWarn && kind !== 'filler') add('warn', where, 'side-words', `${S.size} side words (aim ≤ ${CONFIG.sideTypesWarn})`);
    for (const id of S) {
      if (!sideTokens.has(id)) add('warn', where, 'side-unused', `side word "${id}" is declared but not in the story`);
      const ls = [...(sideLessons.get(id) ?? []), L.id]; sideLessons.set(id, ls);
      if (ls.length >= CONFIG.sidePromoteAfterLessons) add('warn', where, 'side-promote', `side word "${id}" used as a side word in ${ls.join(', ')}: promote it to a new word?`);
    }

    const total = counts.total || 1;
    const reread = (counts.K + counts.C + counts.N + counts.T) / total;
    const firstRead = (counts.K + counts.C + counts.N) / total;
    if (counts.S / total > blk.sideShare) add('warn', where, 'side-share', `side-word tokens are ${pct(counts.S / total)} of the story (max ${pct(blk.sideShare)})`);
    if (counts.C / total > CONFIG.cognateShareWarn) add('warn', where, 'cognate-share', `cognates are ${pct(counts.C / total)} of the story (warn above ${pct(CONFIG.cognateShareWarn)})`);
    if (reread < blk.rereadMin) add('warn', where, 'coverage', `re-read coverage ${pct(reread)} (aim ≥ ${pct(blk.rereadMin)})`);
    if (blk.firstReadMin && firstRead < blk.firstReadMin) add('warn', where, 'first-read', `first-read coverage ${pct(firstRead)} (aim ≥ ${pct(blk.firstReadMin)})`);
    const [lo, hi] = blk.tokens;
    if (counts.total > hi * CONFIG.lengthBlockFactor) add('block', where, 'length', `${counts.total} Greek words; far over ${hi} for this block (block above ${Math.round(hi * CONFIG.lengthBlockFactor)})`);
    else if (counts.total > hi || counts.total < lo) add('warn', where, 'length', `${counts.total} Greek words (aim ${lo}–${hi})`);
    add('report', where, 'stats', `${counts.total} words · new ${nNew} · coverage re-read ${pct(reread)}, first read ${pct(firstRead)} · cognates ${counts.C} · names/numbers ${counts.N} · side ${counts.S}`);

    // --- curriculum slot
    const slot = content.curriculum?.lessons?.find(s => s.id === L.id);
    if (content.curriculum && !slot) add('warn', where, 'curriculum', 'no slot for this lesson in content/curriculum.yaml');
    if (slot) {
      const planned = (slot.grammar ?? []).join(', '), actual = (L.grammar ?? []).join(', ');
      if (planned !== actual) add('warn', where, 'curriculum', `grammar differs from the curriculum slot (planned: ${planned || 'none'}; lesson: ${actual || 'none'})`);
      if ((slot.kind ?? 'core') !== kind) add('warn', where, 'curriculum', `kind "${kind}" but the slot says "${slot.kind}"`);
      if (slot.new_max != null && nNew > slot.new_max) add('warn', where, 'curriculum', `${nNew} new words; the slot allows ${slot.new_max}`);
    }

    results.push({ id: L.id, lesson: L, position: pos, counts, reread, firstRead, used, newWords: [...T], tUses: Object.fromEntries(tUses) });
    // an extra lesson can be skipped, so it teaches later lessons nothing
    if (kind !== 'filler') {
      for (const id of T) taughtIn.set(id, L.id);
      for (const id of own) cognates.add(id);
    }
  }

  // --- recycling across lessons (rules 2b, 2d)
  const owed = [];
  results.forEach((r, i) => {
    for (const id of r.newWords) {
      const next = results.slice(i + 1, i + 1 + CONFIG.recycleWindow);
      const hits = next.filter(x => x.used.has(id)).length;
      if (next.length === CONFIG.recycleWindow) {
        if (hits < CONFIG.recycleMinLessons) add('warn', r.id, 'recycling', `"${id}" reappears in ${hits} of the next ${CONFIG.recycleWindow} lessons (aim ≥ ${CONFIG.recycleMinLessons})`);
      } else if (hits < CONFIG.recycleMinLessons) {
        owed.push({ id, from: r.id, need: CONFIG.recycleMinLessons - hits, left: CONFIG.recycleWindow - next.length });
      }
      const far = results.slice(i + 1, i + 1 + CONFIG.neverReusedWindow);
      if (far.length === CONFIG.neverReusedWindow && !far.some(x => x.used.has(id))) add('warn', r.id, 'never-reused', `"${id}" never reappears in the next ${CONFIG.neverReusedWindow} lessons: should it have been a side word?`);
    }
  });
  if (owed.length && results.length) {
    const last = results[results.length - 1].id;
    // The lesson a word is due by: the `left`-th unwritten core slot after the last written lesson (fillers are written later).
    const written = new Set(results.map(r => r.id));
    const upcoming = (content.curriculum?.lessons ?? [])
      .filter(s => (s.kind ?? 'core') !== 'filler' && s.id > last && !written.has(s.id)).map(s => s.id);
    for (const o of owed) o.due = upcoming[o.left - 1] ?? `+${o.left}`;
    add('report', last, 'owed-words', `words to reuse in the next lessons: ${owed.map(o => `${o.id} (from ${o.from}, ${o.need} more within ${o.left}, by ${o.due})`).join('; ')}`);
    // before each lesson, the words due within the next 4 lessons. Never force them into a story.
    const soon = owed.filter(o => o.left <= CONFIG.owedSoonLessons);
    if (soon.length) {
      const byDue = new Map();
      for (const o of soon) byDue.set(o.due, [...(byDue.get(o.due) ?? []), `${o.id} (from ${o.from}, ${o.need} more)`]);
      add('report', last, 'owed-soon', `due within the next ${CONFIG.owedSoonLessons} lessons: ${[...byDue].map(([d, ws]) => `by ${d}: ${ws.join(', ')}`).join(' · ')}`);
    }
  }

  // --- *…* marks: an odd number of * would show a raw asterisk in the app
  const scan = (x, where, path, seen = new Set()) => {
    if (typeof x === 'string') {
      if ((x.match(/\*/g) ?? []).length % 2) add('block', where, 'marks', `unpaired * in ${path}: "${x.length > 70 ? x.slice(0, 70) + '…' : x}"`);
      return;
    }
    if (!x || typeof x !== 'object' || seen.has(x)) return;
    seen.add(x);
    if (x instanceof Map) { for (const [k, v] of x) scan(v, where === 'content' ? String(k) : where, `${path}.${k}`, seen); return; }
    for (const [k, v] of Object.entries(x)) scan(v, where, `${path}.${k}`, seen);
  };
  for (const L of content.lessons) scan(L, L.id, L.id);
  for (const key of ['words', 'grammar', 'desserts', 'notes', 'specials', 'pronunciation']) if (content[key] instanceof Map) scan(content[key], 'content', key);

  // --- note tables: every row has one cell per heading, or the table renders crooked
  for (const [id, n] of content.notes) {
    const t = n.table?.sv;
    if (!n.table) continue;
    if (!t || !Array.isArray(t.headers) || !Array.isArray(t.rows)) { add('block', id, 'note-table', 'table needs sv: {headers: [...], rows: [[...]]}'); continue; }
    t.rows.forEach((r, i) => { if (!Array.isArray(r) || r.length !== t.headers.length) add('block', id, 'note-table', `row ${i + 1} has ${Array.isArray(r) ? r.length : 0} cells, the headers have ${t.headers.length}`); });
  }

  // --- the ship's islands: a hundred, each with its name, object, fact and source (islands.mjs)
  if (content.voyage) for (const p of voyageProblems(content.voyage)) add('block', content.voyage.file, 'islands', p);

  findings.push(...checkLetters(content), ...checkCurriculum(content));
  return { findings, results, owed };
}

// Letters and accents, everywhere in the content (greek.mjs), because nobody who reads these files can see such a slip:
//   letters  a word with both Greek and Latin letters, or Latin letters in a field that holds Greek
//   accent   a word with several syllables and no accent (or too many), one syllable with an accent
// Not checked for accents: endings and stems (-ω), wrong options and common errors, which may be wrong on purpose.
const GREEK_FIELDS = new Set(['it', 'accept', 'forms', 'tables', 'cases', 'answers', 'pair', 'name']);
export function checkLetters(content) {
  const out = [], seen = new Set();
  const report = (where, rule, msg) => { const k = where + rule + msg; if (!seen.has(k)) { seen.add(k); out.push({ level: 'block', where, rule, msg }); } };
  const text = (s, where, path, greek, loose) => {
    for (const m of s.normalize('NFC').replace(/\[verb\]/g, '      ').matchAll(/['’]?[\p{L}\p{M}][\p{L}\p{M}'’]*/gu)) {
      const raw = m[0], at = `${path}: "${s.length > 60 ? s.slice(Math.max(0, m.index - 25), m.index + 35) + '…' : s}"`;
      if (mixedLetters(raw)) report(where, 'letters', `"${raw}" mixes Greek and Latin letters in ${at}`);
      else if (greek && isLatin(raw) && !CONFIG.latinWords.includes(normalise(raw))) report(where, 'letters', `"${raw}" has Latin letters in ${at}`);
      else if (isGreek(raw) && !loose && !/[-–]/.test((s[m.index - 1] ?? '') + (s[m.index + raw.length] ?? ''))) {
        const p = accentProblem(raw);
        if (p) report(where, 'accent', `"${raw}" ${p}, in ${at}`);
      }
    }
  };
  const walk = (x, where, path, greek, loose) => {
    if (typeof x === 'string') return text(x, where, path, greek, loose);
    if (!x || typeof x !== 'object') return;
    if (Array.isArray(x)) { x.forEach((v, i) => walk(v, where, `${path}[${i}]`, greek, loose)); return; }
    for (const [k, v] of Object.entries(x)) {
      if (['file', 'id', 'endings', 'conj', 'covers'].includes(k)) continue;
      if (k === 'options' && Array.isArray(v)) { v.forEach((o, i) => walk(o, where, `${path}.options[${i}]`, greek, !o?.correct)); continue; }
      walk(v, where, `${path}.${k}`, greek || GREEK_FIELDS.has(k), loose || k === 'common_errors');
    }
  };
  for (const L of content.lessons) walk(L, L.id, L.id, false, false);
  for (const key of ['words', 'grammar', 'desserts', 'specials', 'pronunciation', 'arcs']) for (const [id, x] of content[key]) walk(x, id, id, false, false);
  for (const U of content.uttal ?? []) walk(U, U.id, U.id, false, false);
  for (const { source, ...x } of content.voyage?.islands ?? []) walk(x, content.voyage.file, String(x.id), false, false);
  for (const l of content.voyage?.legs ?? []) walk(l, content.voyage.file, String(l.id), false, false);
  for (const { file, examples } of [...(content.verbExamples ?? []), ...(content.drillExamples ?? [])]) walk(examples, file, file, false, false);
  return out;
}

// The curriculum's logical order: every grammar point's prerequisites come in an earlier lesson.
export function checkCurriculum(content) {
  const out = [];
  const cur = content.curriculum;
  if (!cur) return out;
  const add = (level, rule, msg) => out.push({ level, where: 'curriculum', rule, msg });
  const points = new Map((cur.grammar_points ?? []).map(p => [p.id, p]));
  const firstLesson = new Map();
  const slots = [...(cur.lessons ?? [])].sort((a, b) => lessonNumber(a.id) - lessonNumber(b.id));
  const seen = new Set();
  for (const s of slots) {
    if (seen.has(s.id)) add('block', 'duplicate-slot', `lesson ${s.id} appears twice`);
    // the number is the place in the course; core lessons are L, extras are E
    if (!/^[LE]\d{3}$/.test(s.id)) add('block', 'slot-id', `${s.id}: a lesson id is L or E plus three digits`);
    else if ((s.id[0] === 'E') !== (s.kind === 'filler')) add('block', 'slot-id', `${s.id}: kind "${s.kind}" needs the prefix ${s.kind === 'filler' ? 'E' : 'L'}`);
    else if (slots.indexOf(s) + 1 !== lessonNumber(s.id)) add('block', 'slot-id', `${s.id}: the slot numbers must run 1, 2, 3 … without gaps (found it at place ${slots.indexOf(s) + 1})`);
    seen.add(s.id);
    for (const g of s.grammar ?? []) {
      if (!points.has(g)) { add('block', 'unknown-point', `${s.id}: grammar point "${g}" is not defined in grammar_points`); continue; }
      if (firstLesson.has(g)) add('warn', 'point-twice', `${s.id}: "${g}" is already introduced in ${firstLesson.get(g)} (split it into separate points)`);
      else firstLesson.set(g, s.id);
    }
  }
  for (const s of slots) for (const g of s.grammar ?? []) {
    for (const req of points.get(g)?.requires ?? []) {
      if (!points.has(req)) { add('block', 'unknown-point', `"${g}" requires unknown point "${req}"`); continue; }
      const at = firstLesson.get(req);
      if (!at) add('block', 'order', `${s.id}: "${g}" requires "${req}", which no lesson introduces`);
      else if (lessonNumber(at) >= lessonNumber(s.id)) add('block', 'order', `${s.id}: "${g}" requires "${req}", which only comes in ${at}`);
    }
  }
  for (const p of points.values()) if (!firstLesson.has(p.id)) add('report', 'unused-point', `"${p.id}" is defined but no lesson introduces it`);
  const kinds = {};
  for (const s of slots) kinds[s.kind ?? 'core'] = (kinds[s.kind ?? 'core'] ?? 0) + 1;
  const budget = slots.reduce((a, s) => a + (s.new_max ?? 0), 0);
  add('report', 'totals', `${slots.length} lessons (${Object.entries(kinds).map(([k, n]) => `${k} ${n}`).join(', ')}); new-word budget ${budget}`);
  return out;
}

export { tokenize };
