// Tests for scripts/lib/prompts.mjs: the Swedish prompt must not show the Greek answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from '../build-app-content.mjs';
import { leaks, wordPrompt } from '../lib/prompts.mjs';
import { MINI } from './mini.mjs';

const p = (it, forms, sv, prompt, warn) => wordPrompt({ id: 'w-x', it, forms, prompt }, sv, warn);

test('prompts: the answer is cut from brackets and between semicolons', () => {
  assert.equal(p('ευχαριστώ', ['ευχαριστώ'], 'tack! (*ευχαριστώ πολύ* = tack så mycket)'), 'tack!');
  assert.equal(p('πιο', ['πιο'], 'mer; *πιο καλό* = bättre'), 'mer');
  assert.equal(p('το νερό', ['νερό'], 'vattnet; ett glas vatten'), 'vattnet; ett glas vatten');
  assert.equal(p('τι κάνεις;', ['τι κάνεις'], 'hur mår du? (till en vän; annars *εσείς*)'), 'hur mår du? (till en vän; annars *εσείς*)');
});

test('prompts: prompt: in the dictionary wins; false = never asked; a leftover answer warns', () => {
  assert.equal(p('σε', ['σε'], 'i (*σε ταξί*)', 'i, på (ett litet ord)'), 'i, på (ett litet ord)');
  assert.equal(p('α', ['α'], 'a', false), null);
  const w = []; p('ο', ['ο'], 'bestämd artikel: *ο καφές*', undefined, m => w.push(m));
  assert.match(w[0], /w-x: nothing is left/);
  const w2 = []; p('με', ['με'], 'med', 'med (*με γάλα*)', m => w2.push(m));
  assert.match(w2[0], /shows the answer/);
});

for (const [name, root] of [['the test course', MINI], ['the real course', undefined]]) test(`prompts: no word in ${name} shows its own answer`, () => {
  for (const w of Object.values(build(root).data.words)) {
    const shown = w.prompt === undefined ? w.sv : w.prompt;
    if (shown !== null) assert.ok(shown && !leaks(shown, [w.it, ...w.forms]), `${w.id}: "${shown}"`);
  }
});
