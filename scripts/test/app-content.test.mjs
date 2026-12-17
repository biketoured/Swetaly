// Tests for scripts/build-app-content.mjs (the v1 app's content.json).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build, gridOf, PERSONS, TENSES } from '../build-app-content.mjs';

const { data, warnings } = build();

test('app content: lessons are in course order with kind and number', () => {
  const nums = data.lessons.map(l => l.number);
  assert.deepEqual(nums, [...nums].sort((a, b) => a - b));
  for (const l of data.lessons) {
    assert.ok(['core', 'filler'].includes(l.kind), `${l.id} kind`);
    assert.equal(l.kind === 'filler', l.id.startsWith('E'), `${l.id}: E prefix ⇔ filler`);
  }
});

test('app content: exercise links only point to words taught in this lesson or earlier', () => {
  const taughtBy = new Map();
  for (const l of data.lessons) {
    for (const id of l.newWords) if (!taughtBy.has(id)) taughtBy.set(id, l.number);
    for (const e of l.exercises) for (const id of e.links) {
      assert.ok(taughtBy.has(id) && taughtBy.get(id) <= l.number, `${e.id} links ${id} before it is taught`);
    }
  }
});

test('app content: each exercise type trains the agreed memory', () => {
  const want = { translate: 'produce', choice: 'recognise', gap: 'recognise', dictation: 'recognise', speak: null, 'verb-grid': 'produce' };
  for (const l of data.lessons) for (const e of l.exercises) {
    assert.equal(e.card, want[e.type] ?? null, `${e.id} (${e.type})`);
    assert.equal(e.checked, e.type !== 'speak', `${e.id} checked`);
    if (e.checked) assert.ok(e.correct, `${e.id} has a correct answer`);
  }
});

test('app content: most checked exercises link to a word (automatic links work)', () => {
  const checked = data.lessons.flatMap(l => l.exercises.filter(e => e.checked));
  const linked = checked.filter(e => e.links.length);
  assert.ok(linked.length / checked.length >= 0.9, `${linked.length}/${checked.length} linked`);
});

test('app content: regular verbs get a present table and a form index for the tap bar', () => {
  const w = data.words['w-parlare'];
  assert.deepEqual(w.tables.presente, ['parlo', 'parli', 'parla', 'parliamo', 'parlate', 'parlano']);
  assert.deepEqual(w.formInfo.parlano, [{ tense: 'presente', person: 5 }]);
  assert.equal(PERSONS.length, 6);
  assert.ok(TENSES.condizionale);
});

test('app content: hidden words are the lesson\'s known and side words, all in the dictionary', () => {
  for (const l of data.lessons) {
    for (const id of l.hiddenWords) assert.ok(data.words[id], `${l.id}: hidden word ${id} not in the dictionary`);
    for (const id of l.hiddenWords) assert.ok(!l.newWords.includes(id), `${l.id}: ${id} is both new and hidden`);
  }
  assert.ok(data.lessons.find(l => l.id === 'L003').hiddenWords.includes('w-vendemmia'));
});

test('app content: a verb grid takes its forms from the dictionary; answers only fill in; no forms = skipped', () => {
  const words = data.words, warns = [];
  const g = gridOf({ verb: 'w-lavorare', models: ['w-parlare', 'w-nonexistent'] }, words, m => warns.push(m));
  assert.deepEqual(g.forms, ['lavoro', 'lavori', 'lavora', 'lavoriamo', 'lavorate', 'lavorano']);
  assert.equal(g.tense, 'presente');
  assert.deepEqual(g.models.map(m => m.it), ['parlare']);
  assert.equal(warns.length, 0);
  gridOf({ verb: 'w-lavorare', answers: ['lavoro', 'lavori', 'lavora', 'lavoramo', 'lavorate', 'lavorano'] }, words, m => warns.push(m));
  assert.match(warns.pop(), /dictionary wins/);
  assert.equal(gridOf({ verb: 'w-lavorare', tense: 'futuro' }, words, m => warns.push(m)), null);
  assert.match(warns.pop(), /no six forms/);
  const fromAnswers = gridOf({ verb: 'w-lavorare', tense: 'futuro', answers: ['a', 'b', 'c', 'd', 'e', 'f'] }, words, () => {});
  assert.deepEqual(fromAnswers.forms, ['a', 'b', 'c', 'd', 'e', 'f']);
  assert.equal(gridOf({ verb: 'w-x' }, words, () => {}), null);
});

test('app content: no warning about unknown tenses or broken tables in the real content', () => {
  assert.equal(warnings.filter(w => /tables/.test(w)).length, 0, warnings.join('\n'));
});

test('app content: a note table (p-ci-chi, 2026-12-11) reaches the app with its rows and caption', () => {
  const L = data.lessons.find(l => l.id === 'L001');
  const n = [...L.specials, ...L.chapters.flatMap(c => c.notes)].find(x => x.id === 'p-ci-chi');
  assert.ok(n?.table, 'p-ci-chi has a table');
  assert.equal(n.table.headers.length, 3);
  assert.ok(n.table.rows.every(r => r.length === 3));
  assert.match(n.table.rows[0][1], /\*cane\*/);
  assert.ok(n.table.caption);
});

test('app content: a phrase is one tap target, and every line still reads exactly as written (2026-12-12)', () => {
  const lines = data.lessons.flatMap(l => l.chapters.flatMap(ch => ch.lines)).filter(l => l.parts);
  for (const l of lines) assert.equal(l.parts.map(p => p.t).join(''), l.it, `${l.id} text changed`);
  const phrase = lines.flatMap(l => l.parts).find(p => p.t === 'Ci vediamo');
  assert.ok(phrase?.g, '"Ci vediamo" is one tappable part');
  assert.ok(!lines.some(l => l.parts.some(p => p.t === 'vediamo' && p.g === phrase.g)), 'vediamo is not tappable on its own with the phrase gloss');
});

test('app content: today\'s grammar is marked in the story (F3), only for the lesson\'s own points', () => {
  const L014 = data.lessons.find(l => l.id === 'L014');
  const marked = L014.chapters.flatMap(ch => ch.lines).filter(l => l.gm).flatMap(l => l.gm.map(([a, b]) => l.it.slice(a, b).toLowerCase()));
  assert.ok(marked.includes('studi') && marked.includes('parli'), `L014 marks: ${marked.join(', ')}`);
  for (const l of data.lessons.flatMap(x => x.chapters.flatMap(ch => ch.lines))) for (const [a, b] of l.gm ?? []) assert.ok(a >= 0 && b <= l.it.length && a < b, l.id);
  const L001 = data.lessons.find(l => l.id === 'L001');
  assert.equal(L001.chapters.flatMap(ch => ch.lines).some(l => l.gm), false, 'L001 teaches no grammar point');
});

test('app content: ending lines (D1) leave their chapter and come last', () => {
  const L014 = data.lessons.find(l => l.id === 'L014');
  assert.deepEqual(L014.ending.map(l => l.id), ['L014-c2-14', 'L014-c2-15', 'L014-c2-16']);
  assert.equal(L014.chapters.flatMap(ch => ch.lines).some(l => l.id === 'L014-c2-15'), false);
});

test('app content: the Uttalsdojo (2026-12-17) has its lessons in order, all text filled, word links real', () => {
  const ids = data.uttal.map(u => u.id);
  assert.ok(ids.includes('U01'));
  assert.deepEqual(ids, [...ids].sort());
  for (const u of data.uttal) {
    for (const k of ['sound', 'title', 'theory', 'mouth', 'spelling']) assert.ok(u[k], `${u.id}: ${k}`);
    assert.ok(u.words.length > 0, `${u.id}: words`);
    for (const w of u.words) {
      assert.ok(w.it && w.sv, `${u.id}: ${JSON.stringify(w)}`);
      if (w.word) assert.ok(data.words[w.word], `${u.id}: ${w.word} is a real word`);
      assert.ok(!/[*]/.test(w.it), `${u.id}: ${w.it} has no marks`);
    }
    for (const o of u.others) assert.ok(o.lang && o.text, `${u.id}: others`);
  }
  assert.ok(!warnings.some(w => w.startsWith('U')), warnings.filter(w => w.startsWith('U')).join('\n'));
});
