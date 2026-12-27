// Tests for scripts/build-app-content.mjs, on the tests' own course.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build, gridOf, PERSONS, PERSONS_SV, TENSES } from '../build-app-content.mjs';
import { MINI } from './mini.mjs';

const { data, warnings } = build(MINI);
const lesson = id => data.lessons.find(l => l.id === id);
const lines = data.lessons.flatMap(l => l.chapters.flatMap(ch => ch.lines));

test('lessons are in course order with kind, number, the story\'s drawing and no picture of their own', () => {
  assert.deepEqual(data.lessons.map(l => l.id), ['L001', 'L002', 'L003', 'E004', 'L005', 'L006', 'L007']);
  assert.deepEqual(data.lessons.map(l => l.number), [1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual([lesson('L003').kind, lesson('E004').kind], ['core', 'filler']);
  assert.deepEqual([lesson('L001').emblem, lesson('E004').emblem, lesson('L001').picture], ['boat', 'mountain', null]);
});

test('exercise links only point to words taught in this lesson or earlier', () => {
  const taughtBy = new Map();
  for (const l of data.lessons) {
    for (const id of l.newWords) if (!taughtBy.has(id)) taughtBy.set(id, l.number);
    for (const e of l.exercises) for (const id of e.links) assert.ok(taughtBy.get(id) <= l.number, `${e.id} links ${id} before it is taught`);
  }
  assert.deepEqual(lesson('L001').exercises.map(e => e.links), [['w-kalimera'], ['w-nai'], ['w-nai', 'w-ploio', 'w-efcharisto'], ['w-pos-se-lene'], ['w-efcharisto'], ['w-geia-sou']]);
});

test('each exercise type trains the agreed memory, and has its right answer', () => {
  const want = { translate: 'produce', choice: 'recognise', gap: 'recognise', dictation: 'recognise', speak: null };
  for (const e of data.lessons.flatMap(l => l.exercises)) {
    assert.equal(e.card, want[e.type], `${e.id} (${e.type})`);
    assert.equal(e.checked, e.type !== 'speak', e.id);
    assert.ok(e.correct, e.id);
  }
  assert.equal(lesson('L001').exercises[1].correct, 'Ναι, το ταξί. Όχι το πλοίο.', 'the gap is filled in');
  assert.equal(lesson('L001').exercises[2].it, 'Ναι, ναι. Το πλοίο! Ευχαριστώ.', 'the dictation has its line');
});

test('verbs: a present table and a form index for the tap bar', () => {
  assert.deepEqual(data.words['w-echo'].tables.present, ['έχω', 'έχεις', 'έχει', 'έχουμε', 'έχετε', 'έχουν']);
  assert.deepEqual(data.words['w-echo'].formInfo['έχουν'], [{ tense: 'present', person: 5 }]);
  assert.deepEqual(data.words['w-eimai'].formInfo['είναι'], [{ tense: 'present', person: 2 }, { tense: 'present', person: 5 }]);
  assert.deepEqual([PERSONS.length, PERSONS_SV.length], [6, 6]);
  assert.ok(TENSES.aorist);
});

test('hidden words are the lesson\'s known and side words', () => {
  assert.deepEqual(lesson('L001').hiddenWords, ['w-taxi', 'w-gia']);
});

test('a verb grid takes its forms from the dictionary; answers only fill in; no forms = skipped', () => {
  const words = data.words, warned = [], warn = m => warned.push(m);
  const g = gridOf({ verb: 'w-milao', models: ['w-echo', 'w-nonexistent'] }, words, warn);
  assert.deepEqual(g.forms, ['μιλάω', 'μιλάς', 'μιλάει', 'μιλάμε', 'μιλάτε', 'μιλάνε']);
  assert.deepEqual([g.tense, g.tenseName, g.models.map(m => m.it)], ['present', 'presens', ['έχω']]);
  assert.deepEqual(warned, []);
  gridOf({ verb: 'w-milao', answers: ['μιλάω', 'μιλάς', 'μιλά', 'μιλάμε', 'μιλάτε', 'μιλάνε'] }, words, warn);
  assert.match(warned.pop(), /dictionary wins/);
  assert.equal(gridOf({ verb: 'w-milao', tense: 'future' }, words, warn), null);
  assert.match(warned.pop(), /no six forms/);
  assert.deepEqual(gridOf({ verb: 'w-milao', tense: 'future', answers: ['α', 'β', 'γ', 'δ', 'ε', 'ζ'] }, words, warn).forms.length, 6);
});

test('a note table reaches the app with its rows and caption', () => {
  const n = lesson('L001').specials.find(x => x.id === 'p-ch');
  assert.deepEqual([n.table.headers.length, n.table.rows.length, n.table.rows[0][1]], [3, 2, '*γεια σου*']);
  assert.match(n.table.caption, /^Tumregel/);
});

test('every line still reads exactly as written; a phrase, and a noun with its article, is one tap target', () => {
  for (const l of lines) if (l.parts) assert.equal(l.parts.map(p => p.t).join(''), l.it, `${l.id} text changed`);
  const part = (id, t) => lines.find(l => l.id === id).parts.find(p => p.t === t);
  assert.equal(part('L001-c2-02', 'Με λένε').g, 'w-me-lene');
  assert.equal(part('L001-c1-02', 'Το πλοίο').g, 'w-ploio');
  assert.equal(data.marks['ΤΟ ΠΛΟΙΟ'][0].g, 'w-ploio', 'a sign in capitals');
  assert.deepEqual(data.marks['πού είσαι;'].filter(p => p.g).map(p => p.g), ['w-pou', 'w-eimai']);
});

test('today\'s grammar is marked in the story, only for the lesson\'s own points', () => {
  const marked = id => lesson(id).chapters.flatMap(ch => ch.lines).flatMap(l => (l.gm ?? []).map(([a, b]) => l.it.slice(a, b)));
  assert.deepEqual(marked('L003'), ['Η', 'Ο', 'η', 'Η', 'Το', 'ο', 'Η', 'Η', 'Ο']);
  assert.deepEqual(marked('L005'), ['έναν καφέ', 'Ο καφές', 'έναν φίλο', 'τον καφέ', 'Ένας φίλος', 'ο φίλος', 'έναν σκύλο']);
  assert.deepEqual(marked('L001'), [], 'L001 teaches no grammar point');
});

test('ending lines leave their chapter; "Tidigare…" lines come from an earlier lesson', () => {
  const L = lesson('L007');
  assert.deepEqual(L.ending.map(l => l.id), ['L007-c1-04', 'L007-c1-05']);
  assert.ok(!L.chapters[0].lines.some(l => l.id === 'L007-c1-05'));
  assert.deepEqual(L.previously.map(l => [l.id, l.lessonId]), [['L006-c1-01', 'L006'], ['L006-c1-02', 'L006']]);
});

test('grammar points tested by an exercise come from its notes or its own list', () => {
  assert.deepEqual(lesson('L002').exercises[0].grammar, ['g-eimai-sg'], 'from the note n-einai');
  assert.deepEqual(lesson('L003').exercises[0].grammar, ['g-arthra'], 'from grammar: in the lesson');
});

test('the Uttalsdojo: its texts filled, word links real', () => {
  const [u] = data.uttal;
  for (const k of ['sound', 'title', 'theory', 'mouth', 'spelling']) assert.ok(u[k], k);
  assert.equal(u.words.length, 6);
  assert.deepEqual(u.words.filter(w => w.word).map(w => w.word), ['w-nai', 'w-kalimera', 'w-kai', 'w-me', 'w-echo']);
});

test('the build warns about nothing but what the test course leaves out on purpose', () => {
  assert.equal(warnings.length, 2, warnings.join('\n'));
  assert.match(warnings[0], /waits/);
  assert.match(warnings[1], /w-echo.*no grammar point/);
});
