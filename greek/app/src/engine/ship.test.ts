import { describe, expect, it } from 'vitest';
import type { AppEvent } from './events';
import { learningDay } from './day';
import { arrival, dojoAnswers, nextIsland, reached, voyageOf, windDays, windToday } from './ship';

/** local time, December 2026 */
const at = (d: number, h: number, m = 0) => new Date(2026, 11, d, h, m).getTime();
const route = ['kea', 'kythnos', 'serifos', 'sifnos'];
let n = 0;
const id = (p: string) => `${p}${String(n++).padStart(4, '0')}`;
const finish = (ts: number): AppEvent => ({ id: id('f'), ts, type: 'lesson-finish', lessonId: 'L001', practice: false, firstTryRight: 1, firstTryChecked: 1, minutes: 5 });
const uttal = (ts: number): AppEvent => ({ id: id('u'), ts, type: 'uttal', lessonId: 'U01', score: 90, words: [] });
const dojo = (ts: number, count: number): AppEvent[] => Array.from({ length: count }, (_, i): AppEvent => {
  const b = { id: id('d'), ts: ts + i };                                      // all three dojos, and every kind of answer
  return i % 4 === 0 ? { ...b, type: 'answer', wordId: 'w', card: 'recognise', rating: 1, source: 'self', where: 'dojo' }
    : i % 4 === 1 ? { ...b, type: 'dont-know', wordId: 'w', card: 'produce', where: 'dojo' }
    : i % 4 === 2 ? { ...b, type: 'grammar', pointId: 'p', drillId: 'x', grade: 'wrong', where: 'dojo' } : { ...b, type: 'known', wordId: 'w' };
});
const island = (ts: number, islandId: string, wind: number, fair = true): AppEvent => ({ id: id('i'), ts, type: 'island', islandId, wind, fair });

describe('wind', () => {
  it('comes with a finished lesson, a replay and an Uttal lesson, once per learning day', () => {
    expect(windDays([finish(at(9, 10)), finish(at(9, 20)), uttal(at(11, 8)), finish(at(12, 2))])).toEqual([learningDay(at(9, 10)), learningDay(at(11, 8))]);   // 02:00 on the 12th is still the 11th
  });
  it('comes with ten answers in the dojos on one learning day, not nine, and not ten over two days', () => {
    expect(windDays(dojo(at(9, 10), 9))).toEqual([]);
    expect(windDays([...dojo(at(9, 10), 6), ...dojo(at(10, 2), 4)])).toEqual([learningDay(at(9, 10))]);
    expect(windDays([...dojo(at(9, 10), 6), ...dojo(at(10, 5), 6)])).toEqual([]);
    expect(arrival(dojo(at(9, 10), 10), route, at(10, 8))).toMatchObject({ islandId: 'kea', fair: true });
  });
  it('an undone dojo answer and an answer in a lesson do not count', () => {
    const ten = dojo(at(9, 10), 10), undo: AppEvent = { id: id('x'), ts: at(9, 11), type: 'undo', target: ten[0].id };
    expect(windDays([...ten, undo])).toEqual([]);
    expect(dojoAnswers([...ten, undo, ...dojo(at(9, 12), 1)], at(9, 13))).toBe(10);
    const inLesson = Array.from({ length: 12 }, (): AppEvent => ({ id: id('l'), ts: at(9, 9), type: 'answer', wordId: 'w', card: 'recognise', rating: 3, source: 'self', where: 'review' }));
    expect(windDays(inLesson)).toEqual([]);
  });
});

describe('the next island', () => {
  it('is reached from 04:00 the next learning day, in a fair wind that day', () => {
    const log = [finish(at(9, 21))], wind = learningDay(at(9, 21));
    expect(arrival(log, route, at(9, 23))).toBeNull();
    expect(arrival(log, route, at(10, 3, 59))).toBeNull();
    expect(arrival(log, route, at(10, 4))).toEqual({ islandId: 'kea', wind, fair: true });
    expect(arrival(log, route, at(10, 23, 59))?.fair).toBe(true);
  });
  it('is reached with the current when he comes later, however late', () => {
    expect(arrival([finish(at(9, 21))], route, at(11, 9))).toMatchObject({ islandId: 'kea', fair: false });
    expect(arrival([finish(at(9, 21))], route, at(30, 9))).toMatchObject({ islandId: 'kea', fair: false });
  });
  it('comes once per wind: several days not collected give one island', () => {
    const log = [finish(at(9, 21)), finish(at(10, 21)), finish(at(11, 21))];
    expect(arrival(log, route, at(12, 8))).toEqual({ islandId: 'kea', wind: learningDay(at(11, 21)), fair: true });
    log.push(island(at(12, 8), 'kea', learningDay(at(11, 21))));
    expect(arrival(log, route, at(12, 9))).toBeNull();
    expect(arrival(log, route, at(20, 9))).toBeNull();
    log.push(finish(at(12, 9)));
    expect(arrival(log, route, at(12, 22))).toBeNull();                       // today's wind is for tomorrow
    expect(arrival(log, route, at(13, 5))).toMatchObject({ islandId: 'kythnos', fair: true });
  });
  it('follows the route, and the voyage ends at the last island', () => {
    const log = route.map((x, i) => island(at(10 + i, 8), x, 100 + i));
    expect(nextIsland(log.slice(0, 2), route)).toBe('serifos');
    expect(nextIsland(log, route)).toBeNull();
    expect(arrival([...log, finish(at(20, 9))], route, at(21, 9))).toBeNull();
    expect(windToday([...log, finish(at(20, 9))], route, at(20, 9))).toBeNull();
    expect(voyageOf([...log, finish(at(20, 9))], route)).toMatchObject({ here: 'sifnos', next: null, sailing: false });
  });
});

describe('the log', () => {
  it('counts an island once, in the order reached, and ignores one that is no longer on the route', () => {
    const log = [island(at(12, 8), 'kythnos', 3), island(at(10, 8), 'kea', 1, false), island(at(13, 8), 'kea', 4), island(at(14, 8), 'atlantis', 5)];
    expect(reached(log, route).map(e => [e.islandId, e.fair])).toEqual([['kea', false], ['kythnos', true]]);
    expect(voyageOf(log, route)).toMatchObject({ here: 'kythnos', next: 'serifos' });
  });
  it('a changed route never moves the ship back or gives an island twice', () => {
    const log = [island(at(10, 8), 'kea', 1), island(at(11, 8), 'serifos', 2)];
    expect(nextIsland(log, ['milos', 'kea', 'serifos', 'kythnos'])).toBe('milos');
    expect(voyageOf(log, ['milos', 'kea', 'serifos', 'kythnos']).here).toBe('serifos');
  });
});

describe('the ship under way', () => {
  const day9 = learningDay(at(9, 8));
  it('lies in the first harbour until a lesson, then sails', () => {
    expect(voyageOf([], route)).toEqual({ log: [], here: null, next: 'kea', sailing: false });
    expect(voyageOf([finish(at(9, 8))], route)).toMatchObject({ here: null, next: 'kea', sailing: true });
    expect(voyageOf([finish(at(9, 8)), island(at(10, 8), 'kea', day9)], route)).toMatchObject({ here: 'kea', next: 'kythnos', sailing: false });
  });
  it('the lesson end names tomorrow\'s island', () => {
    const log = [finish(at(9, 8))];
    expect(windToday(log, route, at(9, 8))).toEqual({ to: 'kea', already: false });
    log.push(finish(at(9, 9)));
    expect(windToday(log, route, at(9, 9))).toEqual({ to: 'kea', already: true });
    log.push(finish(at(10, 1)));                                              // 01:00: still the same learning day
    expect(windToday(log, route, at(10, 1))).toEqual({ to: 'kea', already: true });
  });
  it('ten dojo answers and a lesson on one day are one wind', () => {
    const ten = dojo(at(9, 8), 10);
    expect(windToday(ten, route, at(9, 9))).toEqual({ to: 'kea', already: false });
    expect(windToday([...ten, finish(at(9, 10))], route, at(9, 10))).toEqual({ to: 'kea', already: true });
    expect(windToday([...dojo(at(9, 8), 9), finish(at(9, 10))], route, at(9, 10))).toEqual({ to: 'kea', already: false });
  });
  it('an island still waiting from yesterday comes first', () => {
    const log = [finish(at(9, 8)), finish(at(10, 9))];                        // a lesson opened directly, before the main page was seen
    expect(windToday(log, route, at(10, 9))).toEqual({ to: 'kythnos', already: false });
    expect(arrival(log, route, at(10, 9))).toMatchObject({ islandId: 'kea', fair: true });
  });
});
