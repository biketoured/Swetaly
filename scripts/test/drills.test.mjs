// Tests for scripts/lib/drills.mjs: the grammar dojo's sentences, and how bad content is stopped.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, TENSES } from '../build-app-content.mjs';
import { loadContent, normalise } from '../lib/content.mjs';
import { resolveCovers, verbExamples, adjectiveExamples, adjForms, growthOf, VERB_GROWTH } from '../lib/drills.mjs';
import yaml from 'js-yaml';
import { readFileSync } from 'node:fs';
import { addAdjSkeletons, adjSkeletonsSafe } from '../lib/skeletons.mjs';

const { data } = build();
const content = loadContent(resolve(dirname(fileURLToPath(import.meta.url)), '..', '..'));

test('every drill is whole: one blank, its answer, a Swedish sentence, a known point and lesson', () => {
  assert.ok(data.drills.length > 100, `${data.drills.length} drills`);
  const ids = new Set();
  for (const d of data.drills) {
    assert.ok(!ids.has(d.id), `${d.id} twice`); ids.add(d.id);
    assert.equal(d.it.split('___').length, 2, `${d.id}: one blank`);
    assert.ok(d.answer && d.sv && d.full, `${d.id}: answer, sv, full`);
    assert.ok(data.grammar[d.point], `${d.id}: point`);
    assert.ok(data.lessons.some(l => l.id === d.lesson), `${d.id}: lesson`);
    const filled = normalise(d.it.replace(/___ ?/, m => (d.answer.endsWith("'") ? d.answer : d.answer + m.slice(3))));
    assert.equal(filled, normalise(d.full), `${d.id}: the answer fills the blank`);
  }
});

test('a verb drill asks for a form the point covers, and never shows its own answer', () => {
  for (const d of data.drills.filter(x => x.kind === 'verb')) {
    assert.equal(normalise(data.words[d.word].tables[d.tense][d.person]), normalise(d.answer), d.id);
    const rest = normalise(d.it).split(/[^\p{L}']+/u);
    assert.ok(!rest.includes(normalise(d.answer)), `${d.id}: "${d.it}" shows "${d.answer}"`);
  }
  for (const d of data.drills.filter(x => x.kind !== 'verb')) assert.ok(d.options.includes(d.answer), d.id);
});

test('prepositions: story sentences with buttons; set phrases and double answers are left out', () => {
  const ds = data.drills.filter(d => d.kind === 'preposition');
  const n = a => new Set(ds.filter(d => d.answer === a).map(d => d.it)).size;
  assert.ok(n('a') >= 6 && n('di') >= 6 && n('in') >= 1 && n('per') >= 1, ['a', 'di', 'in', 'per'].map(a => a + ' ' + n(a)).join(', '));
  assert.ok(ds.some(d => d.it === 'Vado ___ Italia!' && d.answer === 'in'));
  for (const bad of ['favore', 'tutto', 'studiare', 'visitare', '___ me']) assert.ok(!ds.some(d => d.it.includes(bad) && !(bad === 'favore' && d.answer === 'di')), bad);
});

test('known traps are left out: commands, sei = six, set phrases', () => {
  const has = (line, it) => data.drills.some(d => d.id.startsWith(line) && d.it.includes(it));
  assert.ok(!has('L014-c1-14', 'Luca, ___'));
  assert.ok(!has('L011-c2-09', '___'));
  assert.ok(!data.drills.some(d => /^Come ___\?/.test(d.it)), 'come stai is a set phrase');
});

test('bad covers stop the build with the file named', () => {
  const run = covers => () => resolveCovers({ id: 'g-x', file: 'g-x.yaml', covers }, content, data.words, TENSES);
  assert.throws(run({ verbs: ['w-nope'] }), /g-x\.yaml.*w-nope/);
  assert.throws(run({ verbs: ['w-essere'], persons: ['jag'] }), /unknown person "jag"/);
  assert.throws(run({ verbs: ['w-essere'], tense: 'futur' }), /unknown tense/);
  assert.throws(run({ articles: ['il'], skip: ['L999-c1-01'] }), /does not exist/);
  assert.throws(run({ prepositions: ['sul'] }), /not a preposition/);
  assert.throws(run({ prepositions: ['di'], articles: ['il'] }), /use one/);
  assert.equal(resolveCovers({ id: 'g-x' }, content, data.words, TENSES), null);
});

test('example sentences: one sentence becomes six; mistakes stop the build; risky words warn', () => {
  const run = (rows, id = 'w-parlare', tense = 'presente') => {
    const warnings = [];
    const out = verbExamples([{ file: 'verb-examples.yaml', examples: { [id]: { [tense]: rows } } }], content, data.words, TENSES, w => warnings.push(w));
    return { out, warnings };
  };
  const { out, warnings } = run([{ it: '[verb] sempre a Roma.', sv: 'I Rom pratar [jag] alltid.' }, { it: '', sv: '' }]);
  const [x] = out['w-parlare'].presente;
  assert.equal(out['w-parlare'].presente.length, 1, 'an empty row is skipped');
  assert.equal(x.it[0], 'Parlo sempre a Roma.');
  assert.equal(x.it[5], 'Parlano sempre a Roma.');
  assert.equal(x.sv[3], 'I Rom pratar vi alltid.');
  assert.equal(x.gap, '___ sempre a Roma.');
  assert.deepEqual(warnings, []);
  assert.throws(() => run([{ it: 'Parlo sempre.', sv: '[jag] pratar.' }]), /verb-examples\.yaml.*\[verb\]/);
  assert.throws(() => run([{ it: '[verb] sempre.', sv: 'Jag pratar.' }]), /\[jag\]/);
  assert.throws(() => run([{ it: '[verb].', sv: '[jag].' }], 'w-nope'), /not in the dictionary/);
  assert.throws(() => run([{ it: '[verb].', sv: '[jag].' }], 'w-parlare', 'futuro'), /no futuro table/);
  assert.match(run([{ it: '[verb] con mio fratello.', sv: '[jag] pratar.' }]).warnings[0], /"mio" may change/);
  assert.match(run([{ it: '[verb] italiano.', sv: '[jag] pratar.' }]).warnings[0], /adjective "italiano"/);
});

// ---------- empty example blocks (lib/skeletons.mjs) ----------
import { addSkeletons, skeletonsSafe } from '../lib/skeletons.mjs';

test('skeletons: a new verb and a new tense get six empty rows; an existing list is never topped up; comments and sentences stay', () => {
  const old = [
    '# header comment',
    'verb_examples:',
    '  w-avere:                 # a comment',
    '    presente:',
    '      - it: "[verb] un cane."',
    '        sv: "[jag] har en hund."',
    '  w-volere:',
    '    condizionale:',
    '      - it: "[verb] ballare."',
    '        sv: "[jag] skulle vilja dansa."',
    '',
  ].join('\n');
  const wanted = [{ wordId: 'w-avere', tense: 'presente' }, { wordId: 'w-volere', tense: 'presente' }, { wordId: 'w-fare', tense: 'presente' }];
  const { text, added } = addSkeletons(old, wanted);
  assert.deepEqual(added, ['w-volere presente (6)', 'w-fare presente (6)']);
  assert.ok(text.startsWith('# header comment\nverb_examples:\n  w-avere:                 # a comment\n    presente:\n      - it: "[verb] un cane."'));
  assert.ok(skeletonsSafe(old, text, wanted));
  const doc = yaml.load(text).verb_examples;
  assert.deepEqual(doc['w-avere'].presente, [{ it: '[verb] un cane.', sv: '[jag] har en hund.' }]);
  assert.deepEqual(doc['w-volere'].condizionale, [{ it: '[verb] ballare.', sv: '[jag] skulle vilja dansa.' }]);
  assert.equal(doc['w-volere'].presente.length, 6);
  assert.equal(doc['w-fare'].presente.length, 6);
  assert.deepEqual(addSkeletons(text, wanted).added, []);
});

test('skeletons: a change to an existing sentence is caught, so nothing is written', () => {
  const old = 'verb_examples:\n  w-avere:\n    presente:\n      - it: "[verb] un cane."\n        sv: "[jag] har en hund."\n';
  const wanted = [{ wordId: 'w-avere', tense: 'presente' }];
  const { text } = addSkeletons(old, wanted);
  assert.ok(skeletonsSafe(old, text, wanted));
  assert.equal(skeletonsSafe(old, text.replace('un cane', 'due cani'), wanted), false);
  assert.equal(skeletonsSafe(old, text.replace('presente:', 'presente: [oops'), wanted), false);
});

test('every verb + tense the dojo drills for a taught verb is listed for an example block', () => {
  const { wanted } = build();
  assert.ok(wanted.some(w => w.wordId === 'w-avere' && w.tense === 'presente'));
  for (const w of wanted) assert.ok(data.words[w.wordId]?.tables?.[w.tense], `${w.wordId} ${w.tense} has a table`);
});

test('growth groups (2026-12-13): essere and avere points are slow, a point takes its slowest verb, regular verbs grow normally', () => {
  assert.equal(data.grammar['g-essere-sg'].growth, 'slow');
  assert.equal(data.grammar['g-avere-sg'].growth, 'slow');
  assert.equal(data.grammar['g-are-sg'].growth, undefined);
  const words = { a: { it: 'stare' }, b: { it: 'fare' }, c: { it: 'parlare' }, d: { it: 'sapere' } };
  assert.equal(growthOf(['a', 'b'], words), 'slow');
  assert.equal(growthOf(['a', 'c'], words), 'medium');
  assert.equal(growthOf(['d'], words), 'medium');
  assert.equal(growthOf(['c'], words), undefined);
  assert.equal(Object.keys(VERB_GROWTH).length, 12);
});

test('adjectives (2026-12-20): story lines only where a noun shows the gender; set phrases and clashes left out', () => {
  const ds = data.drills.filter(d => d.kind === 'adjective');
  const has = it => ds.some(d => d.it === it);
  assert.ok(has('Buongiorno! Frutta ___!'), 'frutta (f) → fresca');
  assert.ok(has('Un ___ giorno!'), 'giorno (m) → altro');
  assert.ok(!ds.some(d => d.full.startsWith('Ma è piccolo')), 'latta (f) clashes with piccolo (m)');
  assert.ok(!ds.some(d => /mi è molto/i.test(d.full)), 'mi è caro is a set phrase');
  assert.ok(!ds.some(d => d.full.startsWith('Ecco: piccolo')), 'no noun in the line: only a guess');
  for (const d of ds) assert.deepEqual(d.options.length, 2, d.id);
  assert.equal(data.grammar['g-adj-agreement-sg'].drill, 'adjective');
});

test('adjectives: forms, covers and example sets; mistakes stop the build', () => {
  const w = (it, forms) => ({ id: 'w-x', it, pos: 'adj', forms });
  assert.deepEqual(adjForms(w('fresco', ['fresco', 'fresca', 'freschi', 'fresche'])).pl.map(f => f.form), ['freschi', 'fresche']);
  assert.deepEqual(adjForms(w('grande', ['grande'])).sg.map(f => f.form), ['grande']);
  assert.equal(adjForms(w('blu', ['blu'])), null);
  const run = covers => () => resolveCovers({ id: 'g-x', file: 'g-x.yaml', covers }, content, data.words, TENSES);
  assert.throws(run({ adjectives: ['w-panino'] }), /not an adjective/);
  assert.throws(run({ adjectives: ['w-piccolo'], numbers: ['dual'] }), /unknown number/);
  assert.throws(run({ adjectives: ['w-perfetto'], numbers: ['sg', 'pl'] }), /plural forms/);
  assert.throws(run({ adjectives: ['w-piccolo'], articles: ['il'] }), /use one/);
  const words = { 'w-piccolo': w('piccolo', ['piccolo', 'piccola', 'piccoli', 'piccole']) };
  const doc = rows => [{ file: 'adjective-examples.yaml', examples: { 'w-piccolo': rows } }];
  const out = adjectiveExamples(doc([{ it: 'La casa è [piccola].', sv: 'Huset är litet.' }, { it: '', sv: '' }]), words);
  assert.deepEqual(out['w-piccolo'], [{ it: 'La casa è piccola.', sv: 'Huset är litet.', gap: 'La casa è ___.', answer: 'piccola', number: 'sg' }]);
  assert.throws(() => adjectiveExamples(doc([{ it: 'La casa è piccola.', sv: 'x' }]), words), /adjective-examples\.yaml.*\[ \] exactly once/);
  assert.throws(() => adjectiveExamples(doc([{ it: 'La casa è [grande].', sv: 'x' }]), words), /not a form of piccolo/);
  assert.throws(() => adjectiveExamples(doc([{ it: 'La casa è [piccola].', sv: '' }]), words), /Swedish is missing/);
});

test('the adjective example file loads (empty rows are skipped)', () => {
  const doc = yaml.load(readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', 'content', 'words', 'adjective-examples.yaml'), 'utf8'));
  assert.ok(doc.adjective_examples && typeof doc.adjective_examples === 'object');
  assert.doesNotThrow(() => adjectiveExamples([{ file: 'adjective-examples.yaml', examples: doc.adjective_examples }], data.words));
});

test('adjective skeletons: a new adjective gets four empty rows; an existing block is never touched', () => {
  const old = '# notes\nadjective_examples:\n  w-piccolo:\n    - it: "il cane è [piccolo]"\n      sv: "hunden är liten"\n';
  const { text, added } = addAdjSkeletons(old, ['w-piccolo', 'w-dolce']);
  assert.deepEqual(added, ['w-dolce (4)']);
  const doc = yaml.load(text).adjective_examples;
  assert.deepEqual(doc['w-piccolo'], [{ it: 'il cane è [piccolo]', sv: 'hunden är liten' }]);
  assert.deepEqual(doc['w-dolce'], Array(4).fill({ it: '', sv: '' }));
  assert.ok(text.startsWith('# notes\n'), 'comments stay');
  assert.ok(adjSkeletonsSafe(old, text, ['w-piccolo', 'w-dolce']));
  assert.ok(!adjSkeletonsSafe(old, text.replace('hunden', 'katten'), ['w-dolce']), 'a changed sentence is caught');
  assert.deepEqual(addAdjSkeletons('', ['w-x']).added, ['w-x (4)']);
  assert.ok(data.drills && build().wantedAdj.includes('w-fresco'), 'L021 teaches fresco');
  assert.ok(!build().wantedAdj.includes('w-quanto'), 'adjectives before the first adjective point are left out');
});

test("adjectives taught from the point's lesson on are covered automatically; taught: false turns it off", () => {
  const point = { id: 'g-adj-agreement-sg', file: 'g.yaml' };
  const auto = resolveCovers({ ...point, covers: { adjectives: ['w-piccolo'] } }, content, data.words, TENSES);
  assert.ok(auto.adjectives.has('w-fresco') && auto.adjectives.get('w-fresco').auto, 'fresco: new in L021');
  assert.ok(!auto.adjectives.has('w-quanto'), 'quanto: L020, before the point');
  const off = resolveCovers({ ...point, covers: { adjectives: ['w-piccolo'], taught: false } }, content, data.words, TENSES);
  assert.deepEqual([...off.adjectives.keys()], ['w-piccolo']);
});
