// Builds app/public/content.json for the Greek app from content/.
// It uses the learner compile code (scripts/lib/compile.mjs) and adds what the engine needs:
//   - per exercise: `links` (taught words found in the correct answer), `card` (which memory it trains), `checked`
//   - per lesson: `kind` (core / filler), `number` (place in the course), `newWords` (word ids), `emblem` and `picture`
//   - grammar: the points, and the dojo drills found in the story lines (scripts/lib/drills.mjs)
//   - uttal: the Uttalsdojo's sound lessons (content/uttal/), Swedish text, word links checked
//   - voyage: the ship's hundred islands (content/islands.yaml); map: where the stories take place (content/map/stories.json)
//   - per word: dictionary data, verb tables (generated for regular verbs, or from an optional `tables` field)
//     and a form index (form → tense + person) for the tap bar's grammar line and verb tree.
// Usage: node scripts/build-app-content.mjs [--root <dir>] [--out <file>]
// How it fails: a broken content file stops the build with the file named (exit 2) and the old
// content.json stays; the new file is written to a temporary name and swapped in at the end.
import { fileURLToPath } from 'node:url';
import { dirname, resolve, join } from 'node:path';
import { mkdirSync, readFileSync, writeFileSync, renameSync, existsSync } from 'node:fs';
import { loadContent, ContentError, tokenize, linkLine, conjugate, normalise } from './lib/content.mjs';
import { makeCompiler, sv } from './lib/compile.mjs';
import { buildGrammar, exercisePoints, grammarMarks } from './lib/drills.mjs';
import { wordPrompt } from './lib/prompts.mjs';
import { voyageOut, voyageProblems } from './lib/islands.mjs';
import { storyMap } from './lib/story-map.mjs';

/** greek/, the folder that holds content/ and app/. */
export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// Persons in table order, and how the tap bar names them (Swedish UI; English comes with i18n).
export const PERSONS = ['εγώ', 'εσύ', 'αυτός/αυτή/αυτό', 'εμείς', 'εσείς', 'αυτοί/αυτές/αυτά'];
export const PERSONS_SV = ['jag', 'du', 'han/hon/den/det', 'vi', 'ni (även artigt)', 'de'];
// Tense keys allowed in a word's `tables` field, with their Swedish names.
export const TENSES = {
  present: 'presens',
  subjunctive: 'konjunktiv (efter να)',
  future: 'futurum',
  aorist: 'aorist',
  imperfect: 'imperfekt',
  perfect: 'perfekt',
  imperative: 'imperativ',
};

// Which memory an exercise trains: typed translation sv → Greek trains production; choosing among Greek options and
// dictation train recognition; speaking is not graded and trains nothing.
const CARD = { translate: 'produce', choice: 'recognise', gap: 'recognise', dictation: 'recognise', speak: null, 'verb-grid': 'produce' };
const CHECKED = new Set(['translate', 'choice', 'gap', 'dictation', 'verb-grid']);

/**
 * A verb-grid exercise's data (`src` = the exercise as written in the lesson YAML; `words` = the app's word
 * table). The six forms come from the dictionary's table for the tense (present by default); the lesson's
 * `answers` are used only when the dictionary has no table. Returns null (and warns) when there are no forms.
 */
export function gridOf(src, words, warn) {
  const tense = src.tense ?? 'present';
  if (!TENSES[tense]) { warn(`(verb-grid) has an unknown tense "${tense}" (skipped)`); return null; }
  const v = words[src.verb];
  const forms = v?.tables?.[tense] ?? (Array.isArray(src.answers) && src.answers.length === 6 ? src.answers.map(String) : null);
  if (!v || !forms) { warn(`(verb-grid) has no six forms for "${src.verb}" in ${tense}: add tables.${tense} to the word (skipped)`); return null; }
  if (v.tables?.[tense] && Array.isArray(src.answers) && src.answers.some((a, i) => normalise(a) !== normalise(forms[i]))) {
    warn(`answers [${src.answers.join(', ')}] differ from the dictionary's ${tense} of ${v.it} [${forms.join(', ')}]; the dictionary wins`);
  }
  if (src.then) warn(`has a "then" sentence, which the app doesn't show yet`);
  const models = (src.models ?? []).map(id => words[id]).filter(m => m?.tables?.[tense]).map(m => ({ it: m.it, forms: m.tables[tense] }));
  return { verb: v.id, infinitive: v.it, tense, tenseName: TENSES[tense], forms, models };
}

/**
 * Tap-to-know everywhere: every Greek text marked *…* anywhere in the content, and every note example's Greek line,
 * glossed once with the story lookup. The app turns the glossed words into tap targets; a marked phrase that is in
 * the dictionary (*με λένε*) is one target. Only texts with at least one known word are kept. Read before the
 * glossary grows, so a gloss's own text is included too.
 */
export function markParts(data, gloss) {
  const texts = new Set();
  const walk = (x, inExamples) => {
    if (typeof x === 'string') { for (const m of x.matchAll(/\*([^*\n]+)\*/g)) texts.add(m[1]); return; }
    if (Array.isArray(x)) { for (const v of x) walk(v, inExamples); return; }
    if (!x || typeof x !== 'object') return;
    if (inExamples && typeof x.it === 'string') texts.add(x.it);              // a note example's Greek line
    for (const [k, v] of Object.entries(x)) if (k !== 'marks' && k !== 'forms') walk(v, k === 'examples');
  };
  walk(data, false);
  const out = {};
  for (const t of [...texts].sort()) {
    const parts = gloss(t);
    if (parts.some(p => p.g)) out[t] = parts;
  }
  return out;
}

// Lesson-end screen: the skill a task counts for, by its type unless the lesson file says `skill:` (gaps and verb
// grids test grammar, which the grammar memory measures).
const SKILLS = ['reading', 'listening', 'writing', 'speaking', 'grammar'];
const SKILL_OF = { choice: 'reading', dictation: 'listening', translate: 'writing', speak: 'speaking', gap: 'grammar', 'verb-grid': 'grammar' };

/** The app's content for the course in `root` (greek/ by default; the tests use a small course of their own). */
export function build(root = ROOT) {
  const warnings = [];
  const content = loadContent(root);
  const { lessonOut, glossLine } = makeCompiler(warnings);
  const glossary = { name: { ids: [], it: '', sv: 'ett namn' } };

  // ---------- words ----------
  const words = {};
  for (const w of content.words.values()) {
    const tables = {};
    const present = w.pos === 'verb' && w.conj ? conjugate(w.it, w.conj) : [];
    if (present.length) tables.present = present;
    for (const [tense, forms] of Object.entries(w.tables ?? {})) {
      if (!TENSES[tense]) { warnings.push(`${w.id}: tables has an unknown tense "${tense}" (allowed: ${Object.keys(TENSES).join(', ')})`); continue; }
      if (!Array.isArray(forms) || forms.length !== 6) { warnings.push(`${w.id}: tables.${tense} needs six forms (${PERSONS.join(', ')})`); continue; }
      tables[tense] = forms.map(String);
    }
    // form → [{tense, person}] so a tapped form can say "du-formen av μένω i presens"
    const formInfo = {};
    for (const [tense, forms] of Object.entries(tables)) forms.forEach((f, p) => {
      for (const t of tokenize(f)) (formInfo[t] ??= []).push({ tense, person: p });
    });
    const prompt = wordPrompt(w, sv(w), m => warnings.push(m));
    words[w.id] = {
      id: w.id, it: w.it, sv: sv(w), pos: w.pos ?? null, gender: w.gender ?? null,
      forms: w.forms,
      ...(prompt === sv(w) ? {} : { prompt }),
      ...(w.cases ? { cases: w.cases } : {}),
      notes: (w.notes ?? []).map(n => ({ id: n.id, title: sv(n.title), text: sv(n) })),
      tables: Object.keys(tables).length ? tables : null,
      formInfo: Object.keys(formInfo).length ? formInfo : null,
      taughtIn: null,
    };
  }

  // ---------- one fact, one place: grammar tables vs the dictionary ----------
  // A grammar table that shows a verb's forms repeats what the dictionary already knows, so the build warns when the
  // two disagree.
  const byLemma = new Map(Object.values(words).filter(w => w.tables).map(w => [normalise(w.it), w]));
  for (const g of content.grammar.values()) for (const b of g.blocks ?? []) {
    if (b.type !== 'table' || !b.verb || !Array.isArray(b.forms)) continue;
    const w = byLemma.get(normalise(b.verb));
    const lexForms = w?.tables?.[b.tense ?? 'present'];
    if (lexForms && b.forms.some((f, i) => normalise(f) !== normalise(lexForms[i] ?? ''))) {
      warnings.push(`${g.id}: table ${b.id} shows ${b.verb} as [${b.forms.join(', ')}], but the dictionary (${w.id}) has [${lexForms.join(', ')}]`);
    }
  }

  // ---------- lessons, in course order ----------
  const taught = new Set();               // words taught (new_words) in this lesson or an earlier one
  const marks = grammarMarks(content, words, TENSES);   // where today's grammar shows in the story
  const lineIndex = new Map();            // lineId → {line, lessonId} of the lessons built so far ("Tidigare…")
  const pictures = join(root, 'app', 'public', 'pictures');
  const lessons = content.lessons.map(L => {
    const out = lessonOut(L, content, glossary);
    for (const ch of out.chapters) for (const l of ch.lines) {
      if (marks[l.id]) l.gm = marks[l.id];
      lineIndex.set(l.id, { line: l, lessonId: L.id });
    }
    // `ending:` lines leave their chapter and show on the last screen, after the dessert
    const endIds = new Set(L.ending ?? []);
    out.ending = out.chapters.flatMap(ch => ch.lines.filter(l => endIds.has(l.id)));
    if (out.ending.length !== endIds.size) warnings.push(`${L.id}: ending names a line that is not in this lesson`);
    for (const ch of out.chapters) ch.lines = ch.lines.filter(l => !endIds.has(l.id));
    // "Tidigare…": narration and dialogue from earlier lessons, read aloud at the start (without their marks)
    out.previously = (L.previously ?? []).map(id => {
      const at = lineIndex.get(id);
      if (!at || at.lessonId === L.id) { warnings.push(`${L.id}: previously names "${id}", which is not a line of an earlier lesson`); return null; }
      const { gm, ...line } = at.line;
      return { ...line, lessonId: at.lessonId };
    }).filter(Boolean);
    for (const id of L.new_words ?? []) {
      if (!words[id]) { warnings.push(`${L.id}: new word "${id}" is not in the dictionary`); continue; }
      taught.add(id);
      words[id].taughtIn ??= L.id;
    }
    const names = L.names ?? [];
    const linksOf = text => [...new Set(linkLine(text ?? '', content.index, names).flatMap(t => t.ids ?? []))].filter(id => taught.has(id));
    // Verb grid: 2–3 random blanks typed, one FSRS answer per blank. The six forms come from the dictionary's table
    // for the tense; `answers` in the lesson only fills in when the dictionary has no table. A grid without forms is
    // dropped with a warning.
    out.exercises = out.exercises.filter(e => {
      if (e.type !== 'verb-grid') return true;
      const src = (L.exercises ?? []).find(x => x.id === e.id) ?? {};
      const grid = gridOf(src, words, msg => warnings.push(`${L.id}: ${e.id} ${msg}`));
      if (!grid) return false;
      e.grid = grid;
      e.correct = grid.forms.join(', ');
      return true;
    });
    for (const e of out.exercises) {
      if (e.type === 'verb-grid') {
        e.links = taught.has(e.grid.verb) ? [e.grid.verb] : [];
        e.card = 'produce'; e.checked = true;
        e.et = (L.exercises ?? []).find(x => x.id === e.id)?.et ?? null;
        if (!e.links.length) warnings.push(`${L.id}: ${e.id} practises ${e.grid.infinitive}, which no lesson up to here teaches (it still counts for the pass mark, but updates no word)`);
        continue;
      }
      const right = e.options.find(o => o.correct)?.it ?? null;
      // For a gap, only the chosen word is tested; for the rest, the whole correct answer.
      const answer = e.type === 'gap' ? right : e.type === 'choice' ? right : e.it;
      e.correct = e.type === 'gap' && e.it && right ? e.it.replace('___', right) : (e.type === 'choice' ? right : e.it);
      e.links = linksOf(answer);
      e.card = CARD[e.type] ?? null;
      e.checked = CHECKED.has(e.type);
      e.et = (L.exercises ?? []).find(x => x.id === e.id)?.et ?? null;
      if (e.checked && e.links.length === 0) warnings.push(`${L.id}: ${e.id} links to no taught word (it still counts for the pass mark, but updates no word)`);
    }
    // A task's weight in the score (1 by default; 2 or 3 for tasks that matter more) and its skill.
    for (const e of out.exercises) {
      const src = (L.exercises ?? []).find(x => x.id === e.id) ?? {};
      e.weight = src.weight ?? 1;
      if (![1, 2, 3].includes(e.weight)) { warnings.push(`${L.id}: ${e.id} weight "${src.weight}" must be 1, 2 or 3; 1 is used`); e.weight = 1; }
      e.skill = SKILL_OF[e.type] ?? null;
      if (src.skill !== undefined) {
        if (SKILLS.includes(src.skill)) e.skill = src.skill;
        else warnings.push(`${L.id}: ${e.id} skill "${src.skill}" is not one of ${SKILLS.join(', ')}; ${e.skill} is used`);
      }
    }
    const number = Number(String(L.id).slice(1));
    // Hidden words: the lesson's known words and side words. They get no card in the lesson; the learner can add them
    // one at a time with "Lägg till fler ord" in the dojo.
    const hidden = [...new Set([...(L.known_words ?? []), ...(L.side_words ?? [])])];
    for (const id of hidden) if (!words[id]) warnings.push(`${L.id}: known/side word "${id}" is not in the dictionary`);
    if (L.picture && !existsSync(join(pictures, `${L.picture}.svg`))) warnings.push(`${L.id}: there is no picture app/public/pictures/${L.picture}.svg`);
    return {
      ...out, kind: L.kind ?? (String(L.id).startsWith('E') ? 'filler' : 'core'), number,
      newWords: (L.new_words ?? []).filter(id => words[id]),
      hiddenWords: hidden.filter(id => words[id]),
      picture: L.picture ?? null,
      emblem: content.arcs.get(L.arc)?.emblem ?? null,
    };
  });

  // ---------- grammar: the dojo's drills, and which points each exercise tests ----------
  const grammar = buildGrammar(content, words, TENSES, msg => warnings.push(msg));
  for (const [id, byTense] of Object.entries(grammar.examples)) words[id].examples = byTense;
  for (const out of lessons) {
    const src = new Map((content.lessons.find(L => L.id === out.id).exercises ?? []).map(e => [e.id, e]));
    for (const e of out.exercises) e.grammar = exercisePoints(e, src.get(e.id), content, grammar.noteGrammar);
  }

  // ---------- the Uttalsdojo: Swedish text, word links checked ----------
  const uttal = (content.uttal ?? []).map(U => {
    for (const k of ['sound', 'title', 'theory', 'mouth', 'spelling']) if (!sv(U[k])) warnings.push(`${U.id}: ${k} is empty`);
    if (!(U.words ?? []).length) warnings.push(`${U.id}: no words to test`);
    return {
      id: U.id, sound: String(U.sound ?? ''), title: sv(U.title), theory: sv(U.theory), mouth: sv(U.mouth), spelling: sv(U.spelling),
      others: (U.others ?? []).map(o => ({ lang: sv(o.lang), text: sv(o) })),
      words: (U.words ?? []).map(w => {
        if (w.word && !words[w.word]) warnings.push(`${U.id}: word "${w.word}" is not in the word lists (link dropped)`);
        return { it: w.it, sv: sv(w.sv), ...(w.word && words[w.word] ? { word: w.word } : {}) };
      }),
    };
  });

  // ---------- the ship's islands: anything wrong stops the build, because a hole in the route would stop the ship ----------
  const wrong = content.voyage ? voyageProblems(content.voyage) : [];
  if (wrong.length) throw new ContentError(content.voyage.file, wrong.join('; '));
  const voyage = content.voyage ? voyageOut(content.voyage) : null;

  // ---------- the map: where each lesson takes place ----------
  // a lesson without a place only warns: the map leaves it out until it has one
  let map = null;
  const mapFile = join(root, 'content', 'map', 'stories.json');
  if (existsSync(mapFile)) {
    let raw;
    try { raw = JSON.parse(readFileSync(mapFile, 'utf8')); } catch (e) { throw new ContentError('content/map/stories.json', e.message); }
    const greece = JSON.parse(readFileSync(join(ROOT, 'app', 'src', 'ui', 'map', 'greece.json'), 'utf8'));
    const { errors, missing, ...found } = storyMap(raw, new Map(lessons.map(L => [L.id, L.chapters.length])), greece);
    for (const e of errors) warnings.push(`map/stories.json: ${e} (left out)`);
    for (const id of new Set(missing.map(c => c.split('.')[0]))) warnings.push(`map/stories.json: ${id} has no place for chapter ${missing.filter(c => c.startsWith(id + '.')).map(c => c.split('.')[1]).join(', ')}, so it doesn't show on the map`);
    map = found;
  }

  // every Greek form the app knows, incl. the verb tables (so έχει for έχεις is never taken for a typo)
  const forms = [...new Set(Object.values(words).flatMap(w => [...w.forms, ...Object.values(w.tables ?? {}).flat()].flatMap(f => tokenize(f))))].sort();
  const b = new Date(), p2 = x => String(x).padStart(2, '0');
  const data = {
    schema: 1,
    version: `${b.getFullYear()}-${p2(b.getMonth() + 1)}-${p2(b.getDate())} ${p2(b.getHours())}:${p2(b.getMinutes())}`,
    persons: PERSONS, personsSv: PERSONS_SV, tenses: TENSES,
    lessons, words, glossary, forms,
    grammar: grammar.points, drills: grammar.drills, noteGrammar: grammar.noteGrammar,
    uttal, voyage, map,
  };
  data.marks = markParts(data, t => glossLine(t, content, glossary));
  return { data, warnings: [...new Set(warnings)], lacking: grammar.lacking };
}

// ---------- main ----------
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opt = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
  const root = resolve(opt('--root') ?? ROOT);
  const outFile = resolve(opt('--out') ?? join(root, 'app', 'public', 'content.json'));
  let result;
  try { result = build(root); }
  catch (e) {
    if (e instanceof ContentError) { console.error(`✗ Could not read content: ${e.message}`); process.exit(2); }
    throw e;
  }
  mkdirSync(dirname(outFile), { recursive: true });
  const tmp = outFile + '.tmp';
  writeFileSync(tmp, JSON.stringify(result.data));
  renameSync(tmp, outFile);
  for (const w of result.warnings) console.warn(`  ! ${w}`);
  const { lessons, words } = result.data;
  const nEx = lessons.reduce((s, l) => s + l.exercises.length, 0);
  const nLinked = lessons.reduce((s, l) => s + l.exercises.filter(e => e.links.length).length, 0);
  console.log(`✓ App content built: ${lessons.length} lessons, ${nEx} exercises (${nLinked} linked to words), ${Object.keys(words).length} words, version ${result.data.version}.`);
  const perPoint = Object.values(result.data.grammar).filter(g => g.drill).map(g => `${g.id} ${result.data.drills.filter(d => d.point === g.id).length}`);
  console.log(`  Uttalsdojo: ${result.data.uttal.length} sound lessons.`);
  if (result.data.voyage) console.log(`  The ship: ${result.data.voyage.islands.length} islands, ${Math.round(result.data.voyage.islands.reduce((s, x) => s + x.nm, 0))} nautical miles.`);
  console.log(`  Grammar dojo: ${result.data.drills.length} sentences${perPoint.length ? ` (${perPoint.join(', ')})` : ''}.`);
  if (result.lacking.length) console.log(`  Drilled verbs without example sentences (content/words/verb-examples.yaml): ${result.lacking.join(', ')}.`);
  console.log(`  Output: ${outFile}`);
}

export { normalise };
