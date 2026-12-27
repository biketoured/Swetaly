import { describe, expect, it } from 'vitest';
import { content } from '../testContent';
import type { AppEvent } from './events';
import { replay } from './state';
import { chapterCount, groupBy, journeyOf, visitsOf } from './storymap';

const after = (...ids: string[]) => replay(ids.map((lessonId, i): AppEvent => ({ id: `f${i}`, ts: 1000 + i, type: 'lesson-finish', lessonId, practice: false, firstTryRight: 1, firstTryChecked: 1, minutes: 5 })), content);
const names = (ps: { name: string }[]) => ps.map(p => p.name);

describe('the story map', () => {
  it('shows only finished lessons, story by story', () => {
    expect(visitsOf(content, after())).toEqual([]);
    const v = visitsOf(content, after('E004', 'L001'));
    expect(v.map(x => [x.story.id, x.lesson, x.place.name, x.place.region])).toEqual([['serifos', 'L001', 'Πειραιάς', 1], ['olympos', 'E004', 'Λιτόχωρο', 9]]);
    expect(groupBy(v, x => x.place.region).map(([r]) => r)).toEqual([1, 9]);
  });
  it('counts chapters by place', () => {
    const chapters = (id: string) => content.lessons.find(l => l.id === id)!.chapters.length;
    expect(chapterCount(content, visitsOf(content, after('L001', 'L002')))).toBe(chapters('L001') + chapters('L002'));
  });
  it('a journey: the same place twice in a row is one stop; the goal stays until they get there', () => {
    const s = after('L001', 'L002', 'L003'), mine = visitsOf(content, s).filter(v => v.story.id === 'serifos'), trip = journeyOf(content, s, mine)!;
    expect(names(trip.way)).toEqual(['Πειραιάς', 'Σέριφος']);
    expect(trip.goal?.name).toBe('Σαντορίνη');
    expect(journeyOf(content, s, [])).toBeNull();
  });
});
