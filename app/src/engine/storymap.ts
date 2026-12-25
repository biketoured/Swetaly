// The map's rules (Edvard, 2026-12-25): what the painted map of Italy shows, from the lessons the learner has finished.
//   - a region gets its colour once a finished lesson took place there;
//   - each place counts its chapters (two people in the same chapter count once);
//   - one person's journey: the stops in story order, the latest last, and where they are heading.
// Places come from content/map/stories.json. Nothing here writes to the log.
import type { Content, MapPlace, MapStory } from '../content/types';
import type { LearnerState } from './state';

/** A region's id, or 'se' for the small Sweden box. */
export type Area = number | 'se';
export interface Visit { story: MapStory; lesson: string; chapter: number | null; key: string; place: MapPlace; area: Area }

/** Every visit in the lessons the learner has finished, story by story, in story order. */
export function visitsOf(content: Content, state: LearnerState): Visit[] {
  const map = content.map;
  if (!map) return [];
  return map.stories.flatMap(story => story.visits
    .filter(v => state.lessons.get(v.lesson)?.finished && map.places[v.place])
    .map(v => {
      const place = map.places[v.place]!;
      return { story, lesson: v.lesson, chapter: v.chapter, key: v.place, place, area: place.abroad ? 'se' as const : place.region! };
    }));
}

/** Groups in the order of first appearance. */
export function groupBy<T, K>(list: T[], key: (x: T) => K): [K, T[]][] {
  const m = new Map<K, T[]>();
  for (const x of list) { const k = key(x), g = m.get(k); if (g) g.push(x); else m.set(k, [x]); }
  return [...m];
}

/** How many chapters take place in these visits; a chapter shared by two people counts once. */
export function chapterCount(content: Content, visits: Visit[]): number {
  const all = new Set<string>();
  for (const v of visits) {
    if (v.chapter) all.add(`${v.lesson}.${v.chapter}`);
    else (content.lessons.find(l => l.id === v.lesson)?.chapters ?? []).forEach((_, i) => all.add(`${v.lesson}.${i + 1}`));
  }
  return all.size;
}

export interface Journey {
  /** the stops, the same place twice in a row counted once; only Italy, or only Sweden: the side the story is on now */
  way: MapPlace[];
  /** where they are heading, once the learner has read about it and until they get there */
  goal: MapPlace | null;
}

export function journeyOf(content: Content, state: LearnerState, visits: Visit[]): Journey | null {
  const last = visits.at(-1);
  if (!last || !content.map) return null;
  const way = visits.filter((v, i) => v.key !== visits[i - 1]?.key && !v.place.abroad === !last.place.abroad).map(v => v.place);
  const g = last.story.goal, goal = g && state.lessons.get(g.from)?.finished ? content.map.places[g.place] ?? null : null;
  return { way, goal: goal && !visits.some(v => v.place === goal) ? goal : null };
}
