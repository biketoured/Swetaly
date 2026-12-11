// Tests for scripts/lib/prompts.mjs: the Swedish prompt must not show the Italian answer (C1).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from '../build-app-content.mjs';
import { leaks, wordPrompt } from '../lib/prompts.mjs';

const p = (it, forms, sv, prompt, warn) => wordPrompt({ id: 'w-x', it, forms, prompt }, sv, warn);

test('prompts: the answer is cut from brackets and between semicolons', () => {
  assert.equal(p('basta!', ['basta'], 'nog!, det räcker! (*basta, grazie* = nej tack)'), 'nog!, det räcker!');
  assert.equal(p('più', ['più'], 'mer (*più latte* = mer mjölk); plus (*tre più cinque*); *non… più* = inte… längre'), 'mer; plus');
  assert.equal(p('caffè', ['caffè'], 'kaffet; espresson'), 'kaffet; espresson');
  assert.equal(p('come sta?', ['come sta'], 'hur mår du? (till någon du säger *Lei* till)'), 'hur mår du? (till någon du säger *Lei* till)');
});

test('prompts: prompt: in the dictionary wins; false = never asked; a leftover answer warns', () => {
  assert.equal(p('te', ['te'], 'dig (*con te*)', 'dig (efter preposition)'), 'dig (efter preposition)');
  assert.equal(p('ah', ['ah'], 'ah', false), null);
  const w = []; p('il', ['il'], 'bestämd artikel: *il vino*', undefined, m => w.push(m));
  assert.match(w[0], /w-x: nothing is left/);
  const w2 = []; p('te', ['te'], 'dig', 'dig (*con te*)', m => w2.push(m));
  assert.match(w2[0], /shows the answer/);
});

test('prompts: no word in the real dictionary shows its own answer', () => {
  const { data } = build();
  for (const w of Object.values(data.words)) {
    const shown = w.prompt === undefined ? w.sv : w.prompt;
    if (shown !== null) assert.ok(shown && !leaks(shown, [w.it, ...w.forms]), `${w.id}: "${shown}"`);
  }
});
