// Loads every content file, builds the word index and links story text to word IDs.
// Used by the checker (check-content.mjs) and the app content build (build-app-content.mjs).
// Pure Node + js-yaml. Throws ContentError with the file name when a file is broken.
// The field `it:` holds the Greek: the name is the Italian app's, kept so that fixes can move between the two apps.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import yaml from 'js-yaml';
import { accents, normalise, plain, wordKey } from './greek.mjs';

export { normalise };

export class ContentError extends Error {
  constructor(file, message) { super(`${file}: ${message}`); this.file = file; }
}

function yamlFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter(f => /\.ya?ml$/i.test(f)).sort().map(f => join(dir, f));
}

function readYaml(root, file) {
  // NFC: an accent typed as a letter of its own is joined to its vowel, so equal words are equal text everywhere
  const text = readFileSync(file, 'utf8').normalize('NFC');
  try { return yaml.load(text, { filename: file }) ?? {}; }
  catch (e) { throw new ContentError(relative(root, file), `YAML error: ${e.message.split('\n')[0]}`); }
}

// ---------- verb forms ----------
/**
 * The regular present-tense classes (`conj:` in the dictionary), by the ending of the dictionary form, which in Greek
 * is the "I" form. Irregular verbs (είμαι, πάω, λέω, τρώω, ακούω) list their six forms in `tables: {present: […]}`.
 */
export const CONJUGATIONS = {
  a: ['ω', ['ω', 'εις', 'ει', 'ουμε', 'ετε', 'ουν']],                          // μένω
  b1: ['άω', ['άω', 'άς', 'άει', 'άμε', 'άτε', 'άνε']],                        // μιλάω
  b2: ['ώ', ['ώ', 'είς', 'εί', 'ούμε', 'είτε', 'ούν']],                        // μπορώ
  omai: ['ομαι', ['ομαι', 'εσαι', 'εται', 'όμαστε', 'εστε', 'ονται']],         // έρχομαι (ερχόμαστε: the accent moves)
};
/** The six present-tense forms (εγώ … αυτοί), or [] when the class is unknown or doesn't fit the word. */
export function conjugate(lemma, conj) {
  const [end, endings] = CONJUGATIONS[conj] ?? [];
  const l = normalise(lemma);
  if (!end || !l.endsWith(end)) return [];
  const stem = l.slice(0, -end.length);
  return endings.map(e => (accents(e) ? plain(stem) : stem) + e);
}

// ---------- tokenising ----------
/** A word: anything between spaces and punctuation. ; is the Greek question mark and · the Greek semicolon. */
const TOKEN = /[^\s.,;:!?¿¡"«»“”„()[\]{}*_/…·–—-]+/gu;

/** The words of a Greek line with their place in it: [{tok, start, end}]. Apostrophes stay (σ', απ'); see wordKey. */
export function tokensOf(text, caps) {
  const out = [];
  for (const m of String(text).normalize('NFC').matchAll(TOKEN)) {
    const lead = m[0].match(/^['’‘`´]*/)[0].length, raw = m[0].slice(lead);
    if (!/\p{L}|\d/u.test(raw)) continue;
    out.push({ tok: wordKey(raw, caps), start: m.index + lead, end: m.index + m[0].length });
  }
  return out;
}
export const tokenize = (text, caps) => tokensOf(text, caps).map(t => t.tok);

// ---------- loading ----------
const ARTICLE = /^(ο|η|το|οι|τα|ένας|μία|μια|ένα)\s+/;
export const withoutArticle = it => normalise(it).replace(ARTICLE, '');

export function loadContent(root) {
  const c = root;
  const files = [];
  const ids = new Map();               // every ID → file, to catch duplicates
  const problems = [];                 // structural problems found while loading: {file, msg}
  const claim = (id, file) => {
    if (!id) return;
    if (ids.has(id)) problems.push({ file, msg: `duplicate ID "${id}" (also in ${ids.get(id)})` });
    else ids.set(id, file);
  };

  // words. A word's `forms` are what a story may use: those listed, plus its present tense and its cases.
  // Other tenses in `tables` are not added, so a story can't use a tense nobody has listed.
  const words = new Map();
  const notes = new Map();
  const verbExamples = [];             // content/words/verb-examples.yaml: {file, examples}
  const drillExamples = [];            // content/grammar/examples.yaml: {file, examples}
  for (const f of yamlFiles(join(c, 'content', 'words'))) {
    const rel = relative(root, f); files.push(rel);
    const doc = readYaml(root, f);
    if (doc.verb_examples) verbExamples.push({ file: rel, examples: doc.verb_examples });
    for (const w of doc.words ?? []) {
      if (!w.id || !w.it) { problems.push({ file: rel, msg: `word without id or it: ${JSON.stringify(w).slice(0, 80)}` }); continue; }
      claim(w.id, rel);
      const forms = new Set((w.forms ?? []).map(normalise));
      const add = f => { if (f) forms.add(normalise(f)); };
      if (w.conj) {
        const present = conjugate(w.it, w.conj);
        if (!present.length) problems.push({ file: rel, msg: `${w.id}: conj "${w.conj}" doesn't fit "${w.it}" (classes: ${Object.entries(CONJUGATIONS).map(([k, [end]]) => `${k} = -${end}`).join(', ')})` });
        present.forEach(add);
      }
      if (Array.isArray(w.tables?.present)) w.tables.present.forEach(add);
      for (const [name, pair] of Object.entries(w.cases ?? {})) {
        if (!CASES.includes(name) || !Array.isArray(pair) || pair.length > 2) problems.push({ file: rel, msg: `${w.id}: cases.${name} must be one of ${CASES.join(', ')} with [singular, plural]` });
        else pair.forEach(add);
      }
      if (forms.size === 0) forms.add(withoutArticle(w.it));
      words.set(w.id, { ...w, file: rel, forms: [...forms] });
      for (const n of w.notes ?? []) { claim(n.id, rel); notes.set(n.id, { ...n, word: w.id, file: rel }); }
    }
  }

  // grammar: points (id + blocks), specials, pronunciation, example sentences for the dojo
  const grammar = new Map(), specials = new Map(), pronunciation = new Map();
  for (const f of yamlFiles(join(c, 'content', 'grammar'))) {
    const rel = relative(root, f); files.push(rel);
    const doc = readYaml(root, f);
    if (doc.drill_examples) drillExamples.push({ file: rel, examples: doc.drill_examples });
    if (doc.id) {
      claim(doc.id, rel); grammar.set(doc.id, { ...doc, file: rel });
      for (const b of doc.blocks ?? []) { claim(b.id, rel); if (/^n-/.test(b.id)) notes.set(b.id, { ...b, grammar: doc.id, file: rel }); }
    }
    for (const s of doc.specials ?? []) { claim(s.id, rel); specials.set(s.id, { ...s, file: rel }); notes.set(s.id, { ...s, file: rel }); }
    for (const p of doc.pronunciation ?? []) { claim(p.id, rel); pronunciation.set(p.id, { ...p, file: rel }); notes.set(p.id, { ...p, file: rel }); }
  }

  // desserts
  const desserts = new Map();
  for (const f of yamlFiles(join(c, 'content', 'desserts'))) {
    const rel = relative(root, f); files.push(rel);
    const doc = readYaml(root, f);
    for (const kind of ['facts', 'quotes']) for (const d of doc[kind] ?? []) { claim(d.id, rel); desserts.set(d.id, { ...d, kind, file: rel }); }
  }

  // world: characters and places per arc; their names count as names in stories
  const characters = new Map(), places = new Map(), arcs = new Map();
  for (const f of yamlFiles(join(c, 'content', 'world'))) {
    const rel = relative(root, f); files.push(rel);
    const doc = readYaml(root, f);
    if (doc.arc) arcs.set(doc.arc, { ...doc, file: rel });
    for (const ch of doc.characters ?? []) { claim(ch.id, rel); characters.set(ch.id, { ...ch, arc: doc.arc, file: rel }); }
    for (const p of doc.places ?? []) { claim(p.id, rel); places.set(p.id, { ...p, arc: doc.arc, file: rel }); }
  }

  // the Uttalsdojo: one sound lesson per file, in id order (U01, U02 …)
  const uttal = [];
  for (const f of yamlFiles(join(c, 'content', 'uttal'))) {
    const rel = relative(root, f); files.push(rel);
    const doc = readYaml(root, f);
    if (!doc.id) { problems.push({ file: rel, msg: 'sound lesson without id' }); continue; }
    claim(doc.id, rel);
    uttal.push({ ...doc, file: rel });
  }
  uttal.sort((a, b) => String(a.id).localeCompare(String(b.id)));

  // curriculum (optional)
  let curriculum = null;
  const curFile = join(c, 'content', 'curriculum.yaml');
  if (existsSync(curFile)) { files.push(relative(root, curFile)); curriculum = readYaml(root, curFile); }

  // the ship's route (optional): the islands in sailing order (checked by islands.mjs)
  let voyage = null;
  const isleFile = join(c, 'content', 'islands.yaml');
  if (existsSync(isleFile)) { const rel = relative(root, isleFile); files.push(rel); voyage = { ...readYaml(root, isleFile), file: rel }; }

  // lessons, in course order by number (L001, L002, L003, E004, L005 …; E = extra)
  const lessons = [];
  for (const f of yamlFiles(join(c, 'content', 'lessons'))) {
    const rel = relative(root, f); files.push(rel);
    const doc = readYaml(root, f);
    if (!doc.id) { problems.push({ file: rel, msg: 'lesson without id' }); continue; }
    claim(doc.id, rel);
    for (const ch of doc.chapters ?? []) { claim(ch.id, rel); for (const l of ch.lines ?? []) claim(l.id, rel); }
    for (const e of doc.exercises ?? []) claim(e.id, rel);
    lessons.push({ ...doc, file: rel });
  }
  lessons.sort((a, b) => Number(String(a.id).slice(1)) - Number(String(b.id).slice(1)));

  const index = buildIndex(words, characters, places);
  return { root, files, ids, problems, words, verbExamples, drillExamples, notes, grammar, specials, pronunciation, desserts, characters, places, arcs, curriculum, voyage, lessons, uttal, index };
}

/** A noun's `cases: {nom: [singular, plural], acc: […], gen: […], voc: […]}`, without articles. */
export const CASES = ['nom', 'gen', 'acc', 'voc'];
/** The definite articles, [singular, plural], by case and gender. */
const THE = {
  nom: { m: [['ο'], ['οι']], f: [['η'], ['οι']], n: [['το'], ['τα']] },
  acc: { m: [['τον'], ['τους']], f: [['την', 'τη'], ['τις']], n: [['το'], ['τα']] },
};

// ---------- word index ----------
function buildIndex(words, characters, places) {
  const single = new Map();   // form → Set(wordId)
  const multi = new Map();    // "με λένε" → Set(wordId)
  const articled = new Set(); // "το πλοίο", "η ελένη": an article with its noun or name
  const caps = new Map();     // the word without accents → the word, for words in capitals
  let maxLen = 1;
  const add = (map, form, id) => { if (!map.has(form)) map.set(form, new Set()); map.get(form).add(id); };
  const sign = toks => { for (const t of toks) if (!caps.has(plain(t))) caps.set(plain(t), t); };
  for (const w of words.values()) for (const form of w.forms) {
    const toks = tokenize(form);
    if (toks.length === 0) continue;
    sign(toks);
    if (toks.length === 1) add(single, toks[0], w.id);
    else { add(multi, toks.join(' '), w.id); maxLen = Math.max(maxLen, toks.length); }
  }
  // A noun with its article is one item, as in Swedish (το πλοίο = båten). So the first lessons can say *το πλοίο*
  // before the articles are taught, and a tap shows the whole meaning.
  const pair = (map, article, form, id) => {
    const key = [article, ...tokenize(form)].join(' ');
    if (map === multi) add(multi, key, id); else if (!map.has(key)) map.set(key, id);
    articled.add(key); maxLen = Math.max(maxLen, key.split(' ').length);
  };
  for (const w of words.values()) if (w.pos === 'noun') {
    const own = normalise(w.it).match(ARTICLE)?.[1];
    if (own && tokenize(w.it).length > 1) pair(multi, own, withoutArticle(w.it), w.id);
    for (const [c, byGender] of Object.entries(THE)) (byGender[w.gender] ?? []).forEach((arts, n) => {
      const form = w.cases?.[c]?.[n];
      if (form) for (const a of arts) pair(multi, a, form, w.id);
    });
  }
  const names = new Map();    // "αλέξανδρε" or "άγιος νικόλαος" → id
  for (const x of [...characters.values(), ...places.values()]) {
    for (const n of [x.name, ...(x.forms ?? [])].filter(Boolean)) {
      const toks = tokenize(n); sign(toks); names.set(toks.join(' '), x.id); maxLen = Math.max(maxLen, toks.length);
    }
    // names take an article too (η Ελένη): `gender:` in the world file; `name` is the subject form, `forms` the others
    const [nom, acc] = [THE.nom[x.gender]?.[0], THE.acc[x.gender]?.[0]];
    if (nom) { for (const a of nom) pair(names, a, x.name, x.id); for (const f of [x.name, ...(x.forms ?? [])]) for (const a of acc) pair(names, a, f, x.id); }
  }
  const multiToks = new Set([...multi.keys()].flatMap(k => k.split(' ')));
  return { single, multi, names, caps, multiToks, articled, maxLen };
}

/** "σ'ευχαριστώ" written as one word → σ' + ευχαριστώ, unless the whole is a word or part of a phrase. */
export function splitElided(tok, index) {
  if (index.single.has(tok) || index.multiToks.has(tok) || index.names.has(tok)) return null;
  const m = tok.match(/^(\p{L}+')(\p{L}.*)$/u);
  return m && (index.single.has(m[1]) || index.single.has(m[2]) || index.multiToks.has(m[1])) ? [m[1], m[2]] : null;
}

// Links one Greek line to items: {text, ids:[wordIds]} | {text, name} | {text, number} | {text, unknown}.
// Each item also has its words with their place in the line: toks: [{tok, start, end}].
// A phrase in the dictionary (με λένε) is one item, and so is a noun or name with its article (το πλοίο), which also has
// `article: true`. The longest match wins.
export function linkLine(text, index, extraNames = []) {
  const toks = tokensOf(text, index.caps).flatMap(t => {
    const parts = splitElided(t.tok, index);
    if (!parts) return [t];
    const cut = t.start + parts[0].length;
    return [{ tok: parts[0], start: t.start, end: cut }, { tok: parts[1], start: cut, end: t.end }];
  });
  const extra = new Set(extraNames.map(n => tokenize(n).join(' ')));
  const out = [];
  let i = 0;
  while (i < toks.length) {
    let done = false;
    for (let k = Math.min(index.maxLen, toks.length - i); k >= 2 && !done; k--) {
      const part = toks.slice(i, i + k), key = part.map(t => t.tok).join(' ');
      const at = { text: key, toks: part, ...(index.articled.has(key) && { article: true }) };
      if (index.multi.has(key)) { out.push({ ...at, ids: [...index.multi.get(key)] }); i += k; done = true; }
      else if (index.names.has(key) || extra.has(key)) { out.push({ ...at, name: index.names.get(key) ?? key }); i += k; done = true; }
    }
    if (done) continue;
    const t = toks[i].tok, at = { text: t, toks: [toks[i]] };
    // a word the lesson itself lists under `names:` counts as a name there, even if it is also in the dictionary
    if (extra.has(t)) out.push({ ...at, name: t });
    else if (index.single.has(t)) out.push({ ...at, ids: [...index.single.get(t)] });
    else if (index.names.has(t)) out.push({ ...at, name: index.names.get(t) });
    else if (/^\d+([.,]\d+)?$/.test(t)) out.push({ ...at, number: true });
    else out.push({ ...at, unknown: true });
    i++;
  }
  return out;
}

// Every Greek line of a lesson's story, with its chapter.
export function storyLines(lesson) {
  const out = [];
  for (const ch of lesson.chapters ?? []) for (const l of ch.lines ?? []) {
    if (l.it) out.push({ chapter: ch.id, id: l.id, it: l.it, narration: !l.who });
    else if (l.action?.it) out.push({ chapter: ch.id, id: l.id, it: l.action.it, narration: true });
  }
  return out;
}
