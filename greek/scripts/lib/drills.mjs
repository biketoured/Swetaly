// Grammar drills for the app's grammar dojo (how the dojo works: ../../../docs/grammar-dojo.md, the Italian app's).
//
// Nothing is tagged by hand. A grammar point says what it teaches (`covers:` in content/grammar/g-*.yaml), and
// this file finds the words in the story lines that show it:
//   covers: {verbs: [w-eimai], tense: present, persons: [1sg, 2sg, 3sg]}   or   {conj: a, …}   → blank a verb form
//   covers: {articles: [ο, η, το]}                                                            → blank an article
//   covers: {cases: [nom, acc]}                                                               → blank an article + noun
//   covers: {prepositions: [σε, από, για, με]}                                                → blank a preposition
// More sentences come from two files:
//   content/words/verb-examples.yaml     one sentence, six persons: {it: "[verb] στο πλοίο.", sv: "[jag] är på båten."}
//   content/grammar/examples.yaml        for the other kinds: {it: "Θέλω [έναν καφέ].", sv: "Jag vill ha en kaffe."}
// A sentence is asked only once every word in it has been met in a core lesson (as a new, known or side word).
//
// How it fails: a wrong id, person, tense or sentence stops the build with the file named (ContentError).
// Something merely suspicious (a word that may change with the person) is a warning.
import { ContentError, CASES, linkLine, normalise, tokenize, withoutArticle } from './content.mjs';

export const BLANK = '___';
/** The names used in `covers.persons`, in table order: I, you, he/she/it, we, you (plural or polite), they. */
export const PERSON_KEYS = ['1sg', '2sg', '3sg', '1pl', '2pl', '3pl'];
/** The Swedish subject for [jag], in table order. */
export const SV_SUBJECT = ['jag', 'du', 'hon', 'vi', 'ni', 'de'];
/** Words that change with the person, so a verb's example sentence can't contain them. (του, της, τους, με and σε also do, but are more often something else.) */
const PERSONAL = new Set('μου σου μας σας εγώ εσύ εμείς εσείς εμένα εσένα εμάς εσάς'.split(' '));

const list = x => (x == null ? [] : Array.isArray(x) ? x : [x]);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const isCap = s => s.charAt(0) !== s.charAt(0).toLowerCase();

/** Checks one grammar point's `covers` and resolves it against the dictionary. null = the point isn't drilled. */
export function resolveCovers(point, content, words, tenses) {
  const c = point.covers;
  if (!c) return null;
  const bad = msg => { throw new ContentError(point.file ?? point.id, `${point.id}: covers: ${msg}`); };
  const skip = new Set(list(c.skip));
  for (const id of skip) if (!content.ids.has(id)) bad(`skip names the line "${id}", which does not exist`);
  const kinds = [c.articles, c.prepositions, c.cases, c.verbs ?? c.conj].filter(Boolean).length;
  if (kinds > 1) bad('has more than one of articles, prepositions, cases and verbs; use one');
  if (kinds < 1) bad('needs verbs, conj, articles, prepositions or cases');
  if (c.articles) return { kind: 'article', articles: list(c.articles).map(normalise), skip };
  if (c.cases) {
    const cases = list(c.cases);
    for (const x of cases) if (!['nom', 'acc'].includes(x)) bad(`unknown case "${x}" (allowed: nom, acc)`);
    return { kind: 'case', cases, skip };
  }
  if (c.prepositions) {
    const prepositions = list(c.prepositions).map(normalise);
    for (const p of prepositions) if (![...(content.index.single.get(p) ?? [])].some(id => words[id]?.pos === 'prep')) bad(`"${p}" is not a preposition in the dictionary`);
    return { kind: 'preposition', prepositions, skip };
  }
  const tense = c.tense ?? 'present';
  if (!tenses[tense]) bad(`unknown tense "${tense}" (allowed: ${Object.keys(tenses).join(', ')})`);
  const persons = list(c.persons ?? PERSON_KEYS).map(p => {
    const i = PERSON_KEYS.indexOf(p);
    if (i < 0) bad(`unknown person "${p}" (allowed: ${PERSON_KEYS.join(', ')})`);
    return i;
  });
  const verbs = c.conj
    ? [...content.words.values()].filter(w => w.pos === 'verb' && list(c.conj).includes(w.conj)).map(w => w.id)
    : list(c.verbs);
  for (const id of verbs) {
    if (!words[id]) bad(`verb "${id}" is not in the dictionary`);
    if (!words[id].tables?.[tense]) bad(`verb "${id}" has no ${tense} table in the dictionary`);
  }
  return { kind: 'verb', verbs: new Set(verbs), tense, persons, skip };
}

/** The words of a Greek line with their place in it: [{tok, start, end, ids, name, multi}]. An article and its noun are two. */
const placed = (text, content, names) => linkLine(text, content.index, names)
  .flatMap(x => x.toks.map(t => ({ ...t, ids: x.ids ?? [], name: x.name, multi: x.toks.length > 1 && !x.article })));

// ---------- the article and the noun together ----------
const NOM = { m: { ο: 'def', ένας: 'indef' }, f: { η: 'def' } };
const ACC = { m: { τον: 'def', έναν: 'indef' }, f: { την: 'def', τη: 'def' } };
/** την keeps its -ν before a vowel and before κ π τ ξ ψ (and γκ μπ ντ τσ τζ); before other sounds it is τη. */
const thn = noun => (/^([αεηιουωάέήίόύώκπτξψ]|γκ|μπ|ντ)/.test(noun) ? 'την' : 'τη');

/**
 * The buttons for a noun with its article: subject form, object form and one mix of the two that isn't Greek
 * (*τον καφές). null when nothing changes between the forms: neuter words, and a feminine word after μία.
 */
export function caseOptions(w, kind) {
  const [nom] = w.cases?.nom ?? [], [acc] = w.cases?.acc ?? [];
  if (!nom || !acc) return null;
  if (w.gender === 'm') return kind === 'def' ? { nom: `ο ${nom}`, acc: `τον ${acc}`, mix: `τον ${nom}` } : { nom: `ένας ${nom}`, acc: `έναν ${acc}`, mix: `έναν ${nom}` };
  if (w.gender === 'f' && kind === 'def') return { nom: `η ${nom}`, acc: `${thn(acc)} ${acc}`, mix: `τον ${acc}` };
  return null;
}
/** The same mixed order every time, so the right button isn't always in the same place. */
const mixed = (options, seed) => {
  const h = s => [...s].reduce((a, c) => (a * 31 + c.codePointAt(0)) >>> 0, 7);
  return [...options].sort((a, b) => h(seed + a) - h(seed + b) || a.localeCompare(b));
};

/**
 * Every place in one line where a grammar point shows: [{start, end, dup, ...drill fields}]. `dup` = the same
 * form is elsewhere in the line, so a drill would give the answer away (still marked in the story).
 */
function lineHits(line, cov, content, words, names) {
  if (cov.skip.has(line.id)) return [];
  const toks = placed(line.it, content, names);
  const out = [];
  const blanked = (start, end) => line.it.slice(0, start) + BLANK + line.it.slice(end);
  const twice = t => toks.some(x => x !== t && x.tok === t.tok);
  const next = i => (toks[i + 1] && !toks[i + 1].multi && !line.it.slice(toks[i].end, toks[i + 1].start).trim() ? toks[i + 1] : null);
  const nouns = t => (t?.ids ?? []).filter(x => words[x]?.pos === 'noun');
  toks.forEach((t, i) => {
    if (t.multi) return;                                      // part of a set phrase (με λένε): not a choice
    if (cov.kind === 'verb') {
      const id = t.ids.find(x => cov.verbs.has(x));
      if (!id) return;
      const table = words[id].tables[cov.tense].map(normalise);
      const person = cov.persons.find(p => table[p] === t.tok);
      if (person === undefined) return;
      // είναι is both "she is" and "they are": the sentence says which, so the drill names no person
      const only = table.filter(f => f === t.tok).length === 1;
      out.push({ start: t.start, end: t.end, dup: twice(t), it: blanked(t.start, t.end), answer: line.it.slice(t.start, t.end), word: id, tense: cov.tense, ...(only && { person }) });
    } else if (cov.kind === 'preposition') {
      if (!cov.prepositions.includes(t.tok)) return;
      out.push({ start: t.start, end: t.end, dup: twice(t), it: blanked(t.start, t.end), answer: t.tok, options: cov.prepositions });
    } else if (cov.kind === 'article') {
      // only straight before a noun or a name: το can also mean "it" (το θέλω)
      const n = next(i);
      if (!cov.articles.includes(t.tok) || !(nouns(n).length || n?.name)) return;
      out.push({ start: t.start, end: t.end, dup: false, it: blanked(t.start, t.end), answer: t.tok, options: cov.articles });
    } else {
      const n = next(i), id = nouns(n).find(x => words[x].cases);
      if (!id) return;
      const w = words[id], g = w.gender;
      for (const [c, arts] of [['nom', NOM], ['acc', ACC]]) {
        const kind = arts[g]?.[t.tok];
        if (!cov.cases.includes(c) || !kind || normalise(w.cases[c]?.[0] ?? '') !== n.tok) continue;
        const o = caseOptions(w, kind);
        if (!o) continue;
        const first = isCap(line.it.slice(t.start, t.end)) ? cap : s => s;
        out.push({ start: t.start, end: n.end, dup: false, it: blanked(t.start, n.end), answer: first(o[c]), word: id, options: mixed(Object.values(o).map(first), line.it) });
      }
    }
  });
  return out;
}

const drillOf = ({ start, end, dup, ...d }) => d;

/** Every drill one story line gives for one grammar point. */
function lineDrills(line, lesson, point, cov, content, words) {
  return lineHits(line, cov, content, words, lesson.names ?? []).filter(h => !h.dup)
    .map((h, n) => ({ id: `${line.id}:${point.id}:${n}`, point: point.id, kind: cov.kind, lesson: lesson.id, full: line.it, sv: line.sv ?? '', ...drillOf(h) }));
}

/**
 * Where the lesson's own grammar shows in its story, as character ranges per line: lineId → [[start, end], …].
 * Only the grammar points the lesson teaches, only its own lines.
 */
export function grammarMarks(content, words, tenses) {
  const out = {};
  for (const L of content.lessons) for (const gid of L.grammar ?? []) {
    const g = content.grammar.get(gid);
    const cov = g && resolveCovers(g, content, words, tenses);
    if (!cov) continue;
    for (const ch of L.chapters ?? []) for (const line of ch.lines ?? []) {
      if (!line.it) continue;
      for (const h of lineHits(line, cov, content, words, L.names ?? [])) (out[line.id] ??= []).push([h.start, h.end]);
    }
  }
  for (const r of Object.values(out)) r.sort((a, b) => a[0] - b[0]);
  return out;
}

/**
 * Example sentences for verbs: {w-meno: {present: [{it: "[verb] στη Σέριφο.", sv: "[jag] bor på Serifos."}]}}.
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
      if (list(rows).length && !table) bad(`has example sentences in ${tense}, but no ${tense} table in the dictionary`);
      for (const r of list(rows)) {
        const it = String(r?.it ?? '').trim(), svText = String(r?.sv ?? '').trim();
        const where = `${tense}, "${it || svText}"`;
        if (it.split('[verb]').length !== 2) bad(`${where}: the Greek needs [verb] exactly once`);
        if (svText.split('[jag]').length !== 2) bad(`${where}: the Swedish needs [jag] exactly once`);
        for (const t of tokenize(it.replace('[verb]', ' '))) {
          if (PERSONAL.has(t)) warn(`${file}: ${id}, ${where}: "${t}" may change with the person (εγώ … αυτοί)`);
          else if ([...(content.index.single.get(t) ?? [])].some(x => words[x]?.pos === 'adj')) warn(`${file}: ${id}, ${where}: the adjective "${t}" may change with the person`);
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

/** Example sentences for the other kinds, one bracket each: {g-arthra: [{it: "[Η] γάτα είναι εδώ.", sv: "Katten är här."}]}. */
export function exampleDrills(docs, covers, content, words) {
  const out = [];
  for (const { file, examples } of docs) for (const [pid, rows] of Object.entries(examples ?? {})) {
    const bad = msg => { throw new ContentError(file, `${pid}: ${msg}`); };
    if (!content.grammar.has(pid)) bad('is not a grammar point');
    const cov = covers.get(pid);
    if (!cov) continue;                                       // the point isn't in a lesson yet
    if (cov.kind === 'verb') bad('drills verbs: put its sentences in content/words/verb-examples.yaml');
    for (const r of list(rows)) {
      const it = String(r?.it ?? '').trim(), svText = String(r?.sv ?? '').trim();
      const m = it.match(/^([^[\]]*)\[([^[\]]+)\]([^[\]]*)$/);
      if (!m) bad(`"${it}": mark the answer with [ ] exactly once`);
      if (!svText) bad(`"${it}": the Swedish is missing`);
      const full = m[1] + m[2] + m[3], start = m[1].length;
      const hit = lineHits({ id: '', it: full }, cov, content, words, []).find(h => h.start === start && h.end === start + m[2].length);
      if (!hit) bad(`"${it}": [${m[2]}] is not something this point asks for (check the article, the noun's gender and its cases in the dictionary)`);
      if (hit.dup) bad(`"${it}": [${m[2]}] is in the sentence twice, which gives the answer away`);
      out.push({ id: `${pid}:${full}`, point: pid, kind: cov.kind, full, sv: svText, ...drillOf(hit) });
    }
  }
  return out;
}

/**
 * Irregular verbs grow slower in the grammar dojo: a right review strengthens the point less, so it takes more
 * repetition (the factors: the app's CONFIG.grammar.growth). είμαι: every form has to be learned. πάω, λέω, τρώω and
 * ακούω: short forms with one pattern (πάω, πας, πάει, πάμε, πάτε, πάνε). Claude's choice, after the Italian app's groups.
 */
export const VERB_GROWTH = { είμαι: 'slow', πάω: 'medium', λέω: 'medium', τρώω: 'medium', ακούω: 'medium' };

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
  const metIn = new Map();           // word → the first core lesson that lists it (an extra lesson can be skipped)
  content.lessons.forEach((L, i) => {
    if ((L.kind ?? 'core') === 'filler') return;
    for (const id of [...(L.new_words ?? []), ...(L.known_words ?? []), ...(L.side_words ?? [])]) if (!metIn.has(id)) metIn.set(id, i);
  });
  /** The lesson after which every word of a sentence has been met; null (with a warning) when one never is. */
  const lessonFor = (text, where) => {
    let last = -1; const missing = [];
    for (const x of linkLine(text, content.index)) {
      if (x.name || x.number) continue;
      const at = (x.ids ?? []).map(id => metIn.get(id)).filter(i => i !== undefined);
      if (!at.length) missing.push(x.text); else last = Math.max(last, Math.min(...at));
    }
    if (missing.length) warn(`${where}: "${text}" waits, because no core lesson has ${missing.map(t => `"${t}"`).join(', ')}`);
    return missing.length || last < 0 ? null : content.lessons[last].id;
  };
  // verb examples → one drill per person the point covers; a person no point covers yet is only shown in the verb tree
  for (const [wordId, byTense] of Object.entries(examples)) for (const [tense, rows] of Object.entries(byTense)) {
    let drilled = false;
    for (const [id, cov] of covers) {
      if (cov.kind !== 'verb' || cov.tense !== tense || !cov.verbs.has(wordId)) continue;
      drilled = true;
      for (const r of rows) {
        const lesson = lessonFor(r.it[cov.persons[0]], `verb-examples.yaml, ${wordId}`);
        for (const p of cov.persons) drills.push({
          id: `${wordId}:${tense}:${r.gap}:${p}`, point: id, kind: 'verb', lesson,
          it: r.gap, answer: words[wordId].tables[tense][p], full: r.it[p], sv: r.sv[p], word: wordId, tense, person: p,
        });
      }
    }
    if (!drilled) warn(`${wordId}: its ${tense} example sentences show in the verb tree, but no grammar point in a lesson drills them yet`);
  }
  for (const d of exampleDrills(content.drillExamples ?? [], covers, content, words)) drills.push({ ...d, lesson: lessonFor(d.full, `examples.yaml, ${d.point}`) });
  // the verbs a point drills that have no example sentences of their own (told by the build, so they can be written)
  const lacking = new Set();
  for (const cov of covers.values()) if (cov.kind === 'verb') for (const v of cov.verbs) if (words[v]?.taughtIn && !examples[v]?.[cov.tense]) lacking.add(`${v} ${cov.tense}`);
  return { points, drills: drills.filter(d => d.lesson), noteGrammar, examples, lacking: [...lacking].sort() };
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
export { CASES, withoutArticle };
