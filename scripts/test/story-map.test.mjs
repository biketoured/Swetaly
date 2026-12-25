// Where the stories take place (scripts/lib/story-map.mjs): positions, and what happens when the file is wrong.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { storyMap } from '../lib/story-map.mjs';

const root = new URL('../../', import.meta.url);
const { regions } = JSON.parse(readFileSync(new URL('app/src/ui/map/italy.json', root), 'utf8'));
const chapters = new Map([['L001', 2], ['L002', 2]]);
const places = { roma: { name: 'Roma', at: [41.9, 12.48] }, visby: { name: 'Visby', at: [57.64, 18.29], approx: true } };
const build = (visits, more = {}) => storyMap({ places: { ...places, ...more }, stories: [{ id: 'a', name: 'A', letter: 'A', visits }] }, chapters, regions);

test('a place gets its position and region; Sweden goes to its own box', () => {
  const m = build([['L001', 'roma'], ['L002.1', 'visby'], ['L002.2', 'roma']]);
  assert.deepEqual(m.errors, []); assert.deepEqual(m.missing, []);
  assert.equal(m.places.roma.region, 12);
  assert.deepEqual([m.places.visby.abroad, m.places.visby.approx, m.places.visby.region], [true, true, undefined]);
  assert.deepEqual(m.stories[0].visits[1], { lesson: 'L002', chapter: 1, place: 'visby' });
});
test('a chapter without a place is reported, not an error', () => {
  const m = build([['L001', 'roma'], ['L002.1', 'roma']]);
  assert.deepEqual(m.errors, []); assert.deepEqual(m.missing, ['L002.2']);
});
test('unknown lessons, chapters and places, and a place at sea, are errors and left out', () => {
  const m = build([['L009', 'roma'], ['L001.3', 'roma'], ['L001', 'atlantis'], ['L002', 'roma']], { havet: { name: 'Havet', at: [40, 12] } });
  assert.equal(m.errors.length, 4); assert.equal(m.stories[0].visits.length, 1); assert.equal(m.places.havet, undefined);
});
