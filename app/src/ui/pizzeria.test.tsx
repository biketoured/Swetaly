// The pizza collection on screen (Edvard, 2026-12-22): the Pizzeria tile, the welcome when a pizza comes out of the
// oven (hot the day after a lesson, cold later), the Pizzeria page with the latest pizzas and the numbers, all
// pizzas with empty places, and the card. On the real content.json and an in-memory store.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import type { Content } from '../content/types';
import type { AppEvent } from '../engine/events';
import { memoryStore, type Store } from '../storage/db';
import { App } from './App';
import { TOPPING_KINDS } from './pizzaArt';
import { learningDay } from '../engine/pizza';

const content = JSON.parse(readFileSync(join(__dirname, '../../public/content.json'), 'utf8')) as Content;
const DAY = 86_400_000;
let n = 0;
const finish = (ts: number): AppEvent => ({ id: `f${n++}`, ts, type: 'lesson-finish', lessonId: 'L001', practice: false, firstTryRight: 9, firstTryChecked: 10, minutes: 12 });
/** a pizza taken out at ts, from the oven lit the day before */
const pizza = (ts: number, pizzaId: string, hot: boolean): AppEvent => ({ id: `p${n++}`, ts, type: 'pizza', pizzaId, hot, oven: learningDay(ts) - 1 });
/** noon today, local time: far from the 04:00 day boundary whenever the test runs */
const noon = () => { const d = new Date(); d.setHours(12, 0, 0, 0); return d.getTime(); };

async function start(store: Store, hash = '#/', now = noon) {
  location.hash = hash;
  const r = render(<App content={content} store={store} now={now} />);
  await waitFor(() => expect(document.querySelector('main') && !screen.queryByText('Laddar …')).toBeTruthy());
  return r;
}
const click = async (el: Element) => { await act(async () => { fireEvent.click(el); }); };
const pizzasIn = async (store: Store) => (await store.all()).filter(e => e.type === 'pizza');

beforeEach(() => { location.hash = '#/'; });

test('content.json has the collection, and every topping it asks for can be drawn', () => {
  expect(content.pizzas?.length).toBeGreaterThanOrEqual(100);
  const unknown = content.pizzas!.flatMap(p => p.draw.toppings.map(t => t[0])).filter(k => !TOPPING_KINDS.has(k));
  expect(unknown).toEqual([]);
});

test('a lesson yesterday: the main page takes a hot pizza out of the oven, once', async () => {
  const store = memoryStore();
  await store.save([finish(noon() - DAY)]);
  await start(store);
  await waitFor(() => expect(screen.getByRole('dialog')).toBeTruthy());
  expect(screen.getByRole('heading', { name: 'Nybakad i dag' })).toBeTruthy();
  expect(document.querySelector('.pizzawelcome .steam')).toBeTruthy();
  const got = await pizzasIn(store);
  expect(got).toHaveLength(1);
  expect(got[0]).toMatchObject({ hot: true });
  expect(content.pizzas!.some(p => p.id === (got[0] as { pizzaId: string }).pizzaId)).toBe(true);
  await click(screen.getByRole('button', { name: 'Ställ på hyllan' }));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(await pizzasIn(store)).toHaveLength(1);
});

test('a lesson three days ago: the pizza comes out cold, without steam', async () => {
  const store = memoryStore();
  await store.save([finish(noon() - 3 * DAY)]);
  await start(store);
  await waitFor(() => expect(screen.getByRole('heading', { name: 'Pizzan väntade på dig' })).toBeTruthy());
  expect(document.querySelector('.pizzawelcome .steam')).toBeNull();
  expect((await pizzasIn(store))[0]).toMatchObject({ hot: false });
});

test('a lesson today: no pizza yet', async () => {
  const store = memoryStore();
  await store.save([finish(noon() - 3600_000)]);
  await start(store);
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(await pizzasIn(store)).toHaveLength(0);
});

test('the Pizzeria tile opens the page: the latest three, newest first, the numbers, and all pizzas with empty places', async () => {
  const [a, b, c, d] = content.pizzas!;
  const store = memoryStore();
  await store.save([finish(noon() - 5 * DAY), pizza(noon() - 4 * DAY, a.id, true), pizza(noon() - 3 * DAY, b.id, false), pizza(noon() - 2 * DAY, c.id, true), pizza(noon() - DAY, d.id, true)]);
  await start(store);
  const tiles = [...document.querySelectorAll('.tile .tile-label')].map(x => x.textContent);
  expect(tiles[tiles.length - 1]).toBe('Pizzeria');
  await click(screen.getByRole('button', { name: /Pizzeria/ }));
  expect(location.hash).toBe('#/pizzeria');
  const latest = [...document.querySelectorAll('.shelf .slot small')].map(x => x.textContent);
  expect(latest).toEqual([d.name, c.name, b.name]);
  expect(document.querySelectorAll('.shelf .steam')).toHaveLength(2);   // d and c were hot, b cold
  const counts = document.querySelector('.stats p')!.textContent;
  expect(counts).toContain('Klara lektioner: 1');                       // L001, from the finish event
  expect(counts).toContain('Minuter i lektioner: 12');
  expect(document.querySelector('.stats .web')).toBeTruthy();
  await click(screen.getByRole('button', { name: `Alla pizzor · 4 av ${content.pizzas!.length}` }));
  expect(location.hash).toBe('#/pizzeria/alla');
  expect(document.querySelectorAll('.shelf .slot')).toHaveLength(content.pizzas!.length);
  expect(document.querySelectorAll('.shelf .slot.empty')).toHaveLength(content.pizzas!.length - 4);
});

test('a tap on a pizza opens its card: origin, ingredients it – sv, the fact marked utkast, when it was collected', async () => {
  const p = content.pizzas!.find(x => x.id === 'margherita')!;
  const store = memoryStore();
  await store.save([pizza(noon() - DAY, p.id, true)]);
  await start(store, '#/pizzeria');
  await click(screen.getByRole('button', { name: `${p.name}, nybakad` }));
  const card = screen.getByRole('dialog');
  expect(card.querySelector('h2')!.textContent).toBe(p.name);
  expect(card.textContent).toContain('italiensk pizza');
  expect([...card.querySelectorAll('.ing li')].map(li => li.textContent)).toEqual(p.ing.map(i => `${i.it} – ${i.sv}`));
  expect(card.textContent).toContain(p.fact);
  expect(card.querySelector('.draftmark')?.textContent).toBe(p.draft ? 'utkast' : undefined);
  expect(card.querySelector('.got')!.textContent).toMatch(/^Hämtad nybakad /);
  await click(screen.getByRole('button', { name: 'Stäng' }));
  expect(screen.queryByRole('dialog')).toBeNull();
});

test('a finished lesson says the oven is lit; once every pizza is collected it says nothing', async () => {
  const { AppProvider } = await import('./AppContext');
  const { OvenLine } = await import('./PizzeriaScreen');
  const show = async (store: Store) => {
    const r = render(<AppProvider content={content} store={store} now={noon}><OvenLine /></AppProvider>);
    await waitFor(() => expect(screen.queryByText('Laddar …')).toBeNull());
    const text = document.querySelector('.ovenline')?.textContent ?? null;
    r.unmount();
    return text;
  };
  expect(await show(memoryStore())).toBe('Ugnen är tänd. I morgon väntar en nybakad pizza.');
  const full = memoryStore();
  await full.save(content.pizzas!.map((p, i) => pizza(noon() - (i + 1) * DAY, p.id, true)));
  expect(await show(full)).toBeNull();
});
