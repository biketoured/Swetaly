import { describe, expect, it } from 'vitest';
import type { AppEvent } from './events';
import { learningDay, ovenDays, pickPizza, pizzasLeft, shelf, waitingPizza } from './pizza';

/** local time: month 0-based, as Date takes it */
const at = (d: number, h: number, m = 0) => new Date(2026, 11, d, h, m).getTime();
let n = 0;
const finish = (ts: number): AppEvent => ({ id: `f${n++}`, ts, type: 'lesson-finish', lessonId: 'L001', practice: false, firstTryRight: 1, firstTryChecked: 1, minutes: 5 });
const uttal = (ts: number): AppEvent => ({ id: `u${n++}`, ts, type: 'uttal', lessonId: 'U01', score: 90, words: [] });
const pizza = (ts: number, pizzaId: string, oven: number, hot = true): AppEvent => ({ id: `p${n++}`, ts, type: 'pizza', pizzaId, hot, oven });

describe('learning days', () => {
  it('start at 04:00 local time', () => {
    expect(learningDay(at(10, 3, 59))).toBe(learningDay(at(9, 12)));
    expect(learningDay(at(10, 4))).toBe(learningDay(at(9, 12)) + 1);
    expect(learningDay(at(10, 23, 59))).toBe(learningDay(at(10, 4)));
  });
  it('count a finished lesson, a replay and an Uttal lesson as lighting the oven, once per day', () => {
    const days = ovenDays([finish(at(9, 10)), finish(at(9, 20)), uttal(at(11, 8)), finish(at(12, 2))]);
    expect(days).toEqual([learningDay(at(9, 10)), learningDay(at(11, 8))]);   // 02:00 on the 12th is still the 11th
  });
});

describe('the waiting pizza', () => {
  it('waits from 04:00 the next learning day, hot that day', () => {
    const log = [finish(at(9, 21))];
    expect(waitingPizza(log, at(9, 23))).toBeNull();
    expect(waitingPizza(log, at(10, 3, 30))).toBeNull();
    expect(waitingPizza(log, at(10, 4))).toEqual({ oven: learningDay(at(9, 21)), hot: true });
    expect(waitingPizza(log, at(10, 23, 59))?.hot).toBe(true);
  });
  it('is cold when collected a day or more later', () => {
    expect(waitingPizza([finish(at(9, 21))], at(11, 9))).toEqual({ oven: learningDay(at(9, 21)), hot: false });
    expect(waitingPizza([finish(at(9, 21))], at(20, 9))?.hot).toBe(false);
  });
  it('is gone once taken out, until the oven is lit again', () => {
    const day9 = learningDay(at(9, 21));
    const log = [finish(at(9, 21)), pizza(at(10, 8), 'margherita', day9)];
    expect(waitingPizza(log, at(10, 9))).toBeNull();
    expect(waitingPizza(log, at(14, 9))).toBeNull();
    log.push(finish(at(10, 9)));
    expect(waitingPizza(log, at(11, 5))).toEqual({ oven: learningDay(at(10, 9)), hot: true });
  });
  it('is one pizza when several oven days were not collected, hot if the newest was yesterday', () => {
    const log = [finish(at(9, 21)), finish(at(10, 21)), finish(at(11, 21))];
    expect(waitingPizza(log, at(12, 8))).toEqual({ oven: learningDay(at(11, 21)), hot: true });
    log.push(pizza(at(12, 8), 'diavola', learningDay(at(11, 21))));
    expect(waitingPizza(log, at(12, 9))).toBeNull();   // the older oven days don't give more pizzas
  });
  it('a lesson finished today does not bake today', () => {
    const day9 = learningDay(at(9, 21));
    const log = [finish(at(9, 21)), pizza(at(10, 8), 'margherita', day9), finish(at(10, 9))];
    expect(waitingPizza(log, at(10, 22))).toBeNull();
  });
});

describe('picking and the shelf', () => {
  it('picks only pizzas not yet collected, and none when all are', () => {
    expect(pickPizza(['a', 'b', 'c'], ['a', 'c'], () => 0.99)).toBe('b');
    expect(pickPizza(['a', 'b', 'c'], [], () => 0)).toBe('a');
    expect(pickPizza(['a', 'b', 'c'], [], () => 0.999)).toBe('c');
    expect(pickPizza(['a'], ['a'])).toBeNull();
  });
  it('keeps the order taken out, and a pizza once', () => {
    const log = [pizza(at(12, 8), 'b', 1), pizza(at(10, 8), 'a', 0, false), pizza(at(13, 8), 'b', 2)];
    expect(shelf(log).map(e => [e.pizzaId, e.hot])).toEqual([['a', false], ['b', true]]);
    expect(pizzasLeft(['a', 'b'], log)).toBe(false);
    expect(pizzasLeft(['a', 'b', 'c'], log)).toBe(true);
  });
});
