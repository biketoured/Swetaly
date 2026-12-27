// Tests for scripts/lib/drills.mjs: the grammar dojo's sentences, and how bad content is stopped.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build, TENSES } from '../build-app-content.mjs';
import { normalise } from '../lib/content.mjs';
import { caseOptions, exampleDrills, growthOf, resolveCovers, verbExamples } from '../lib/drills.mjs';
import { mini, MINI } from './mini.mjs';

const { data, warnings, lacking } = build(MINI);
const content = mini();
const drills = kind => data.drills.filter(d => d.kind === kind);

test('every drill is whole: one blank, its answer, a Swedish sentence, a known point and lesson', () => {
  assert.ok(data.drills.length > 50, `${data.drills.length} drills`);
  const ids = new Set();
  for (const d of data.drills) {
    assert.ok(!ids.has(d.id), `${d.id} twice`); ids.add(d.id);
    assert.equal(d.it.split('___').length, 2, `${d.id}: one blank`);
    assert.ok(d.answer && d.sv && d.full, `${d.id}: answer, sv, full`);
    assert.ok(data.grammar[d.point], `${d.id}: point`);
    assert.ok(data.lessons.some(l => l.id === d.lesson), `${d.id}: lesson`);
    assert.equal(normalise(d.it.replace('___', d.answer)), normalise(d.full), `${d.id}: the answer fills the blank`);
    if (d.kind !== 'verb') assert.ok(d.options.includes(d.answer) && new Set(d.options).size === d.options.length, `${d.id}: buttons`);
  }
});

test('a verb drill never shows its own answer, and names no person when the form fits two', () => {
  for (const d of drills('verb')) {
    assert.ok(!normalise(d.it).split(/[^\p{L}']+/u).includes(normalise(d.answer)), `${d.id}: "${d.it}" shows "${d.answer}"`);
    if (d.person !== undefined) assert.equal(normalise(data.words[d.word].tables[d.tense][d.person]), normalise(d.answer), d.id);
  }
  const find = it => drills('verb').find(d => d.it === it);
  assert.equal(find('Πού ___;').person, 0);
  assert.equal(find('Το πλοίο ___ εδώ.').person, undefined, 'είναι is both is and are');
  assert.ok(!drills('verb').some(d => /λένε/.test(d.answer)), 'με λένε is a set phrase');
});

test('articles: before a noun or a name; an article inside another form is left alone', () => {
  const find = it => drills('article').find(d => d.it === it);
  assert.equal(find('Η γάτα είναι εδώ. ___ σκύλος;').answer, 'ο');
  assert.equal(find('___ Ελένη είναι από Σέριφο. Ο Αλέξανδρος;').answer, 'η');
  assert.ok(!drills('article').some(d => ['τον', 'την', 'τη'].includes(d.answer)), 'only the articles the point covers');
});

test('the object form: article and noun together, three buttons, both forms asked', () => {
  const ds = drills('case');
  const find = it => ds.find(d => d.it === it);
  assert.deepEqual([...find('Θέλω ___.').options].sort(), ['έναν καφέ', 'έναν καφές', 'ένας καφές']);
  assert.equal(find('Θέλω ___.').answer, 'έναν καφέ');
  assert.equal(find('Ναι. ___ είναι εδώ.').answer, 'Ο καφές', 'a capital stays, also on the buttons');
  assert.ok(find('Ναι. ___ είναι εδώ.').options.every(o => /^\p{Lu}/u.test(o)));
  const isObject = d => /^(έναν|τον|την|τη) /i.test(d.answer);
  assert.ok(ds.filter(isObject).length >= 3 && ds.filter(d => !isObject(d)).length >= 3, 'the same button is not always right');
  assert.ok(new Set(ds.map(d => d.options.indexOf(d.answer))).size > 1, 'nor always in the same place');
  assert.ok(!ds.some(d => /πλοίο|ταξί/.test(d.answer)), 'nothing changes for neuter words');
});

test('the object form: την keeps its ν before a vowel and κ, π, τ; neuter words and μία have nothing to choose', () => {
  const w = (gender, nom, acc) => ({ gender, cases: { nom: [nom], acc: [acc] } });
  assert.equal(caseOptions(w('f', 'πόλη', 'πόλη'), 'def').acc, 'την πόλη');
  assert.equal(caseOptions(w('f', 'ώρα', 'ώρα'), 'def').acc, 'την ώρα');
  assert.equal(caseOptions(w('f', 'μπίρα', 'μπίρα'), 'def').acc, 'την μπίρα');
  assert.equal(caseOptions(w('f', 'μέρα', 'μέρα'), 'def').acc, 'τη μέρα');
  assert.equal(caseOptions(w('f', 'γάτα', 'γάτα'), 'def').acc, 'τη γάτα');
  assert.equal(caseOptions(w('f', 'μέρα', 'μέρα'), 'indef'), null);
  assert.equal(caseOptions(w('n', 'νερό', 'νερό'), 'def'), null);
});

test('a sentence waits until all its words have been met; one that never can be is told', () => {
  const lessonOf = full => data.drills.find(d => d.full === full)?.lesson;
  assert.equal(lessonOf('Θέλω έναν καφέ.'), 'L005');
  assert.equal(lessonOf('Θέλω έναν καφέ με την Ελένη.'), 'L006');
  assert.equal(lessonOf('Το ταξί είναι για την Ελένη.'), 'L002', 'known and side words count as met');
  assert.equal(lessonOf('Ναι, είμαι σε σπίτι.'), undefined);
  assert.ok(warnings.some(w => /verb-examples\.yaml, w-eimai.*waits.*"σπίτι"/.test(w)), warnings.join('\n'));
});

test('bad covers stop the build with the file named', () => {
  const run = covers => () => resolveCovers({ id: 'g-x', file: 'g-x.yaml', covers }, content, data.words, TENSES);
  assert.throws(run({ verbs: ['w-nope'] }), /g-x\.yaml.*w-nope/);
  assert.throws(run({ verbs: ['w-eimai'], persons: ['jag'] }), /unknown person "jag"/);
  assert.throws(run({ verbs: ['w-eimai'], tense: 'futur' }), /unknown tense/);
  assert.throws(run({ verbs: ['w-eimai'], tense: 'aorist' }), /no aorist table/);
  assert.throws(run({ articles: ['ο'], skip: ['L999-c1-01'] }), /does not exist/);
  assert.throws(run({ prepositions: ['ναι'] }), /not a preposition/);
  assert.throws(run({ cases: ['dat'] }), /unknown case "dat"/);
  assert.throws(run({ prepositions: ['από'], articles: ['ο'] }), /use one/);
  assert.throws(run({ skip: [] }), /needs verbs/);
  assert.equal(resolveCovers({ id: 'g-x' }, content, data.words, TENSES), null);
  assert.deepEqual([...resolveCovers({ id: 'g-x', covers: { conj: 'a' } }, content, data.words, TENSES).verbs], ['w-echo', 'w-thelo']);
});

test('verb examples: one sentence becomes six; mistakes stop the build; risky words warn', () => {
  const run = (rows, id = 'w-echo', tense = 'present') => {
    const warned = [];
    const out = verbExamples([{ file: 'verb-examples.yaml', examples: { [id]: { [tense]: rows } } }], content, data.words, TENSES, w => warned.push(w));
    return { out, warned };
  };
  const { out, warned } = run([{ it: '[verb] έναν φίλο.', sv: 'Här har [jag] en vän.' }]);
  const [x] = out['w-echo'].present;
  assert.deepEqual([x.it[0], x.it[5], x.sv[3], x.gap], ['Έχω έναν φίλο.', 'Έχουν έναν φίλο.', 'Här har vi en vän.', '___ έναν φίλο.']);
  assert.deepEqual(warned, []);
  assert.throws(() => run([{ it: 'Έχω έναν φίλο.', sv: '[jag] har.' }]), /verb-examples\.yaml.*\[verb\]/);
  assert.throws(() => run([{ it: '[verb] καφέ.', sv: 'Jag har.' }]), /\[jag\]/);
  assert.throws(() => run([{ it: '[verb].', sv: '[jag].' }], 'w-nope'), /not in the dictionary/);
  assert.throws(() => run([{ it: '[verb].', sv: '[jag].' }], 'w-echo', 'future'), /no future table/);
  assert.match(run([{ it: '[verb] το όνομά μου.', sv: '[jag] har.' }]).warned[0], /"μου" may change/);
  assert.match(run([{ it: '[verb] καλός.', sv: '[jag] har.' }]).warned[0], /adjective "καλός"/);
});

test('other examples: the bracket must hold what the point asks for', () => {
  const covers = new Map(['g-aitiatiki', 'g-arthra', 'g-eimai-sg'].map(id => [id, resolveCovers(content.grammar.get(id), content, data.words, TENSES)]));
  const run = (pid, it, sv = 'x') => exampleDrills([{ file: 'examples.yaml', examples: { [pid]: [{ it, sv }] } }], covers, content, data.words);
  assert.equal(run('g-aitiatiki', 'Θέλω [τον σκύλο]!')[0].it, 'Θέλω ___!');
  assert.throws(() => run('g-aitiatiki', 'Θέλω [τον σκύλος]!'), /examples\.yaml.*not something this point asks for/);
  assert.throws(() => run('g-aitiatiki', 'Θέλω [το πλοίο]!'), /not something/);
  assert.throws(() => run('g-arthra', 'Η γάτα.'), /\[ \] exactly once/);
  assert.throws(() => run('g-arthra', '[Η] γάτα.', ''), /Swedish is missing/);
  assert.throws(() => run('g-eimai-sg', '[Είμαι] εδώ.'), /verb-examples\.yaml/);
  assert.throws(() => run('g-nope', '[Η] γάτα.'), /not a grammar point/);
});

test('growth: an irregular verb grows slower, a point takes its slowest verb, regular verbs grow normally', () => {
  assert.equal(data.grammar['g-eimai-sg'].growth, 'slow');
  assert.equal(data.grammar['g-arthra'].growth, undefined);
  const words = { a: { it: 'πάω' }, b: { it: 'είμαι' }, c: { it: 'μένω' } };
  assert.deepEqual([['a', 'b'], ['a', 'c'], ['c']].map(ids => growthOf(ids, words)), ['slow', 'medium', undefined]);
});

test('the build lists taught verbs that a point drills but that have no example sentences', () => {
  assert.deepEqual(lacking, [], 'είμαι has some');
  const c = mini();
  assert.ok(c.verbExamples[0].examples['w-eimai'].present.length > 0);
});
