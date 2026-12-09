// Tests for the learner test view: the answer checker (tools/learner-test/answer.mjs) and the build
// (scripts/build-learner.mjs). Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { checkTyped, norm, editDistance } from '../../tools/learner-test/answer.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '..', '..');
const forms = new Set(['ho', 'hai', 'ha', 'non', 'fame', 'nonna', 'nona', 'italiano', 'italiana']);

test('answer: normalising ignores case, punctuation and curly apostrophes', () => {
  assert.equal(norm('  Un po’ di latte, per favore! '), "un po' di latte per favore");
  assert.equal(checkTyped('un americano per lei va bene subito', { it: 'Un americano per Lei? Va bene. Subito!' }).result, 'exact');
  assert.equal(checkTyped('   ', { it: 'Ciao!' }).grade, 'empty');
});

test('answer: "also accepted" and the item\'s own common errors come first', () => {
  const item = {
    it: 'Lei è italiano?', accept: ['È italiano?'],
    common_errors: [{ it: 'Lei e italiano?', result: 'accent-meaning', feedback: 'è = är' }, { it: 'Sei italiano?', result: 'hard' }],
  };
  assert.equal(checkTyped('è italiano', item).result, 'accepted-variant');
  const ce = checkTyped('Lei e italiano?', item);
  assert.deepEqual([ce.result, ce.grade, ce.error.feedback], ['accent-meaning', 'almost', 'è = är']);
  assert.equal(checkTyped('Sei italiano?', item).grade, 'almost');
});

test('answer: accents follow architecture §5 (never wrong; e/è is Hard, perche is Good)', () => {
  assert.deepEqual(checkTyped('Chi e?', { it: 'Chi è?' }), { result: 'accent-meaning', grade: 'almost' });
  assert.deepEqual(checkTyped('Perche?', { it: 'Perché?' }), { result: 'accent-mild', grade: 'ok' });
  assert.deepEqual(checkTyped('Perchè?', { it: 'Perché?' }), { result: 'accent-mild', grade: 'ok' });   // wrong direction = mild
});

test('answer: single vs double consonant is "almost", a one-key typo is forgiven, a real other form is wrong', () => {
  assert.equal(checkTyped('La nona!', { it: 'La nonna!' }, forms).result, 'double');
  assert.equal(checkTyped('Buongiorpo, signora!', { it: 'Buongiorno, signora!' }, forms).result, 'typo');
  assert.equal(checkTyped('Buongiorno, signroa!', { it: 'Buongiorno, signora!' }, forms).result, 'typo');   // swapped letters
  assert.equal(checkTyped('No, non ha fame.', { it: 'No, non ho fame.' }, forms).result, 'wrong');         // ha is a real form
  assert.equal(checkTyped('Mio nonno è italiana.', { it: 'Mio nonno è italiano.' }, forms).result, 'wrong');
  assert.equal(checkTyped('Ciao, Lucaa! Come stai?', { it: 'Ciao, Luca! Come stai?' }, forms).result, 'typo');  // doubled vowel: a typo
  assert.equal(checkTyped('Cho è?', { it: 'Chi è?' }, forms).result, 'wrong');                                   // 3-letter word: no typo slack
  assert.equal(editDistance('signora', 'signroa'), 1);
});

test('build: the real content compiles, every gloss key exists, every dictation has its sentence', () => {
  const out = mkdtempSync(join(tmpdir(), 'hippo-learner-'));
  try {
    const r = spawnSync(process.execPath, [join(repo, 'scripts', 'build-learner.mjs'), '--out', join(out, 'learner')], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    for (const f of ['index.html', 'app.js', 'answer.mjs', 'style.css', 'content.json']) assert.ok(existsSync(join(out, 'learner', f)), f);
    const d = JSON.parse(readFileSync(join(out, 'learner', 'content.json'), 'utf8'));
    assert.ok(d.lessons.length >= 1);
    for (const L of d.lessons) {
      for (const ch of L.chapters) for (const l of ch.lines) for (const p of l.parts ?? []) if (p.g) assert.ok(d.glossary[p.g], `${l.id}: gloss ${p.g}`);
      for (const e of L.exercises) {
        if (e.type === 'dictation') assert.ok(e.it, `${e.id}: dictation without a sentence`);
        if (e.type === 'choice' || e.type === 'gap') assert.equal(e.options.filter(o => o.correct).length, 1, `${e.id}: exactly one correct option`);
      }
    }
    assert.doesNotMatch(r.stdout + r.stderr, /can't show yet/);   // no exercise type the view can't show
    assert.doesNotMatch(r.stdout + r.stderr, /has part/);          // every grammar block's part exists
    // a grammar point in parts: every part has blocks, so each chapter's grammar step has something to show
    for (const L of d.lessons) for (const g of L.grammar) if (g.parts.length > 1)
      for (let p = 1; p <= g.parts.length; p++) assert.ok(g.blocks.some(b => b.part === p), `${g.id}: part ${p} is empty`);
    const L3 = d.lessons.find(L => L.id === 'L003');
    if (L3) assert.equal(L3.grammar[0].parts.length, 2, 'L003 grammar is split in two parts (Edvard, 2026-12-08)');
  } finally { rmSync(out, { recursive: true, force: true }); }
});

test('build: a broken content file stops the build with exit 2, names the file, and keeps the old build', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'hippo-learner-'));
  try {
    mkdirSync(join(tmp, 'content', 'lessons'), { recursive: true });
    writeFileSync(join(tmp, 'content', 'lessons', 'L001.yaml'), 'id: L001\nchapters: [unclosed\n');
    const out = join(tmp, 'learner');
    mkdirSync(out); writeFileSync(join(out, 'content.json'), '{"old":true}');
    const r = spawnSync(process.execPath, [join(repo, 'scripts', 'build-learner.mjs'), '--root', tmp, '--out', out], { encoding: 'utf8' });
    assert.equal(r.status, 2);
    assert.match(r.stderr, /L001\.yaml/);
    assert.equal(readFileSync(join(out, 'content.json'), 'utf8'), '{"old":true}');
  } finally { rmSync(tmp, { recursive: true, force: true }); }
});
