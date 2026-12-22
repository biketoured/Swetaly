// Loads every content file, builds the word index and links story text to word IDs.
// Used by the checker (check-content.mjs) and the page builder (build-pages.mjs).
// Pure Node + js-yaml. Throws ContentError with the file name when a file is broken.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import yaml from 'js-yaml';

export class ContentError extends Error {
  constructor(file, message) { super(`${file}: ${message}`); this.file = file; }
}

function yamlFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter(f => /\.ya?ml$/i.test(f)).sort().map(f => join(dir, f));
}

function readYaml(root, file) {
  const text = readFileSync(file, 'utf8');
  try { return yaml.load(text, { filename: file }) ?? {}; }
  catch (e) { throw new ContentError(relative(root, file), `YAML error: ${e.message.split('\n')[0]}`); }
}

// ---------- verb forms ----------
// Regular present-tense forms; irregular verbs list their forms explicitly in `forms`.
export function conjugate(infinitive, conj) {
  const inf = infinitive.toLowerCase();
  const stem = inf.slice(0, -3);
  if (conj === 'are') {
    // -iare: mangiare → mangi, mangiamo (no double i). -care/-gare: cercare → cerchi, cerchiamo.
    const soft = stem.endsWith('i') ? stem.slice(0, -1) : /[cg]$/.test(stem) ? stem + 'h' : stem;
    return [stem + 'o', soft + 'i', stem + 'a', soft + 'iamo', stem + 'ate', stem + 'ano'];
  }
  if (conj === 'ere') return [stem + 'o', stem + 'i', stem + 'e', stem + 'iamo', stem + 'ete', stem + 'ono'];
  if (conj === 'ire') return [stem + 'o', stem + 'i', stem + 'e', stem + 'iamo', stem + 'ite', stem + 'ono'];
  if (conj === 'isc') return [stem + 'isco', stem + 'isci', stem + 'isce', stem + 'iamo', stem + 'ite', stem + 'iscono'];
  return [];
}

// ---------- tokenising ----------
export function normalise(text) {
  return String(text).normalize('NFC').replace(/[’‘`´]/g, "'").toLowerCase();
}

// Splits an Italian line into word tokens. Apostrophes inside words stay (c'è, dov'è, l'acqua);
// a trailing apostrophe stays (po'); quotes and punctuation go.
export function tokenize(text) {
  return normalise(text)
    .split(/[\s.,;:!?¿¡"«»()\[\]{}*_\/…–—-]+/u)
    .map(t => t.replace(/^'+/, ''))
    .filter(t => t && /\p{L}|\d/u.test(t));
}

// ---------- loading ----------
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

  // words
  const words = new Map();
  const notes = new Map();
  const verbExamples = [];             // content/words/verb-examples.yaml: {file, examples}
  const adjExamples = [];              // content/words/adjective-examples.yaml: {file, examples}
  for (const f of yamlFiles(join(c, 'content', 'words'))) {
    const rel = relative(root, f); files.push(rel);
    const doc = readYaml(root, f);
    if (doc.verb_examples) verbExamples.push({ file: rel, examples: doc.verb_examples });
    if (doc.adjective_examples) adjExamples.push({ file: rel, examples: doc.adjective_examples });
    for (const w of doc.words ?? []) {
      if (!w.id || !w.it) { problems.push({ file: rel, msg: `word without id or it: ${JSON.stringify(w).slice(0, 80)}` }); continue; }
      claim(w.id, rel);
      const forms = new Set((w.forms ?? []).map(normalise));
      if (w.conj) { forms.add(normalise(w.it)); conjugate(w.it, w.conj).forEach(x => forms.add(x)); }
      if (forms.size === 0) forms.add(normalise(w.it).replace(/^(il|lo|la|l'|i|gli|le)\s+/, '').replace(/^l'/, ''));
      words.set(w.id, { ...w, file: rel, forms: [...forms] });
      for (const n of w.notes ?? []) { claim(n.id, rel); notes.set(n.id, { ...n, word: w.id, file: rel }); }
    }
  }

  // grammar: points (id + blocks), specials, pronunciation
  const grammar = new Map(), specials = new Map(), pronunciation = new Map();
  for (const f of yamlFiles(join(c, 'content', 'grammar'))) {
    const rel = relative(root, f); files.push(rel);
    const doc = readYaml(root, f);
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

  // the Uttalsdojo (Edvard, 2026-12-17): one sound lesson per file, in id order (U01, U02 …)
  const uttal = [];
  for (const f of yamlFiles(join(c, 'content', 'uttal'))) {
    const rel = relative(root, f); files.push(rel);
    const doc = readYaml(root, f);
    if (!doc.id) { problems.push({ file: rel, msg: 'sound lesson without id' }); continue; }
    claim(doc.id, rel);
    uttal.push({ ...doc, file: rel });
  }
  uttal.sort((a, b) => String(a.id).localeCompare(String(b.id)));

  // the pizza collection (Edvard 2026-12-22): one file, its own id space (pizza ids never meet word or lesson ids)
  let pizzas = [];
  const pzFile = join(c, 'content', 'pizzas.yaml');
  if (existsSync(pzFile)) { const rel = relative(root, pzFile); files.push(rel); pizzas = (readYaml(root, pzFile).pizzas ?? []).map(p => ({ ...p, file: rel })); }

  // curriculum (optional)
  let curriculum = null;
  const curFile = join(c, 'content', 'curriculum.yaml');
  if (existsSync(curFile)) { files.push(relative(root, curFile)); curriculum = readYaml(root, curFile); }

  // lessons, in course order by number (L001, L002, L003, E004, L005 …; E = filler/extra, 2026-12-08)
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
  return { root, files, ids, problems, words, verbExamples, adjExamples, notes, grammar, specials, pronunciation, desserts, characters, places, arcs, curriculum, lessons, uttal, pizzas, index };
}

// ---------- word index ----------
function buildIndex(words, characters, places) {
  const single = new Map();   // form → Set(wordId)
  const multi = new Map();    // "per favore" → Set(wordId)
  let maxLen = 1;
  const add = (map, form, id) => { if (!map.has(form)) map.set(form, new Set()); map.get(form).add(id); };
  for (const w of words.values()) for (const form of w.forms) {
    const toks = tokenize(form);
    if (toks.length === 0) continue;
    if (toks.length === 1) add(single, toks[0], w.id);
    else { add(multi, toks.join(' '), w.id); maxLen = Math.max(maxLen, toks.length); }
  }
  const names = new Map();    // "roger" or "pizzeria sorpresa" → id
  for (const x of [...characters.values(), ...places.values()]) {
    for (const n of [x.name, ...(x.forms ?? [])].filter(Boolean)) {
      const toks = tokenize(n); names.set(toks.join(' '), x.id); maxLen = Math.max(maxLen, toks.length);
    }
  }
  return { single, multi, names, maxLen };
}

// Links one Italian line to items: {text, ids:[wordIds]} | {text, name} | {text, number} | {text, unknown}.
// A multiword entry (per favore) is one item. Longest match wins.
export function linkLine(text, index, extraNames = []) {
  // Split elided words up front (cos'è → cos' + è), so a multiword entry can match across the split
  // ("che cos'è" → "che cos'" + "è"). A token that is itself a word or part of a multiword entry
  // (c'è in "c'è un coniglio") stays whole. (L006 review, 2026-12-06)
  const multiToks = index.multiToks ?? (index.multiToks = new Set([...index.multi.keys()].flatMap(k => k.split(' '))));
  const toks = tokenize(text).flatMap(t => {
    if (index.single.has(t) || multiToks.has(t) || index.names.has(t)) return [t];
    const m = t.match(/^(\p{L}+')(\p{L}.*)$/u);
    return m && (index.single.has(m[1]) || index.single.has(m[2]) || multiToks.has(m[1])) ? [m[1], m[2]] : [t];
  });
  const extra = new Set(extraNames.map(n => tokenize(n).join(' ')));
  const out = [];
  let i = 0;
  while (i < toks.length) {
    let done = false;
    for (let k = Math.min(index.maxLen, toks.length - i); k >= 2 && !done; k--) {
      const key = toks.slice(i, i + k).join(' ');
      if (index.multi.has(key)) { out.push({ text: key, ids: [...index.multi.get(key)] }); i += k; done = true; }
      else if (index.names.has(key) || extra.has(key)) { out.push({ text: key, name: index.names.get(key) ?? key }); i += k; done = true; }
    }
    if (done) continue;
    const t = toks[i];
    // a word the lesson itself lists under names counts as a name there, even if it is also in the dictionary
    // (L005 lists "nove" before the numbers were taught in L011; a character Rosa vs the word rosa). 2026-12-08
    if (extra.has(t)) out.push({ text: t, name: t });
    else if (index.single.has(t)) out.push({ text: t, ids: [...index.single.get(t)] });
    else if (index.names.has(t)) out.push({ text: t, name: index.names.get(t) });
    else if (/^\d+([.,]\d+)?$/.test(t)) out.push({ text: t, number: true });
    else {
      // elision: dov'è → dov' + è ; l'acqua → l' + acqua
      const m = t.match(/^(\p{L}+')(\p{L}.*)$/u);
      if (m && (index.single.has(m[1]) || index.single.has(m[2]))) {
        toks.splice(i, 1, m[1], m[2]);
        continue;
      }
      out.push({ text: t, unknown: true });
    }
    i++;
  }
  return out;
}

// Every Italian line of a lesson's story, with its chapter.
export function storyLines(lesson) {
  const out = [];
  for (const ch of lesson.chapters ?? []) for (const l of ch.lines ?? []) {
    if (l.it) out.push({ chapter: ch.id, id: l.id, it: l.it, narration: !l.who });
    else if (l.action?.it) out.push({ chapter: ch.id, id: l.id, it: l.action.it, narration: true });
  }
  return out;
}
