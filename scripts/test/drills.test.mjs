// Tests for scripts/lib/drills.mjs: the grammar dojo's sentences, and how bad content is stopped.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, TENSES } from '../build-app-content.mjs';
import { loadContent, normalise } from '../lib/content.mjs';
import { resolveCovers, verbExamples } from '../lib/drills.mjs';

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
