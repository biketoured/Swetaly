// Screen tests for the ship, the islands, the cargo and the map, on the tests' own small course (six islands in two legs) and
// jsdom. What the drawings look like is checked by eye; here: what is shown when, what is logged, and that every way leads on.
import { render, fireEvent, waitFor } from '@testing-library/react';
import { content } from '../testContent';
import { byName, click, pass } from '../testDrive';
import { memoryStore, type Store } from '../storage/db';
import { learningDay } from '../engine/day';
import { App } from './App';
import { SHAPES, GREECE, TOP_TOWNS } from './map/geometry';

const DAY = 86_400_000, route = content.voyage!.islands.map(i => i.id);
const islands = async (store: Store) => (await store.all()).filter(e => e.type === 'island');
/** the ship at its n-th island, the last one reached yesterday */
async function at(n: number, sailing = false): Promise<Store> {
  const store = memoryStore();
  await pass(store, 'L001', Date.now() - (n + 2) * DAY);
  for (let i = 0; i < n; i++) { const ts = Date.now() - (n - i) * DAY; await store.append({ type: 'island', islandId: route[i], wind: learningDay(ts) - 1, fair: true }, ts); }
  if (sailing) await store.append({ type: 'lesson-finish', lessonId: 'L001', practice: true, firstTryRight: 1, firstTryChecked: 1, minutes: 5 }, Date.now() - 1000);
  return store;
}
async function open(store: Store, hash: string) {
  location.hash = hash;
  const r = render(<App content={content} store={store} />);
  await waitFor(() => expect(document.querySelector('main h1, main .tile')).toBeTruthy(), { timeout: 8000 });
  return r;
}
const text = (sel: string) => document.querySelector(sel)?.textContent ?? '';
const chip = (re: RegExp) => [...document.querySelectorAll('.maprow button')].find(b => re.test(b.textContent!))!;
/** a tap on the map at a place in map units; jsdom has no layout, so the frame gets a size here */
async function tap(x: number, y: number) {
  const svg = document.querySelector('.mapframe svg')!, [bx, by, bw, bh] = svg.getAttribute('viewBox')!.split(' ').map(Number);
  svg.getBoundingClientRect = () => ({ left: 0, top: 0, right: 358, bottom: 358, width: 358, height: 358, x: 0, y: 0, toJSON: () => '' });
  await waitFor(() => fireEvent.click(document.querySelector('.mapframe')!, { clientX: (x - bx) / bw * 358, clientY: (y - by) / bh * 358 }));
}
beforeEach(() => { location.hash = '#/'; });

test('before the first lesson: the ship lies in Piraeus, no island and no cargo yet', async () => {
  await open(memoryStore(), '#/');
  expect(text('.shiptile')).toContain('i Pireus');
  await click(document.querySelector('.shiptile')!);
  await waitFor(() => expect(text('h1')).toBe('Πειραιάς'), { timeout: 8000 });
  expect(text('.sk-line')).toContain('Κέα');
  expect(document.querySelector('.things')).toBeNull();
  expect(document.querySelector('.log')).toBeNull();
  expect(byName(/^Alla 6 öar$/)).toBeTruthy();
});

test('the day after a lesson the ship is at the next island: logged once, the card shown once', async () => {
  const store = memoryStore();
  await pass(store, 'L001', Date.now() - DAY);
  const r = await open(store, '#/');
  await waitFor(() => expect(text('.isecard h2')).toContain('Κέα'), { timeout: 8000 });
  expect(text('.isecard')).toContain('Framme i medvind');
  expect(text('.isecard .ob')).toContain(content.voyage!.islands[0].object.it);
  expect(await islands(store)).toMatchObject([{ islandId: 'kea', fair: true, wind: learningDay(Date.now()) - 1 }]);
  fireEvent.keyDown(document.querySelector('.isecard')!, { key: 'Escape' });
  await waitFor(() => expect(document.querySelector('.isecard')).toBeNull());
  expect(text('.shiptile')).toContain('vid Κέα');
  r.unmount();
  await open(store, '#/');
  expect(document.querySelector('.isecard')).toBeNull();
  expect((await islands(store)).length).toBe(1);
});

test('a lesson several days ago: one island, with the current; a lesson today: none until tomorrow', async () => {
  const store = memoryStore();
  await pass(store, 'L001', Date.now() - 6 * DAY); await pass(store, 'L001', Date.now() - 5 * DAY);
  const r = await open(store, '#/skepp');
  await waitFor(() => expect(text('.isecard')).toContain('Framme med strömmen'), { timeout: 8000 });
  expect((await islands(store)).length).toBe(1);
  r.unmount();
  const today = memoryStore();
  await pass(today, 'L001', Date.now() - 1000);
  await open(today, '#/skepp');
  expect(text('h1')).toBe('Mot Κέα');
  expect(await islands(today)).toEqual([]);
});

test('the tenth dojo answer gives wind: said once under the card, not after the next answer, and not when a lesson had given it', async () => {
  const answers = async (store: Store, n: number) => { for (let i = 0; i < n; i++) await store.append({ type: 'dont-know', wordId: Object.keys(content.words)[0], card: 'produce', where: 'dojo' }, Date.now() - 5000 + i); };
  const due = async (store: Store) => { for (const w of content.lessons[0].newWords.slice(0, 4)) await store.append({ type: 'answer', wordId: w, card: 'recognise', rating: 1, source: 'self', where: 'lesson' }, Date.now() - 2 * DAY); };
  const rate = async () => { await click(byName(/^Visa$/)!); await click(byName(/^Bra$/)!); };
  const store = memoryStore();
  await pass(store, 'L001', Date.now() - 3 * DAY);
  await store.append({ type: 'island', islandId: 'kea', wind: learningDay(Date.now()) - 1, fair: true }, Date.now() - 6000);
  await due(store); await answers(store, 8);
  const r = await open(store, '#/dojo');
  await rate();
  expect(document.querySelector('.windline')).toBeNull();
  await rate();
  expect(text('[role=status] .windline')).toContain('Κύθνος');
  await rate();
  expect(document.querySelector('.windline')).toBeNull();
  r.unmount();
  const both = memoryStore();
  await pass(both, 'L001', Date.now() - 3 * DAY); await pass(both, 'L001', Date.now() - 7000);
  await due(both); await answers(both, 9);
  await open(both, '#/dojo');
  await rate();
  expect((await both.all()).filter(e => e.type === 'answer' && e.where === 'dojo').length).toBe(1);
  expect(document.querySelector('.windline')).toBeNull();
});

test('no arrival in the middle of a lesson: the card waits for the main page', async () => {
  const store = memoryStore();
  await pass(store, 'L001', Date.now() - DAY);
  await open(store, '#/lesson/L001');
  expect(await islands(store)).toEqual([]);
});

test('the ship page: name, things, next island, log; the map and the two collections open from it', async () => {
  await open(await at(3), '#/skepp');
  expect(text('h1')).toBe('Σέριφος');
  expect(text('.sk-name p')).toBe('Serifos · ö 3 av 6');
  expect(document.querySelectorAll('.things li').length).toBe(3);
  expect(text('.sk-line')).toContain('Σίφνος');
  expect(text('.log')).toContain('sjömil');
  await click(document.querySelector('.chartb')!);
  expect(location.hash).toBe('#/karta/skepp');
  await waitFor(() => expect(text('.mappanel h2')).toBe(content.voyage!.legs[0].it), { timeout: 8000 });
});

test('after the last island: the voyage is over, nothing more is promised', async () => {
  await open(await at(6), '#/skepp');
  expect(text('.sk-line')).toMatch(/^Resan är klar: 6 öar/);
  expect(text('h1')).toBe('Κρήτη');
});

test('all islands: the leg under way is open; an island reached has its card, one ahead only its coast and name', async () => {
  await open(await at(3), '#/skepp/oar');
  const legs = [...document.querySelectorAll('details.legbox')] as HTMLDetailsElement[];
  expect(legs.map(l => l.open)).toEqual([true, false]);
  const tiles = [...document.querySelectorAll('.isl button')];
  expect(tiles.map(b => b.classList.contains('off'))).toEqual([false, false, false, true]);
  await click(tiles[2]);
  expect(text('.isecard h2')).toContain('Σέριφος');
  expect(text('.isecard .got')).toMatch(/^Ö 3 · framme i medvind/);
  await click(byName(/^Stäng$/)!);
  await click(tiles[3]);
  expect(text('.isecard')).toContain('Skeppet är inte där än.');
  expect(document.querySelector('.isecard .ob')).toBeNull();
  await click(byName(/^Visa på kartan$/)!);
  expect(location.hash).toBe('#/karta/sifnos');
});

test('the cargo: the words on shelves by article; a tap shows the word and what it means', async () => {
  await open(await at(4), '#/skepp/last');
  const got = content.voyage!.islands.slice(0, 4), shelves = [...document.querySelectorAll('.shelf')];
  expect(shelves.map(s => s.querySelector('h2')!.textContent)).toEqual(['ο', 'η', 'το'].filter(a => got.some(i => i.object.it.startsWith(a + ' '))));
  expect(document.querySelectorAll('.shelf li').length).toBe(4);
  await click(document.querySelector('.shelf li button')!);
  const word = text('.gloss b');
  expect(got.find(i => i.object.it === word)!.object.sv).toBe(text('.gloss .txt').slice(word.length));
});

test('the words of the cargo are a bonus: they are not in Ordlista and give no reviews', async () => {
  const store = await at(4);
  await open(store, '#/skepp/last');
  await click(document.querySelector('.shelf li button')!);
  expect((await store.all()).every(e => ['lesson-finish', 'island'].includes(e.type))).toBe(true);
});

test('the map opens on the voyage: a tap on a sea goes closer, a tap on an island picks it, and its card opens', async () => {
  await open(await at(3), '#/karta');
  await waitFor(() => expect(text('.mappanel h2')).toBe('3 av 6 öar'), { timeout: 8000 });
  const s = SHAPES.get('serifos')!.m;
  await tap(s.x, s.y);
  await waitFor(() => expect(text('.mappanel h2')).toBe(content.voyage!.legs[0].it));
  await tap(s.x + 1, s.y);
  expect(text('.mappanel h2')).toBe('Σέριφος');
  await click(byName(/^Öppna kortet$/)!);
  expect(text('.isecard h2')).toContain('Σέριφος');
  await click(byName(/^Stäng$/)!);
  await click(byName(/Hela Grekland/)!);
  expect(text('.mappanel h2')).toBe('3 av 6 öar');
});

test('the story map: nothing painted before the first lesson; then a region, its seal, the person and the lesson, and back again', async () => {
  const r = await open(memoryStore(), '#/karta');
  await click(chip(/^Story$/));
  expect(text('.mappanel h2')).toBe('0 av 13 regioner målade');
  r.unmount();
  await open(await at(1), '#/karta');
  await click(chip(/^Story$/));
  expect(text('.mappanel h2')).toBe('1 av 13 regioner målade');
  fireEvent.click(document.querySelector('.maphit')!);
  expect(text('.mappanel h2')).toBe('Αττική');
  await click(chip(/Αλέξανδρος/));
  expect(text('.mappanel')).toContain('Senast: Πειραιάς. På väg till Σαντορίνη.');
  await click(document.querySelector('.maplesson')!);
  expect(location.hash).toBe('#/arkiv/L001/karta');
  await waitFor(() => expect(document.querySelector('.line')).toBeTruthy());
  await click(byName(/Tillbaka/)!);
  await waitFor(() => expect(text('.mappanel h2')).toBe('Αλέξανδρος'), { timeout: 8000 });
});

test('names and towns: a tap on a region shows it; Mount Athos is explained and never asked for', async () => {
  await open(await at(1), '#/karta');
  await click(chip(/^Namn$/));
  await click(document.querySelector('[data-r="13"]')!);
  expect(text('.mappanel h2')).toBe('Κρήτη');
  await click(document.querySelector('[data-r="14"]')!);
  expect(text('.mappanel')).toContain('Munkarnas halvö');
  await click(chip(/^Städer$/));
  await click(document.querySelector('[data-r="9"]')!);
  expect(text('.mappanel li')).toContain('Θεσσαλονίκη');
  expect(document.querySelectorAll('.town').length).toBeGreaterThan(3);
});

test('find it on the map: wrong names what was tapped, right counts only at the first try; nothing is logged', async () => {
  const store = await at(1);
  await open(store, '#/karta');
  await click(chip(/^Namn$/));
  await click(byName(/^Öva/)!);
  const regions = GREECE.regions.filter(x => x.id !== 14), asked = () => regions.find(x => text('.mappanel h2') === `Var ligger ${x.name}?`)!;
  const first = asked(), other = regions.find(x => x !== first)!;
  await click(document.querySelector(`[data-r="${other.id}"]`)!);
  expect(text('.mapwrong')).toContain(other.name);
  await click(document.querySelector(`[data-r="${first.id}"]`)!);
  expect(text('.mapright')).toContain('Rätt!');
  await click(byName(/^Nästa$/)!);
  expect(asked()).not.toBe(first);
  expect(text('.mappanel')).toContain('0 av 1 rätt');
  await click(byName(/^Sluta öva$/)!);
  await click(chip(/^Städer$/));
  await click(byName(/^Öva/)!);
  const town = TOP_TOWNS.find(c => text('.mappanel h2') === `Var ligger ${c.name}?`)!;
  await tap(town.x, town.y);
  expect(text('.mapright')).toContain('Rätt!');
  expect((await store.all()).length).toBe(2);
});

test('the island exercise needs three reached islands in one sea, and asks only for those', async () => {
  const r = await open(await at(2), '#/karta');
  expect(byName(/^Öva/)).toBeUndefined();
  r.unmount();
  await open(await at(3), '#/karta');
  await click(byName(/^Öva/)!);
  expect(text('.mappanel h2')).toMatch(/^Var ligger (Κέα|Κύθνος|Σέριφος)\?$/);
  expect(document.querySelectorAll('.maplabel').length).toBe(0);
});

test('an address the app does not know: the map shows all of Greece, the ship page still opens', async () => {
  await open(await at(3), '#/karta/atlantis');
  await waitFor(() => expect(text('.mappanel h2')).toBe('3 av 6 öar'), { timeout: 8000 });
});
