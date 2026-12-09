// Tests for scripts/build-app-content.mjs (the v1 app's content.json).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build, PERSONS, TENSES } from '../build-app-content.mjs';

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
  const want = { translate: 'produce', choice: 'recognise', gap: 'recognise', dictation: 'recognise', speak: null };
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

test('app content: no warning about unknown tenses or broken tables in the real content', () => {
  assert.equal(warnings.filter(w => /tables/.test(w)).length, 0, warnings.join('\n'));
});
