// Tests for the checker (scripts/lib/rules.mjs), on the tests' own course.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyse, checkCurriculum } from '../lib/rules.mjs';
import { CONFIG } from '../checker-config.mjs';
import { mini } from './mini.mjs';

const has = (findings, where, rule, level) => findings.some(f => f.where === where && f.rule === rule && (!level || f.level === level));
const lesson = (c, id) => c.lessons.find(l => l.id === id);
const line = (c, id) => c.lessons.flatMap(l => l.chapters).flatMap(ch => ch.lines).find(l => l.id === id);

test('the test course has no blocks', () => {
  assert.deepEqual(analyse(mini()).findings.filter(f => f.level === 'block'), []);
});

test('the checker blocks untaught words, unknown words and missing references', () => {
  const c = mini();
  line(c, 'L002-c1-01').it = 'Μιλάω, ξυζ, το σπίτι.';
  lesson(c, 'L002').dessert = 'd-missing';
  const { findings } = analyse(c);
  assert.ok(findings.some(f => f.where === 'L002' && f.rule === 'unknown-word' && f.level === 'block' && f.msg.includes('"ξυζ"')));
  assert.ok(findings.some(f => f.where === 'L002' && f.rule === 'untaught' && f.msg.includes('"μιλάω"')));
  assert.ok(findings.some(f => f.where === 'L002' && f.rule === 'untaught' && f.msg.includes('"το σπίτι"')));
  assert.ok(has(findings, 'L002', 'ref', 'block'), 'dessert d-missing');
});

test('words taught in an earlier lesson count as known', () => {
  const { findings } = analyse(mini());
  assert.ok(!findings.some(f => f.where === 'L003' && f.rule === 'untaught'), 'είναι and εδώ were taught in L002');
});

test('an extra lesson teaches nothing: new words block, and later lessons cannot rely on it', () => {
  const c = mini();
  lesson(c, 'L002').kind = 'filler';
  const { findings } = analyse(c);
  assert.ok(has(findings, 'L002', 'new-words', 'block'));
  assert.ok(findings.some(f => f.where === 'L003' && f.rule === 'untaught' && f.msg.includes('"είναι"')), 'είναι was only in the extra lesson');
});

test('side words: at most 5 in a core lesson, 6 in an extra lesson', () => {
  const blocked = (kind, n) => {
    const c = mini();
    c.lessons[0].kind = kind;
    c.lessons[0].side_words = Array.from({ length: n }, (_, i) => `w-side-${i}`);
    return has(analyse(c).findings, 'L001', 'side-words', 'block');
  };
  assert.deepEqual([blocked('core', 5), blocked('core', 6), blocked('filler', 6), blocked('filler', 7)], [false, true, false, true]);
});

test('the article of a noun counts as a use of the article word, once a lesson teaches it', () => {
  const c = mini();
  const { results } = analyse(c);
  assert.ok(results.find(r => r.id === 'L003').tUses['w-o'] >= 9, 'Η γάτα, Ο σκύλος, η θάλασσα …');
  for (const l of lesson(c, 'L003').chapters[0].lines) l.it = 'Πού είναι;';
  assert.ok(analyse(c).findings.some(f => f.where === 'L003' && f.rule === 'new-unused' && f.msg.includes('"w-o"')));
});

test('new-encounters counts the line a dictation points at', () => {
  const c = mini();
  const L = c.lessons[0];
  L.exercises = [];
  const warned = () => analyse(c).findings.some(f => f.where === 'L001' && f.rule === 'new-encounters' && f.msg.includes('"w-me-lene"'));
  assert.ok(warned(), 'με λένε: 2 story uses, no exercise');
  L.exercises = [{ id: 'L001-e99', after: 'L001-c2', type: 'dictation', line: 'L001-c2-02' }];
  assert.ok(!warned(), 'the dictation is the third encounter');
});

test('new-word limits and own-story uses', () => {
  const c = mini();
  c.lessons[0].new_words = [...c.lessons[0].new_words, 'w-spiti', 'w-milao', 'w-boro'];
  const { findings } = analyse(c);
  assert.ok(has(findings, 'L001', 'new-words', 'warn'), '11 new words: warn');
  assert.ok(!has(findings, 'L001', 'new-words', 'block'), '11 new words: no block');
  const max = CONFIG.newWordsHardMax;
  try { CONFIG.newWordsHardMax = 10; assert.ok(has(analyse(c).findings, 'L001', 'new-words', 'block'), 'over the hard cap: block'); }
  finally { CONFIG.newWordsHardMax = max; }
  assert.ok(has(findings, 'L001', 'new-unused', 'block'), 'w-spiti is never in the L001 story');
});

test('speaking in the first lessons must be light (listen-and-repeat, no FSRS)', () => {
  const c = mini();
  const L = c.lessons[0];
  L.exercises = [{ id: 'L001-e09', after: 'L001-c1', type: 'speak', it: 'Καλημέρα!' }];
  assert.ok(has(analyse(c).findings, 'L001', 'light-speaking', 'warn'));
  L.exercises = [{ id: 'L001-e09', after: 'L001-c1', type: 'speak', it: 'Καλημέρα!', mode: 'repeat', fsrs: false }];
  assert.ok(!has(analyse(c).findings, 'L001', 'light-speaking'));
});

test('curriculum order: a prerequisite must come in an earlier lesson', () => {
  const points = [{ id: 'g-a' }, { id: 'g-b', requires: ['g-a'] }, { id: 'g-c', requires: ['g-x'] }];
  const out = checkCurriculum({ curriculum: { grammar_points: points, lessons: [{ id: 'L001', grammar: ['g-b'] }, { id: 'L002', grammar: ['g-a'] }, { id: 'L003', grammar: ['g-c'] }] } });
  assert.ok(out.some(f => f.rule === 'order' && f.msg.includes('L001') && f.msg.includes('only comes in L002')));
  assert.ok(out.some(f => f.rule === 'unknown-point' && f.msg.includes('g-x')));
  const good = checkCurriculum({ curriculum: { grammar_points: points.slice(0, 2), lessons: [{ id: 'L001', grammar: ['g-a'] }, { id: 'L002', grammar: ['g-b'] }] } });
  assert.deepEqual(good.filter(f => f.level !== 'report'), []);
});

test('curriculum: an extra without the E prefix, or a gap in the numbers, is a block', () => {
  const blocks = lessons => checkCurriculum({ curriculum: { grammar_points: [], lessons } }).filter(f => f.rule === 'slot-id').length;
  assert.equal(blocks([{ id: 'L001', kind: 'core' }, { id: 'E002', kind: 'filler' }]), 0);
  assert.equal(blocks([{ id: 'L001', kind: 'core' }, { id: 'L002', kind: 'filler' }]), 1);
  assert.equal(blocks([{ id: 'L001', kind: 'core' }, { id: 'L003', kind: 'core' }]), 1);
});

test('an unpaired * blocks; paired marks pass', () => {
  const c = mini();
  const w = c.words.get('w-nai');
  w.sv = '*ναι = ja';
  c.lessons[0].exercises[0].hint = 'Tänk på *ναι*.';
  const marks = analyse(c).findings.filter(f => f.rule === 'marks');
  assert.deepEqual(marks.map(f => [f.level, f.where]), [['block', 'w-nai']]);
});

test('a note table with a row that does not match its headers blocks', () => {
  const c = mini();
  c.notes.get('p-ch').table.sv.rows.push(['Γ', '*γάτα*']);
  assert.deepEqual(analyse(c).findings.filter(f => f.rule === 'note-table').map(f => [f.level, f.where]), [['block', 'p-ch']]);
});

test('a story line without cl (word for word) warns', () => {
  const c = mini();
  assert.equal(has(analyse(c).findings, 'L001', 'cl'), false);
  delete line(c, 'L001-c1-01').cl;
  assert.equal(has(analyse(c).findings, 'L001', 'cl', 'warn'), true);
});

test('ending: a line of another lesson blocks; lines that are not the last ones warn; the last lines pass', () => {
  const c = mini();
  const L = lesson(c, 'L007');
  assert.equal(has(analyse(c).findings, 'L007', 'ending'), false);
  L.ending = ['L007-c1-01'];
  assert.equal(has(analyse(c).findings, 'L007', 'ending', 'warn'), true);
  L.ending = ['no-such-line'];
  assert.equal(has(analyse(c).findings, 'L007', 'ending', 'block'), true);
});

test('previously: only lines of earlier lessons; at most 3', () => {
  const c = mini();
  const L = lesson(c, 'L007');
  assert.equal(has(analyse(c).findings, 'L007', 'previously'), false);
  L.previously = Array(4).fill('L006-c1-01');
  assert.equal(has(analyse(c).findings, 'L007', 'previously', 'warn'), true);
  L.previously = ['L007-c1-02'];                                 // its own line
  assert.equal(has(analyse(c).findings, 'L007', 'previously', 'block'), true);
  lesson(c, 'L002').previously = ['L003-c1-01'];                 // a later lesson's line
  assert.equal(has(analyse(c).findings, 'L002', 'previously', 'block'), true);
});

test('exercise-untaught: untaught words the learner sees warn; accept lists and made-up wrong options do not', () => {
  const c = mini();
  const L = c.lessons[0];
  const warns = () => analyse(c).findings.filter(f => f.where === 'L001' && f.rule === 'exercise-untaught').length;
  L.exercises = [{ id: 'L001-e98', after: 'L001-c1', type: 'choice', accept: ['Μιλάω;'], options: [{ it: 'Ναι', correct: true }, { it: 'Ναιναι' }] }];
  assert.equal(warns(), 0, 'accept is not shown; "Ναιναι" is a wrong option, made up on purpose');
  L.exercises[0].options.push({ it: 'Μιλάω' });
  assert.equal(warns(), 1, 'a real word the learner sees, which L001 does not teach');
  L.exercises = [{ id: 'L001-e97', after: 'L001-c1', type: 'gap', it: '___ λένε Ελένη.', options: [{ it: 'Με', correct: true }] }];
  assert.equal(warns(), 0, 'the gap is filled before matching, so the phrase is found');
});

test('line-changed: an exercise that names its story line warns when the line no longer matches', () => {
  const c = mini();
  const warned = () => has(analyse(c).findings, 'L001', 'line-changed', 'warn');
  c.lessons[0].exercises = [{ id: 'L001-e96', after: 'L001-c1', type: 'gap', line: 'L001-c1-02', it: '___! Το πλοίο για Σέριφο;', options: [{ it: 'Καλημέρα', correct: true }] }];
  assert.equal(warned(), false, 'the filled gap is part of the line');
  line(c, 'L001-c1-02').it = 'Το πλοίο για Σέριφο;';
  assert.equal(warned(), true, 'the line lost its greeting');
});

test('narration: up to L030 a Greek line without a speaker warns; after that it is listed by name', () => {
  const c = mini();
  const found = () => analyse(c).findings.filter(f => f.rule === 'narration' && f.where !== 'L007');
  assert.deepEqual(found(), [], 'only L007 has one');
  delete line(c, 'L001-c1-01').who;
  assert.equal(found()[0].level, 'warn');
  c.lessons[0].id = 'L032';
  assert.deepEqual(found().map(f => f.level), ['report']);
  assert.match(found()[0].msg, /^1 Greek lines without a speaker.*L001-c1-01/);
});

// ---------- letters and accents: slips nobody would see ----------
const slips = c => analyse(c).findings.filter(f => f.rule === 'letters' || f.rule === 'accent');

test('letters: a Latin look-alike blocks, in the story, in a note and in an accepted answer', () => {
  const c = mini();
  assert.deepEqual(slips(c), []);
  line(c, 'L001-c1-02').it = 'Καλημέρα! Tο πλοίο για Σέριφο;';                    // Latin T
  c.notes.get('n-kalimera').sv = 'Senare säger man *γεια σoυ*.';                   // Latin o
  c.words.get('w-kalimera').notes[0].sv = 'Senare säger man *γεια σoυ*.';
  c.lessons[0].exercises[3].accept = ['Pos se lene;'];
  const f = slips(c);
  assert.ok(f.every(x => x.level === 'block' && x.rule === 'letters'));
  assert.ok(f.some(x => x.where === 'L001' && x.msg.includes('"Tο" mixes')));
  assert.ok(f.some(x => x.where === 'w-kalimera' && x.msg.includes('"σoυ" mixes')));
  assert.ok(f.some(x => x.where === 'L001' && x.msg.includes('"lene" has Latin letters')));
});

test('accents: a missing one blocks everywhere, but endings and wrong options are left alone', () => {
  const c = mini();
  c.words.get('w-nai').sv = 'ja (inte *καλημερα*)';
  assert.deepEqual(slips(c).map(f => [f.where, f.rule]), [['w-nai', 'accent']]);
  c.words.get('w-nai').sv = 'ja; verb på *-ουμε* och *-ομαι*';
  c.lessons[0].exercises[0].options[1].it = 'Καλημερα!';
  c.lessons[0].exercises[3].common_errors[0].it = 'Πως σε λενε;';
  assert.deepEqual(slips(c), []);
  c.lessons[0].exercises[0].options[0].it = 'Καλημερα!';
  assert.deepEqual(slips(c).map(f => f.where), ['L001'], 'the right option is checked');
});
