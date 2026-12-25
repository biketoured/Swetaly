// The map on screen, on the real content.json and an in-memory store: the tile, the painted regions, a region's places,
// following a person, a lesson opened from the map and back, the towns and names, and the exercise.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen, fireEvent, act, waitFor, within } from '@testing-library/react';
import type { Content } from '../../content/types';
import type { AppEvent } from '../../engine/events';
import { memoryStore } from '../../storage/db';
import { App } from '../App';
import { forgetSpot } from './MapScreen';
import { apart, ITALY, Labeller, SWEDEN, fit, W, H } from './geometry';
import emblems from './emblems.json';

const content = JSON.parse(readFileSync(join(__dirname, '../../../public/content.json'), 'utf8')) as Content;
let n = 0;
const finish = (lessonId: string): AppEvent => ({ id: `m${n++}`, ts: Date.now() - 1000 + n, type: 'lesson-finish', lessonId, practice: false, firstTryRight: 9, firstTryChecked: 10, minutes: 12 });
async function start(lessons: string[], hash = '#/karta') {
  const store = memoryStore();
  await store.save(lessons.map(finish));
  location.hash = hash;
  render(<App content={content} store={store} />);
  await waitFor(() => { if (!document.querySelector(hash === '#/karta' ? '.mapscreen' : 'main.home')) throw new Error('not shown yet'); });
  return store;
}
const click = async (el: Element) => { await act(async () => { fireEvent.click(el); }); };
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const panel = () => document.querySelector('.mappanel') as HTMLElement;
const painted = () => [...document.querySelectorAll('.reg:not(.blank)')].map(e => e.getAttribute('aria-label'));
beforeEach(() => { location.hash = '#/'; forgetSpot(); });

test('the tile on the main page opens the map, all pale before the first lesson', async () => {
  await start([], '#/');
  await waitFor(() => expect(button('Karta')).toBeTruthy());
  await click(button('Karta'));
  await waitFor(() => expect(document.querySelector('.mapscreen')).toBeTruthy());
  expect(document.querySelectorAll('.reg')).toHaveLength(20);
  expect(painted()).toEqual([]);
  expect(panel().textContent).toContain('0 av 20 regioner målade');
  expect(screen.queryByRole('button', { name: 'Alla' })).toBeNull();
});

test('finished lessons paint their regions, and Hotel Amor has Lazio\'s seal', async () => {
  await start(['L001', 'L012', 'L020']);
  expect(painted().sort()).toEqual(['Lazio', 'Veneto']);
  expect(document.querySelectorAll('.seal')).toHaveLength(3);          // the two regions and Sweden
  expect(document.querySelector('.seal use[href="#em-hotel"]')).toBeTruthy();
  expect(document.querySelector('#em-hotel')!.innerHTML.length).toBeGreaterThan(100);
  expect(document.querySelector('.route')).toBeNull();
});

test('a region: its places with their number of chapters, its lessons; a lesson opens and Back returns to the same view', async () => {
  await start(['L001', 'L002']);
  await click(document.querySelector('.reg[aria-label="Veneto"]')!);
  expect([...document.querySelectorAll('.ring text')].map(e => e.textContent)).toEqual(['2', '2']);
  expect(within(panel()).getByRole('heading', { name: 'Veneto' })).toBeTruthy();
  await click(button('Vicenza, 2 kapitel'));
  expect(within(panel()).getByRole('heading', { name: 'Vicenza' })).toBeTruthy();
  await click(within(panel()).getByRole('button', { name: /^L001/ }));
  await waitFor(() => expect(location.hash).toBe('#/arkiv/L001/karta'));
  await waitFor(() => expect(button('Gör om lektionen')).toBeTruthy());
  await click(button(/Tillbaka/));
  await waitFor(() => expect(document.querySelector('.mapscreen')).toBeTruthy());
  expect(within(panel()).getByRole('heading', { name: 'Vicenza' })).toBeTruthy();
  await click(button('Hela Italien'));
  expect(panel().textContent).toContain('1 av 20 regioner målade');
});

test('following a person: one trail of at most four legs, the latest place, the goal; Alla goes back', async () => {
  const all = content.lessons.map(l => l.id);
  await start(all);
  for (const s of content.map!.stories) {
    await click(within(screen.getByRole('group', { name: 'Följ en berättelse' })).getByRole('button', { name: new RegExp(s.name) }));
    expect(document.querySelectorAll('.route').length).toBeLessThanOrEqual(s.loose ? 0 : 5);
    expect(within(panel()).getByRole('heading', { name: s.name })).toBeTruthy();
    expect(within(panel()).getAllByRole('button')).toHaveLength(s.visits.length);
  }
  await click(button(/Axel/));
  expect(panel().textContent).toContain('På väg till Monza.');
  await click(button('Alla'));
  expect(document.querySelector('.route')).toBeNull();
});

test('an unread region says so, and names and towns show without any lesson', async () => {
  await start(['L001']);
  await click(document.querySelector('.reg[aria-label="Sardegna"]')!);
  expect(panel().textContent).toContain('Du har inte läst någon berättelse härifrån ännu.');
  await click(button('Namn'));
  expect(panel().textContent).toContain('Sardinien');
  await click(button('Städer'));
  expect(panel().textContent).toContain('Cagliari');
  expect(document.querySelectorAll('.blank')).toHaveLength(0);
});

test('the exercise: the names disappear, a wrong region is named, the right one lights up; nothing is logged', async () => {
  const store = await start(['L001']);
  const before = (await store.all()).length;
  await click(button('Namn'));
  expect(document.querySelectorAll('.maplabel').length).toBeGreaterThan(10);
  await click(button('Öva: hitta på kartan'));
  expect(document.querySelectorAll('.maplabel')).toHaveLength(0);
  const asked = /Var ligger (.*)\?/.exec(panel().textContent!)![1]!, other = ITALY.regions.find(r => r.name !== asked)!.name;
  await click(document.querySelector(`.reg[aria-label="${other}"]`)!);
  expect(panel().textContent).toContain(`Det där är ${other}. Försök igen.`);
  await click(document.querySelector(`.reg[aria-label="${asked}"]`)!);
  expect(panel().textContent).toContain('Rätt!');
  expect(document.querySelector('.reg.hit')!.getAttribute('aria-label')).toBe(asked);
  await click(button('Nästa'));
  expect(panel().textContent).toContain('0 av 1 rätt på första försöket.');
  await click(button('Sluta öva'));
  expect(document.querySelectorAll('.maplabel').length).toBeGreaterThan(10);
  expect((await store.all()).length).toBe(before);
});

test('the data: 20 regions with emblems, every story place inside the map, labels and dots apart', () => {
  expect(ITALY.regions).toHaveLength(20);
  expect(ITALY.regions.filter(r => !(emblems as Record<string, string>)[r.emblem]).map(r => r.name)).toEqual([]);
  const bad = Object.values(content.map!.places).filter(p => !(p.x > 0 && p.x < W && p.y > 0 && p.y < H) || !!p.region === !!p.abroad);
  expect(bad.map(p => p.name)).toEqual([]);
  const dots = apart([{ x: 5, y: 5 }, { x: 5, y: 5 }, { x: 6, y: 5 }], 10);
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) expect(Math.hypot(dots[i]!.x - dots[j]!.x, dots[i]!.y - dots[j]!.y)).toBeGreaterThan(9.5);
  const L = new Labeller([0, 0, 100, 100], 1, 1);
  expect(L.put({ x: 50, y: 50 }, 'Ett', { sides: 'c' })).toBe(true);
  expect(L.put({ x: 50, y: 50 }, 'Två', { sides: 'c' })).toBe(false);
  expect(SWEDEN[2] / SWEDEN[3]).toBeCloseTo(W / H);
  expect(fit([{ x: 10, y: 10 }], 130, 1.5)[2]).toBe(130);
});
