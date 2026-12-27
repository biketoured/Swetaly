// Tests for the ship's islands (content/islands.yaml, lib/islands.mjs) and for the places of the stories (lib/story-map.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadContent } from '../lib/content.mjs';
import { voyageOut, voyageProblems } from '../lib/islands.mjs';
import { analyse } from '../lib/rules.mjs';
import { regionAt, storyMap } from '../lib/story-map.mjs';
import { px } from '../lib/map-frame.mjs';
import { ROOT } from '../build-app-content.mjs';
import { mini } from './mini.mjs';

const app = f => JSON.parse(readFileSync(join(ROOT, 'app', 'src', 'ui', f), 'utf8'));
const real = loadContent(ROOT).voyage, greece = app('map/greece.json');

test('the real voyage: a hundred islands without problems, from Kea to Ithaca', () => {
  assert.deepEqual(voyageProblems(real), []);
  assert.equal(real.islands.length, 100);
  assert.deepEqual([real.islands[0].id, real.islands[99].id], ['kea', 'ithaki']);
  assert.equal(new Set(real.islands.map(x => x.object.it)).size, 100, 'a hundred different words');
});

test('every island has its portrait, its skyline, its object, its place on the map and its way there', () => {
  const portraits = app('ship/portraits.json'), skylines = app('ship/skylines.json'), objects = app('ship/objects.json');
  for (const { id } of real.islands) {
    assert.ok(portraits[id]?.c && portraits[id].m && portraits[id].km > 0, `${id}: portrait`);
    assert.equal(skylines[id]?.length, 4, `${id}: skyline`);
    assert.ok(objects[id]?.length > 100, `${id}: object`);
    assert.ok(greece.islands[id]?.[0]?.length >= 6, `${id}: shape on the map`);
    assert.ok(id === 'kastellorizo' || greece.legs[id].length >= 4, `${id}: the way there`);
    assert.equal(greece.regions.filter(r => r.islands.includes(id)).length, 1, `${id}: in one region`);
  }
});

test('problems are found and named', () => {
  const broken = change => { const v = structuredClone(mini().voyage); change(v); return voyageProblems(v).join('\n'); };
  assert.equal(broken(() => {}), '');
  assert.match(broken(v => v.islands.pop()), /count: the file has 5 islands and says count: 6/);
  assert.match(broken(v => { v.islands[1].id = 'kea'; }), /kea: is in the list twice/);
  assert.match(broken(v => { v.islands[0].it = 'Κέα'; }), /kea: the name "Κέα" must begin with its article/);
  assert.match(broken(v => { delete v.islands[2].source; }), /serifos: source must list the pages/);
  assert.match(broken(v => { v.islands[2].fact = 'Lang '.repeat(60); }), /serifos: the fact is 300 characters/);
  assert.match(broken(v => { v.islands[2].fact = 'En βάτραχος.'; }), /serifos: the fact has Greek letters outside/);
  assert.match(broken(v => { v.islands[2].fact = 'En *βάτραχος.'; }), /serifos: the fact has an odd number/);
  assert.match(broken(v => { v.islands[2].object.it = 'το λιοντάρι'; }), /serifos: has the same object \(το λιοντάρι\) as kea/);
  assert.match(broken(v => { v.islands[5].leg = 'kyklades-ut'; }), /kriti: is on the leg "kyklades-ut", but the ship has left it already/);
  assert.match(broken(v => { v.islands[0].nm = 0; }), /kea: nm must be a number above 0/);
});

test('the checker blocks a wrong island file and Latin letters in an island\'s name', () => {
  const c = mini();
  c.voyage.islands[0].it = 'η Kέα';   // a Latin K
  c.voyage.islands[1].fact = '';
  const found = analyse(c).findings.filter(f => /islands\.yaml/.test(f.where)).map(f => `${f.level} ${f.rule}: ${f.msg}`).join('\n');
  assert.match(found, /block letters: "Kέα" mixes Greek and Latin letters/);
  assert.match(found, /block islands: kythnos: has no fact/);
});

test('the app gets no sources, and the legs in order', () => {
  const out = voyageOut(real);
  assert.equal(JSON.stringify(out).includes('https://'), false);
  assert.deepEqual(Object.keys(out.islands[0]), ['id', 'it', 'sv', 'leg', 'nm', 'km2', 'top', 'object', 'fact']);
  assert.deepEqual(out.legs.map(l => out.islands.filter(x => x.leg === l.id).length), [13, 5, 20, 12, 8, 19, 7, 5, 11]);
});

test('places fall in the right region, also in a harbour or on an island', () => {
  const at = (la, lo) => regionAt(greece, ...px(la, lo));
  assert.deepEqual([at(37.984, 23.728), at(37.943, 23.640), at(37.143, 24.505), at(40.103, 22.502), at(35.339, 25.144), at(39.62, 19.92)], [1, 1, 12, 9, 13, 5]);
  assert.equal(at(38.5, 25), null, 'open sea');
});

test('stories.json: wrong lessons, places and order are reported, chapters without a place are listed', () => {
  const places = { p: { name: 'Πειραιάς', at: [37.943, 23.640] }, sea: { name: 'Πέλαγος', at: [38.5, 25] } }, lessons = new Map([['L001', 2], ['L002', 1]]);
  const run = (visits, goal) => storyMap({ places, stories: [{ id: 'a', name: 'Α', letter: 'Α', visits, ...(goal ? { goal } : {}) }] }, lessons, greece);
  assert.deepEqual(run([['L001.2', 'p']]).missing, ['L001.1', 'L002.1']);
  assert.match(run([['L009', 'p'], ['L001', 'q'], ['L002', 'p'], ['L001', 'p']], ['x', 'L001']).errors.join('\n'), /"sea" is not on Greek land[\s\S]*L009 does not exist[\s\S]*unknown place "q"[\s\S]*L001 is out of order[\s\S]*goal x, L001 does not exist/);
});

test('the map: 13 regions and Athos, 65 towns, the 20 largest first', () => {
  assert.deepEqual(greece.regions.map(r => r.id), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]);
  assert.equal(greece.regions.filter(r => r.pop).length, 13);
  assert.ok(greece.towns.every((t, i) => !i || t.pop <= greece.towns[i - 1].pop), 'sorted by size');
  for (const t of greece.towns) assert.equal(regionAt(greece, t.x, t.y), t.region, t.name);
  assert.ok(greece.grid.length === 200 && greece.grid.every(row => row.length === 200));
});
