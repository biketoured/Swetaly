// Grammar drills for the app's grammar dojo (docs/grammar-dojo.md; Edvard, 2026-12-10/11).
//
// Nothing is tagged by hand. A grammar point says what it teaches (`covers:` in content/grammar/g-*.yaml), and
// this file finds the words in the story lines that show it:
//   covers: {verbs: [w-essere], tense: presente, persons: [io, tu, lei]}   or   {conj: are, …}   → blank a verb form
//   covers: {articles: [il, la, "l'"]}                                                           → blank an article
//   covers: {prepositions: [di, a, in, per]}                                                     → blank a preposition
// Edvard's example sentences (content/words/verb-examples.yaml) give more drills: one sentence, six persons.
//
// How it fails: a wrong id, person, tense or sentence stops the build with the file named (ContentError).
// Something merely suspicious (a word that may change with the person) is a warning.
import { ContentError, linkLine, normalise, tokenize } from './content.mjs';

export const BLANK = '___';
/** The names used in `covers.persons`, in table order. */
const PERSON_KEYS = ['io', 'tu', 'lei', 'noi', 'voi', 'loro'];
/** The Swedish subject for [jag], in table order. */
export const SV_SUBJECT = ['jag', 'du', 'hon', 'vi', 'ni', 'de'];
/** Italian words that change with the person, so an example sentence can't contain them (Edvard's rule, 2026-12-11). */
const PERSONAL = new Set(('mi ti si ci vi io tu lui lei noi voi loro me te sé se ' +
  'mio mia miei mie tuo tua tuoi tue suo sua suoi sue nostro nostra nostri nostre vostro vostra vostri vostre').split(' '));

const list = x => (x == null ? [] : Array.isArray(x) ? x : [x]);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

/** Checks one grammar point's `covers` and resolves it against the dictionary. null = the point isn't drilled. */
export function resolveCovers(point, content, words, tenses) {
  const c = point.covers;
  if (!c) return null;
  const bad = msg => { throw new ContentError(point.file ?? point.id, `${point.id}: covers: ${msg}`); };
  const skip = new Set(list(c.skip));
  for (const id of skip) if (!content.ids.has(id)) bad(`skip names the line "${id}", which does not exist`);
  if ([c.articles, c.prepositions, c.verbs ?? c.conj].filter(Boolean).length > 1) bad('has more than one of articles, prepositions and verbs; use one');
  if (c.prepositions) {
    const prepositions = list(c.prepositions).map(normalise);
    for (const p of prepositions) if (![...(content.index.single.get(p) ?? [])].some(id => words[id]?.pos === 'prep')) bad(`"${p}" is not a preposition in the dictionary`);
    return { kind: 'preposition', prepositions, skip };
  }
  if (c.articles) {
    return { kind: 'article', articles: list(c.articles).map(normalise), skip };
  }
  if (!c.verbs && !c.conj) bad('needs verbs, conj, articles or prepositions');
  const tense = c.tense ?? 'presente';
  if (!tenses[tense]) bad(`unknown tense "${tense}" (allowed: ${Object.keys(tenses).join(', ')})`);
  const persons = list(c.persons ?? PERSON_KEYS).map(p => {
    const i = PERSON_KEYS.indexOf(p);
    if (i < 0) bad(`unknown person "${p}" (allowed: ${PERSON_KEYS.join(', ')})`);
    return i;
  });
  const verbs = c.conj
    ? [...content.words.values()].filter(w => w.pos === 'verb' && w.conj === c.conj).map(w => w.id)
    : list(c.verbs);
  for (const id of verbs) {
    if (!words[id]) bad(`verb "${id}" is not in the dictionary`);
    if (!words[id].tables?.[tense]) bad(`verb "${id}" has no ${tense} table in the dictionary`);
  }
  return { kind: 'verb', verbs: new Set(verbs), tense, persons, skip };
}

/** The tokens of an Italian line with their place in the text: [{tok, start, end, ids, multi}]. null if they can't be placed. */
function placed(text, content, names) {
  const low = normalise(text);
  if (low.length !== text.length) return null;
  const out = [];
  let at = 0;
  for (const item of linkLine(text, content.index, names)) {
    const toks = item.text.split(' ');
    for (const tok of toks) {
      const start = low.indexOf(tok, at);
      if (start < 0) return null;
      at = start + tok.length;
      out.push({ tok, start, end: at, ids: item.ids ?? [], multi: toks.length > 1 });
    }
  }
  return out;
}

/**
 * Every place in one story line where a grammar point shows: [{start, end, dup, ...drill fields}]. `dup` = the same
 * form is elsewhere in the line, so a drill would give the answer away (still marked in the story, F3).
 */
function lineHits(line, point, cov, content, words, names) {
  if (cov.skip.has(line.id)) return [];
  const toks = placed(line.it, content, names);
  if (!toks) return [];
  const out = [];
  const blanked = (start, end, pad = '') => line.it.slice(0, start) + BLANK + pad + line.it.slice(end);
  if (cov.kind === 'verb') {
    for (const t of toks) {
      if (t.multi) continue;                                  // part of a set phrase (come stai): not grammar yet
      const id = t.ids.find(x => cov.verbs.has(x));
      if (!id) continue;
      const person = cov.persons.find(p => normalise(words[id].tables[cov.tense][p]) === t.tok);
      if (person === undefined) continue;
      const dup = toks.some(x => x !== t && x.tok === t.tok);   // the same form elsewhere in the line gives the answer away
      out.push({ start: t.start, end: t.end, dup, it: blanked(t.start, t.end), answer: line.it.slice(t.start, t.end), word: id, tense: cov.tense, person });
    }
  } else if (cov.kind === 'preposition') {
    for (const t of toks) {
      if (t.multi || !cov.prepositions.includes(t.tok)) continue;   // a set phrase (per favore, in tutto): not a choice
      const dup = toks.some(x => x !== t && x.tok === t.tok);     // the same one elsewhere gives the answer away
      out.push({ start: t.start, end: t.end, dup, it: blanked(t.start, t.end), answer: t.tok, options: cov.prepositions });
    }
  } else {
    toks.forEach((t, i) => {
      if (t.multi) return;
      // "l'acqua" may be one token; split the article off
      const el = t.tok.match(/^(\p{L}+')(\p{L}.*)$/u);
      const art = el && cov.articles.includes(el[1]) ? el[1] : cov.articles.includes(t.tok) ? t.tok : null;
      if (!art) return;
      // only straight before a noun: "la" can also mean "her", and "un po'" is a set phrase
      const nounIds = el && art === el[1] ? t.ids : (toks[i + 1] && !toks[i + 1].multi ? toks[i + 1].ids : []);
      const between = art === t.tok && toks[i + 1] ? line.it.slice(t.end, toks[i + 1].start) : '';
      if (between.trim() || !nounIds.some(x => words[x]?.pos === 'noun')) return;
      const end = t.start + art.length;
      out.push({ start: t.start, end, dup: false, it: blanked(t.start, end, art.endsWith("'") ? ' ' : ''), answer: normalise(line.it.slice(t.start, end)), options: cov.articles });
    });
  }
  return out;
}

/** Every drill one story line gives for one grammar point. */
function lineDrills(line, lesson, point, cov, content, words) {
  return lineHits(line, point, cov, content, words, lesson.names ?? []).filter(h => !h.dup)
    .map(({ start, end, dup, ...d }, n) => ({ id: `${line.id}:${point.id}:${n}`, point: point.id, kind: cov.kind, lesson: lesson.id, full: line.it, sv: line.sv ?? '', ...d }));
}

/**
 * F3 (Edvard, 2026-12-12): where the lesson's own grammar shows in its story, as character ranges per line:
 * lineId → [[start, end], …]. Only the grammar points the lesson teaches, only its own lines.
 */
export function grammarMarks(content, words, tenses) {
  const out = {};
  for (const L of content.lessons) for (const gid of L.grammar ?? []) {
    const g = content.grammar.get(gid);
    const cov = g && resolveCovers(g, content, words, tenses);
    if (!cov) continue;
    for (const ch of L.chapters ?? []) for (const line of ch.lines ?? []) {
      if (!line.it) continue;
      for (const h of lineHits(line, g, cov, content, words, L.names ?? [])) (out[line.id] ??= []).push([h.start, h.end]);
    }
  }
  for (const r of Object.values(out)) r.sort((a, b) => a[0] - b[0]);
  return out;
}

/**
 * Edvard's example sentences: {w-parlare: {presente: [{it: "[verb] sempre a voce alta.", sv: "[jag] pratar alltid högt."}]}}.
 * Returns wordId → tense → [{it: six sentences, sv: six sentences, gap}], and warns about words that may change.
 */
export function verbExamples(docs, content, words, tenses, warn) {
  const out = {};
  for (const { file, examples } of docs) for (const [id, byTense] of Object.entries(examples ?? {})) {
    const bad = msg => { throw new ContentError(file, `${id}: ${msg}`); };
    if (!words[id]) bad('is not in the dictionary');
    for (const [tense, rows] of Object.entries(byTense ?? {})) {
      if (!tenses[tense]) bad(`unknown tense "${tense}" (allowed: ${Object.keys(tenses).join(', ')})`);
      const table = words[id].tables?.[tense];
      const filled = list(rows).filter(r => r && (String(r.it ?? '').trim() || String(r.sv ?? '').trim()));
      if (filled.length && !table) bad(`has example sentences in ${tense}, but no ${tense} table in the dictionary`);
      for (const r of filled) {
        const it = String(r.it ?? '').trim(), svText = String(r.sv ?? '').trim();
        const where = `${tense}, "${it || svText}"`;
        if (it.split('[verb]').length !== 2) bad(`${where}: the Italian needs [verb] exactly once`);
        if (svText.split('[jag]').length !== 2) bad(`${where}: the Swedish needs [jag] exactly once`);
        for (const t of tokenize(it.replace('[verb]', ' '))) {
          if (PERSONAL.has(t)) warn(`${file}: ${id}, ${where}: "${t}" may change with the person (io … loro)`);
          else if ([...(content.index.single.get(t) ?? [])].some(x => words[x]?.pos === 'adj')) warn(`${file}: ${id}, ${where}: the adjective "${t}" may change with the person (stanco → stanchi)`);
        }
        const start = it.startsWith('[verb]'), svStart = svText.startsWith('[jag]');
        ((out[id] ??= {})[tense] ??= []).push({
          it: table.map(f => it.replace('[verb]', () => (start ? cap(f) : f))),
          sv: SV_SUBJECT.map(s => svText.replace('[jag]', () => (svStart ? cap(s) : s))),
          gap: it.replace('[verb]', BLANK),
        });
      }
    }
  }
  return out;
}

/**
 * The twelve core verbs (Edvard, 2026-12-12: the most frequent irregular verbs, from quickitalian.eu's "Italian
 * Irregular Verbs", ordered by corpus frequency) grow slower in the grammar dojo: a right review strengthens the point
 * less, so it takes more repetition. Two groups (Edvard, 2026-12-13; the choice is Claude's); the factors are in
 * the app, CONFIG.grammar.growth (slow 0.4, medium 0.7); every other verb grows normally (1.0).
 *   slow:   4–6 of 6 present forms can't be guessed from the infinitive, and they are everywhere
 *           (auxiliaries and modals): sono/è/siamo, ho/hanno, faccio/fanno, vado/vanno, posso/può, voglio/vuoi, devo/dobbiamo.
 *   medium: irregular, but by one pattern learned once: so/sai/sa/sanno like ho/hai/ha/hanno; sto/stai/sta and
 *           do/dai/dà are short -are forms; dire keeps dic- (dico, diciamo); vengo/vieni/viene.
 * A point drilling several verbs takes its slowest one (g-fare-stare is slow because of fare).
 */
export const VERB_GROWTH = {
  essere: 'slow', avere: 'slow', fare: 'slow', andare: 'slow', potere: 'slow', volere: 'slow', dovere: 'slow',
  venire: 'medium', sapere: 'medium', dire: 'medium', stare: 'medium', dare: 'medium',
};
export const CORE_VERBS = Object.keys(VERB_GROWTH);

/** The growth group of a verb point: its slowest verb ('slow' before 'medium'), or undefined for normal growth. */
export function growthOf(verbIds, words) {
  const groups = [...verbIds].map(v => VERB_GROWTH[words[v]?.it]);
  return groups.includes('slow') ? 'slow' : groups.includes('medium') ? 'medium' : undefined;
}

/** The grammar data of content.json: the points, the drills, and which point a note belongs to. */
export function buildGrammar(content, words, tenses, warn) {
  const taughtIn = new Map();
  for (const L of content.lessons) for (const g of L.grammar ?? []) if (!taughtIn.has(g)) taughtIn.set(g, L.id);
  const noteGrammar = {};
  for (const n of content.notes.values()) if (n.grammar) noteGrammar[n.id] = n.grammar;

  const examples = verbExamples(content.verbExamples ?? [], content, words, tenses, warn);
  const points = {}, drills = [], covers = new Map();
  for (const g of content.grammar.values()) {
    const cov = resolveCovers(g, content, words, tenses);
    if (!taughtIn.has(g.id)) continue;                       // not in any lesson yet
    const growth = cov?.kind === 'verb' ? growthOf(cov.verbs, words) : undefined;
    points[g.id] = { id: g.id, title: (g.title?.sv ?? g.title ?? g.id), taughtIn: taughtIn.get(g.id), drill: cov?.kind ?? null, ...(growth && { growth }) };
    if (cov) covers.set(g.id, cov);
  }
  for (const [id, cov] of covers) {
    const point = content.grammar.get(id);
    for (const L of content.lessons) for (const ch of L.chapters ?? []) for (const line of ch.lines ?? []) {
      if (line.it) drills.push(...lineDrills(line, L, point, cov, content, words));
    }
  }
  // example sentences → one drill per person the point covers; a person no point covers yet is only shown in the verb tree
  for (const [wordId, byTense] of Object.entries(examples)) for (const [tense, rows] of Object.entries(byTense)) {
    let drilled = false;
    for (const [id, cov] of covers) {
      if (cov.kind !== 'verb' || cov.tense !== tense || !cov.verbs.has(wordId)) continue;
      drilled = true;
      rows.forEach((r, i) => cov.persons.forEach(p => drills.push({
        id: `${wordId}:${tense}:${i}:${p}`, point: id, kind: 'verb', lesson: words[wordId].taughtIn ?? null,
        it: r.gap, answer: words[wordId].tables[tense][p], full: r.it[p], sv: r.sv[p], word: wordId, tense, person: p,
      })));
    }
    if (!drilled) warn(`${wordId}: its ${tense} example sentences show in the verb tree, but no grammar point in a lesson drills them yet`);
  }
  // the verb + tense pairs the dojo drills for verbs a lesson has taught: each gets an example block (lib/skeletons.mjs)
  const wanted = new Map();
  for (const cov of covers.values()) if (cov.kind === 'verb') for (const v of cov.verbs) {
    if (words[v]?.taughtIn) wanted.set(`${v} ${cov.tense}`, { wordId: v, tense: cov.tense, lesson: words[v].taughtIn });
  }
  const wantedList = [...wanted.values()].sort((a, b) => a.lesson.localeCompare(b.lesson) || a.wordId.localeCompare(b.wordId));
  return { points, drills: drills.filter(d => d.lesson), noteGrammar, examples, wanted: wantedList };
}

/** The grammar points an exercise tests: those of its notes, plus an optional `grammar:` in the lesson file. */
export function exercisePoints(out, src, content, noteGrammar) {
  const ids = new Set();
  const add = notes => { for (const n of notes ?? []) if (noteGrammar[n.id]) ids.add(noteGrammar[n.id]); };
  add(out.notes);
  for (const o of out.options) add(o.notes);
  for (const c of out.common_errors) add(c.notes);
  for (const g of list(src?.grammar)) {
    if (!content.grammar.has(g)) throw new ContentError(src.id, `grammar point "${g}" does not exist`);
    ids.add(g);
  }
  return [...ids];
}
