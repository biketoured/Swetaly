// The map's rules (engine/storymap.ts) on a small made-up story map.
import type { Content, StoryMap } from '../content/types';
import type { LearnerState } from './state';
import { chapterCount, groupBy, journeyOf, visitsOf } from './storymap';

const map: StoryMap = {
  places: {
    a: { name: 'A', x: 10, y: 10, region: 5 }, b: { name: 'B', x: 20, y: 10, region: 5 }, c: { name: 'C', x: 30, y: 40, region: 8 },
    s: { name: 'S', x: 900, y: 100, abroad: true }, g: { name: 'G', x: 1, y: 1, region: 3 },
  },
  stories: [
    { id: 'one', name: 'Ett', letter: 'E', goal: { place: 'g', from: 'L002' }, visits: [{ lesson: 'L001', chapter: null, place: 'a' }, { lesson: 'L002', chapter: null, place: 'a' }, { lesson: 'L003', chapter: 1, place: 'b' }, { lesson: 'L004', chapter: null, place: 'a' }] },
    { id: 'two', name: 'Två', letter: 'T', visits: [{ lesson: 'L003', chapter: 1, place: 'b' }, { lesson: 'L003', chapter: 2, place: 'c' }] },
    { id: 'swe', name: 'Tre', letter: 'S', visits: [{ lesson: 'L001', chapter: null, place: 's' }, { lesson: 'L004', chapter: null, place: 'c' }] },
  ],
};
const lesson = (id: string) => ({ id, chapters: [{}, {}] });
const content = { map, lessons: ['L001', 'L002', 'L003', 'L004'].map(lesson) } as unknown as Content;
const after = (...ids: string[]) => ({ lessons: new Map(ids.map(id => [id, { finished: true }])) }) as unknown as LearnerState;
const of = (state: LearnerState, id: string) => visitsOf(content, state).filter(v => v.story.id === id);

test('nothing is painted before a lesson is finished, or without a map in the content', () => {
  expect(visitsOf(content, after())).toEqual([]);
  expect(visitsOf({ ...content, map: null }, after('L001'))).toEqual([]);
  const started = { lessons: new Map([['L001', { finished: false }]]) } as unknown as LearnerState;
  expect(visitsOf(content, started)).toEqual([]);
});

test('finished lessons paint their regions; Sweden is its own area', () => {
  expect(groupBy(visitsOf(content, after('L001')), v => v.area).map(([a]) => a)).toEqual([5, 'se']);
  expect(new Set(visitsOf(content, after('L001', 'L003')).map(v => v.area))).toEqual(new Set([5, 8, 'se']));
});

test('a chapter two people share counts once; a visit without a chapter counts the whole lesson', () => {
  const vs = visitsOf(content, after('L001', 'L002', 'L003'));
  expect(chapterCount(content, vs.filter(v => v.key === 'b'))).toBe(1);
  expect(chapterCount(content, vs.filter(v => v.key === 'a'))).toBe(4);
});

test('a journey: the same place twice in a row is one stop, and going back counts again', () => {
  const st = after('L001', 'L002', 'L003', 'L004');
  expect(journeyOf(content, st, of(st, 'one'))!.way.map(p => p.name)).toEqual(['A', 'B', 'A']);
});

test('the goal shows once the learner has read about it, and only until the person is there', () => {
  let st = after('L001');
  expect(journeyOf(content, st, of(st, 'one'))!.goal).toBeNull();
  st = after('L001', 'L002');
  expect(journeyOf(content, st, of(st, 'one'))!.goal?.name).toBe('G');
  const there = { ...content, map: { ...map, stories: [{ ...map.stories[0]!, goal: { place: 'b', from: 'L001' } }] } } as Content;
  st = after('L001', 'L003');
  expect(journeyOf(there, st, visitsOf(there, st))!.goal).toBeNull();
});

test('a story that moved from Sweden to Italy shows only the Italian stops, and no journey without a visit', () => {
  let st = after('L001');
  expect(journeyOf(content, st, of(st, 'swe'))!.way.map(p => p.name)).toEqual(['S']);
  st = after('L001', 'L004');
  expect(journeyOf(content, st, of(st, 'swe'))!.way.map(p => p.name)).toEqual(['C']);
  expect(journeyOf(content, st, [])).toBeNull();
});
