// Tests for the content loader and checker. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadContent, conjugate, tokenize, linkLine } from '../lib/content.mjs';
import { analyse, checkCurriculum } from '../lib/rules.mjs';
import { CONFIG } from '../checker-config.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const basic = () => loadContent(join(here, 'fixtures', 'basic'));
const has = (findings, where, rule, level) => findings.some(f => f.where === where && f.rule === rule && (!level || f.level === level));

test('regular -are forms, with the -iare and -care/-gare spelling rules', () => {
  assert.deepEqual(conjugate('parlare', 'are'), ['parlo', 'parli', 'parla', 'parliamo', 'parlate', 'parlano']);
  assert.deepEqual(conjugate('mangiare', 'are'), ['mangio', 'mangi', 'mangia', 'mangiamo', 'mangiate', 'mangiano']);
  assert.deepEqual(conjugate('cercare', 'are'), ['cerco', 'cerchi', 'cerca', 'cerchiamo', 'cercate', 'cercano']);
  assert.deepEqual(conjugate('pagare', 'are'), ['pago', 'paghi', 'paga', 'paghiamo', 'pagate', 'pagano']);
  assert.deepEqual(conjugate('prendere', 'ere'), ['prendo', 'prendi', 'prende', 'prendiamo', 'prendete', 'prendono']);
  assert.deepEqual(conjugate('capire', 'isc'), ['capisco', 'capisci', 'capisce', 'capiamo', 'capite', 'capiscono']);
});

test('tokenize keeps apostrophes inside and at the end of words, drops punctuation', () => {
  assert.deepEqual(tokenize("Ma... questo è latte!"), ['ma', 'questo', 'è', 'latte']);
  assert.deepEqual(tokenize("Parlo un po' di italiano."), ['parlo', 'un', "po'", 'di', 'italiano']);
  assert.deepEqual(tokenize("Dov’è l'acqua?"), ["dov'è", "l'acqua"]);
  assert.deepEqual(tokenize("«Ciao» — ciao"), ['ciao', 'ciao']);
});

test('linkLine: multiword entries, elision, names, numbers and unknown words', () => {
  const c = basic();
  const items = linkLine("Mi chiamo Roger. Dov'è l'acqua? 15 xyz, un po'", c.index);
  assert.deepEqual(items.map(i => i.text), ['mi chiamo', 'roger', "dov'", 'è', "l'", 'acqua', '15', 'xyz', "un po'"]);
  assert.deepEqual(items[0].ids, ['w-mi-chiamo']);
  assert.equal(items[1].name, 'roger');
  assert.equal(items[6].number, true);
  assert.equal(items[7].unknown, true);
  assert.deepEqual(items[8].ids, ['w-un-po']);
  const place = linkLine('Benvenuti alla Pizzeria Sorpresa', c.index).at(-1);
  assert.equal(place.name, 'pizzeria-sorpresa');
});

test('a clean lesson has no blocks', () => {
  const { findings } = analyse(basic());
  const blocks = findings.filter(f => f.where === 'L001' && f.level === 'block');
  assert.deepEqual(blocks, []);
});

test('the checker blocks untaught words, unknown words and missing references', () => {
  const { findings } = analyse(basic());
  assert.ok(has(findings, 'L002', 'unknown-word', 'block'), 'di is not in the dictionary');
  assert.ok(findings.some(f => f.where === 'L002' && f.rule === 'untaught' && f.msg.includes('"mangio"')), 'mangiare is not taught');
  assert.ok(findings.some(f => f.where === 'L002' && f.rule === 'untaught' && f.msg.includes('"pizza"')));
  assert.ok(has(findings, 'L002', 'ref', 'block'), 'dessert d-missing');
});

test('words taught in an earlier lesson count as known', () => {
  const { findings } = analyse(basic());
  assert.ok(!findings.some(f => f.where === 'L002' && f.msg.includes('"ciao"')), 'ciao was taught in L001');
});

test('an extra lesson teaches nothing: new words block, and later lessons cannot rely on it (Edvard, 2026-12-22)', () => {
  const c = basic();
  c.lessons[0].kind = 'filler';
  const { findings } = analyse(c);
  assert.ok(has(findings, 'L001', 'new-words', 'block'));
  assert.ok(findings.some(f => f.where === 'L002' && f.rule === 'untaught' && f.msg.includes('"ciao"')), 'ciao was only in the extra lesson');
});

test('side words: at most 5 in a core lesson, 6 in an extra lesson (Edvard, 2026-12-24)', () => {
  const blocked = (kind, n) => {
    const c = basic();
    c.lessons[0].kind = kind;
    c.lessons[0].side_words = Array.from({ length: n }, (_, i) => `w-side-${i}`);
    return has(analyse(c).findings, 'L001', 'side-words', 'block');
  };
  assert.ok(!blocked('core', 5));
  assert.ok(blocked('core', 6));
  assert.ok(!blocked('filler', 6));
  assert.ok(blocked('filler', 7));
});

test('new-encounters counts the line a dictation points at', () => {
  const c = basic();
  const L = c.lessons[0];
  L.exercises = [];
  const warned = () => analyse(c).findings.some(f => f.where === 'L001' && f.rule === 'new-encounters' && f.msg.includes('"w-mi-chiamo"'));
  assert.ok(warned(), 'mi chiamo: 2 story uses, no exercise');
  L.exercises = [{ id: 'L001-e99', after: 'L001-c1', type: 'dictation', line: 'L001-c1-01' }];
  assert.ok(!warned(), 'the dictation of c1-01 is the third encounter');
});

test('new-word limits and own-story uses', () => {
  const c = basic();
  c.lessons[0].new_words = [...c.lessons[0].new_words, 'w-acqua', 'w-dove', 'w-pizza'];
  const { findings } = analyse(c);
  // 11 new words: over the block's aim (warn), under the hard cap of 15 (Edvard, 2026-12-09)
  assert.ok(has(findings, 'L001', 'new-words', 'warn'), '11 new words: warn');
  assert.ok(!has(findings, 'L001', 'new-words', 'block'), '11 new words: no block');
  const cap = CONFIG.newWordsHardMax;
  try { CONFIG.newWordsHardMax = 10; assert.ok(has(analyse(c).findings, 'L001', 'new-words', 'block'), 'over the hard cap: block'); }
  finally { CONFIG.newWordsHardMax = cap; }
  assert.ok(has(findings, 'L001', 'new-unused', 'block'), 'w-acqua is never in the L001 story');
});

test('speaking in lessons 1–5 must be light (listen-and-repeat, no FSRS)', () => {
  const c = basic();
  const L = c.lessons.find(l => l.id === 'L001');
  L.exercises = [{ id: 'L001-e09', after: 'L001-c1', type: 'speak', it: 'Ciao!' }];
  assert.ok(has(analyse(c).findings, 'L001', 'light-speaking', 'warn'));
  L.exercises = [{ id: 'L001-e09', after: 'L001-c1', type: 'speak', it: 'Ciao!', mode: 'repeat', fsrs: false }];
  assert.ok(!has(analyse(c).findings, 'L001', 'light-speaking'));
});

test('curriculum order: a prerequisite must come in an earlier lesson', () => {
  const content = { curriculum: {
    grammar_points: [{ id: 'g-a' }, { id: 'g-b', requires: ['g-a'] }, { id: 'g-c', requires: ['g-x'] }],
    lessons: [{ id: 'L001', grammar: ['g-b'] }, { id: 'L002', grammar: ['g-a'] }, { id: 'L003', grammar: ['g-c'] }],
  } };
  const out = checkCurriculum(content);
  assert.ok(out.some(f => f.rule === 'order' && f.msg.includes('L001') && f.msg.includes('only comes in L002')));
  assert.ok(out.some(f => f.rule === 'unknown-point' && f.msg.includes('g-x')));
});

test('curriculum order: correct order passes', () => {
  const content = { curriculum: {
    grammar_points: [{ id: 'g-a' }, { id: 'g-b', requires: ['g-a'] }],
    lessons: [{ id: 'L001', grammar: ['g-a'] }, { id: 'L002', grammar: ['g-b'] }],
  } };
  assert.deepEqual(checkCurriculum(content).filter(f => f.level !== 'report'), []);
});

test('linkLine on the real dictionary: an elided word splits before multiword matching', () => {
  const c = loadContent(join(here, '..', '..'));
  assert.deepEqual(linkLine("Che cos'è?", c.index).map(i => i.text), ["che cos'", 'è']);
  assert.deepEqual(linkLine("C'è un coniglio!", c.index).map(i => i.text), ["c'è un coniglio"]);
  assert.deepEqual(linkLine("L'acqua!", c.index).map(i => i.text), ["l'", 'acqua']);
});

test('linkLine: a name the lesson lists wins over a dictionary word with the same spelling', () => {
  const c = loadContent(join(here, '..', '..'));
  assert.ok(linkLine('Ho otto anni.', c.index).find(i => i.text === 'otto').ids.includes('w-otto'));
  assert.equal(linkLine('Ho otto anni.', c.index, ['otto']).find(i => i.text === 'otto').name, 'otto');
});

test('the real curriculum: 100 slots, 71 core + 29 filler (L011 became core, Edvard 2026-12-07), logical order intact', () => {
  const c = loadContent(join(here, '..', '..'));
  const out = checkCurriculum(c);
  assert.deepEqual(out.filter(f => f.level === 'block'), []);
  assert.equal(c.curriculum.lessons.length, 100);
  assert.equal(c.curriculum.lessons.filter(l => l.kind === 'core').length, 71);
  assert.equal(c.curriculum.lessons.filter(l => l.kind === 'filler').length, 29);
  assert.ok(c.curriculum.lessons.every(l => (l.grammar ?? []).length <= 1), 'at most one new grammar point per slot');
  // 2026-12-08 renumbering: original pattern, slot 100 core; fillers are E
  const E = c.curriculum.lessons.filter(l => l.id.startsWith('E')).map(l => Number(l.id.slice(1)));
  assert.deepEqual(E, [4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34, 37, 40, 43, 46, 49, 52, 55, 58, 61, 65, 69, 73, 77, 81, 85, 89, 93, 97]);
  assert.equal(c.curriculum.lessons.at(-1).kind, 'core', 'slot 100 is core');
});

test('curriculum: a filler without the E prefix, or a gap in the numbers, is a block', () => {
  const mk = lessons => checkCurriculum({ curriculum: { grammar_points: [], lessons } }).filter(f => f.rule === 'slot-id');
  assert.equal(mk([{ id: 'L001', kind: 'core' }, { id: 'E002', kind: 'filler' }]).length, 0);
  assert.equal(mk([{ id: 'L001', kind: 'core' }, { id: 'L002', kind: 'filler' }]).length, 1);
  assert.equal(mk([{ id: 'L001', kind: 'core' }, { id: 'L003', kind: 'core' }]).length, 1);
});

test('an unpaired * (content model P7) blocks; paired marks pass', () => {
  const c = basic();
  assert.equal(analyse(c).findings.filter(f => f.rule === 'marks').length, 0);
  const w = [...c.words.values()][0];
  w.sv = '*capisco = jag förstår';
  c.lessons[0].exercises[0].hint = 'Tänk på *non*.';
  const marks = analyse(c).findings.filter(f => f.rule === 'marks');
  assert.equal(marks.length, 1);
  assert.equal(marks[0].level, 'block');
  assert.equal(marks[0].where, w.id);
});

test('a note table with a row that does not match its headers blocks; a good one passes', () => {
  const c = basic();
  const id = 'p-test-table', n = { id, sv: 'Test.' };
  c.notes.set(id, n);
  n.table = { sv: { headers: ['', 'Hårt', 'Mjukt'], rows: [['C', '*cane*', '*cento*']] } };
  assert.equal(analyse(c).findings.filter(f => f.rule === 'note-table').length, 0);
  n.table.sv.rows.push(['G', '*gatto*']);
  const f = analyse(c).findings.filter(f => f.rule === 'note-table');
  assert.equal(f.length, 1);
  assert.equal(f[0].where, id);
  assert.equal(f[0].level, 'block');
});

test('a story line without cl (word for word, 2026-12-12) warns; with cl on every line, no warning', () => {
  const c = basic();
  const L = c.lessons[0];
  const lines = L.chapters.flatMap(ch => ch.lines ?? []).filter(l => l.it);
  for (const l of lines) l.cl = 'ord för ord';
  assert.equal(has(analyse(c).findings, L.id, 'cl'), false);
  delete lines[0].cl;
  assert.equal(has(analyse(c).findings, L.id, 'cl', 'warn'), true);
});

test('ending (D1): a line of another lesson blocks; lines that are not the last ones warn; the last lines pass', () => {
  const c = basic();
  const L = c.lessons[0];
  const ids = L.chapters.flatMap(ch => (ch.lines ?? []).map(l => l.id));
  L.ending = ids.slice(-1);
  assert.equal(has(analyse(c).findings, L.id, 'ending'), false);
  L.ending = [ids[0]];
  assert.equal(has(analyse(c).findings, L.id, 'ending', 'warn'), true);
  L.ending = ['no-such-line'];
  assert.equal(has(analyse(c).findings, L.id, 'ending', 'block'), true);
});

test('previously (D3): only lines of earlier lessons; at most 3', () => {
  const c = basic();
  assert.ok(c.lessons.length >= 2, 'the fixture needs two lessons');
  const [A, B] = c.lessons;
  const itA = A.chapters.flatMap(ch => ch.lines ?? []).filter(l => l.it).map(l => l.id);
  const itB = B.chapters.flatMap(ch => ch.lines ?? []).filter(l => l.it).map(l => l.id);
  B.previously = [itA[0]];
  let f = analyse(c).findings;
  assert.equal(has(f, B.id, 'previously', 'block'), false);
  assert.equal(has(f, B.id, 'previously', 'warn'), false);      // one line can be enough
  B.previously = [itA[0], itA[0], itA[0], itA[0]];
  assert.equal(has(analyse(c).findings, B.id, 'previously', 'warn'), true);   // more than 3
  B.previously = [itB[0]];                                       // its own line
  assert.equal(has(analyse(c).findings, B.id, 'previously', 'block'), true);
  A.previously = [itB[0]];                                       // a later lesson's line
  assert.equal(has(analyse(c).findings, A.id, 'previously', 'block'), true);
});

test('exercise-untaught: untaught words the learner sees warn; accept lists and made-up wrong options do not (2026-12-21)', () => {
  const c = basic();
  const L = c.lessons[0];
  const warns = () => analyse(c).findings.filter(f => f.where === 'L001' && f.rule === 'exercise-untaught');
  L.exercises = [{ id: 'L001-e98', after: 'L001-c1', type: 'choice', accept: ['Come stai? xyz'],
    options: [{ it: 'Ciao', correct: true }, { it: 'Ciaoo' }] }];
  assert.deepEqual(warns(), [], 'accept is not shown; "Ciaoo" is a wrong option, made up on purpose');
  L.exercises[0].options.push({ it: 'Come stai?' });
  assert.equal(warns().length, 1, 'come stai is a real word the learner sees, and L001 does not teach it');
  L.exercises = [{ id: 'L001-e97', after: 'L001-c1', type: 'gap', it: '___ chiamo Roger.', options: [{ it: 'Mi', correct: true }] }];
  assert.deepEqual(warns(), [], 'the gap is filled before matching, so the phrase "mi chiamo" is found');
});

test('line-changed: an exercise that names its story line warns when the line no longer matches (2026-12-21)', () => {
  const c = basic();
  const L = c.lessons[0];
  const warned = () => has(analyse(c).findings, 'L001', 'line-changed', 'warn');
  L.exercises = [{ id: 'L001-e96', after: 'L001-c1', type: 'gap', line: 'L001-c1-01', it: '___! Buongiorno!', options: [{ it: 'Ciao', correct: true }] }];
  assert.equal(warned(), false, 'the filled gap is part of the line');
  L.chapters[0].lines[0].it = 'Buongiorno! Mi chiamo Roger.';
  assert.equal(warned(), true, 'the line lost "Ciao!"');
});

test('narration: up to L030 an Italian line without a speaker warns; after that it is listed by name (2026-12-26)', () => {
  const c = basic();
  const L = c.lessons[0];
  const found = () => analyse(c).findings.filter(f => f.rule === 'narration');
  assert.deepEqual(found(), [], 'every line has a speaker');
  delete L.chapters[0].lines[0].who;
  assert.equal(found()[0].level, 'warn');
  L.id = 'L032';
  assert.deepEqual(found().map(f => f.level), ['report']);
  assert.match(found()[0].msg ?? found()[0].message ?? '', /^1 Italian lines without a speaker.*L001-c1-01/);
});
