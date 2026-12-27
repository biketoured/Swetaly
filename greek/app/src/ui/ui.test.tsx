// Screen tests on the tests' own small course (testContent.ts), an in-memory store and jsdom: the main menu, locks, a full lesson
// driven by clicks, the dojo, the word screen, and that every UI text key exists in Swedish and English.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen, fireEvent, act, waitFor, within } from '@testing-library/react';
import type { Content } from '../content/types';
import { content } from '../testContent';
import { answer, byName, click, drillOnScreen, drive, openOptions, pass } from '../testDrive';
import { memoryStore, type Store } from '../storage/db';
import { App } from './App';
import { buildSteps } from './LessonRunner';
import sv from '../locales/sv.json';
import en from '../locales/en.json';

function keys(o: object, prefix = ''): string[] {
  return Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`]));
}

test('every UI text key exists in both sv and en, and every key used in the code exists', () => {
  const s = keys(sv), e = keys(en);
  expect(e.sort()).toEqual(s.sort());
  const files: string[] = [];
  const walk = (d: string) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.tsx?$/.test(f) && !/\.test\./.test(f)) files.push(p); } };
  walk(join(__dirname, '..'));
  const used = new Set<string>();
  for (const f of files) for (const m of readFileSync(f, 'utf8').matchAll(/\bt\(\s*['`]([a-zA-Z.]+)(\$\{[^}]+\}[a-zA-Z.]*)?['`]/g)) if (!m[2]) used.add(m[1]);
  const missing = [...used].filter(k => !s.includes(k) && !(s.includes(`${k}_one`) && s.includes(`${k}_other`)));
  expect(missing).toEqual([]);
});

async function start(store: Store = memoryStore(), hash = '#/') {
  location.hash = hash;
  const r = render(<App content={content} store={store} />);
  await waitFor(() => expect(document.querySelector('main') && !screen.queryByText('Laddar …')).toBeTruthy());
  return r;
}

beforeEach(() => { location.hash = '#/'; });

test('the main page: a greeting, the next lesson, the tiles (the ship first); Grammatikbok and Spel are not there yet', async () => {
  await start();
  expect(screen.getByRole('heading', { level: 1 }).textContent).toMatch(/^(Καλημέρα|Γεια σου|Καλησπέρα)$/);
  expect(document.querySelector('.nextlesson')!.textContent).toContain('L001');
  const tiles = [...document.querySelectorAll('.tile')] as HTMLButtonElement[];
  const label = (b: HTMLButtonElement) => b.querySelector('.tile-label')!.textContent!.replace(/\u00ad/g, '');   // soft hyphen in Grammatik-bok
  expect(tiles.map(label)).toEqual(['Skeppet', 'Ordlista', 'Grammatikbok', 'Dojo', 'Arkiv', 'Karta', 'Spel']);
  expect(tiles.filter(b => b.disabled).map(label)).toEqual(['Grammatikbok', 'Spel']);
  expect(document.querySelector('.mainnav')).toBeNull();
});

test('the greeting follows the hour', async () => {
  const { greeting } = await import('./HomeScreen');
  expect([3, 4, 12, 13, 16, 17, 23].map(greeting)).toEqual(['Καλησπέρα', 'Καλημέρα', 'Καλημέρα', 'Γεια σου', 'Γεια σου', 'Καλησπέρα', 'Καλησπέρα']);
});

test('Arkiv lists every lesson by number, E between L; a taken lesson opens its story, the rest is locked', async () => {
  const { byNumber } = await import('./ArkivScreen');
  const ids = ['L005', 'E004', 'L003', 'E007', 'L006'].map(id => ({ id }) as Parameters<typeof byNumber>[0]);
  expect(ids.sort(byNumber).map(l => l.id)).toEqual(['L003', 'E004', 'L005', 'L006', 'E007']);
  const store = memoryStore();
  await pass(store, 'L001');
  await start(store, '#/arkiv');
  const buttons = screen.getAllByRole('button').filter(b => b.classList.contains('lesson')) as HTMLButtonElement[];
  expect(buttons.map(b => b.querySelector('.id')!.textContent)).toEqual(content.lessons.map(l => l.id));
  expect(buttons[0].textContent).toContain('läs igen');
  expect(buttons[1].disabled).toBe(false);                 // L002: open, not taken
  expect(buttons[2].disabled).toBe(true);                  // L003: locked
  await click(buttons[0]);
  const L = content.lessons[0];
  expect(location.hash).toBe('#/arkiv/L001');
  expect(screen.getByText(L.chapters[0].title)).toBeTruthy();
  const itLines = [...L.chapters.flatMap(c => c.lines), ...(L.ending ?? [])].filter(l => l.it);
  expect(document.querySelectorAll('.line').length).toBe(itLines.length);
  expect(byName(/^Gör om lektionen$/)).toBeTruthy();
  expect((await store.all()).length).toBe(1);              // reading logs nothing
});

test('a whole lesson can be done by clicking; a pass opens the next lesson and fills Ordlista', async () => {
  const store = memoryStore();
  await start(store, '#/lesson/L001');
  const L = content.lessons.find(l => l.id === 'L001')!;
  const rightOptions = new Set(L.exercises.flatMap(e => e.options.filter(o => o.correct).map(o => o.it)));
  const typed = new Map(L.exercises.filter(e => e.type === 'translate' || e.type === 'dictation').map(e => [e.id, e.it ?? '']));
  const typedAnswers = [...typed.values()];
  let guard = 0;
  while (!screen.queryByText('Klart!') && guard++ < 400) {
    const opt = screen.queryAllByRole('button').find(b => b.classList.contains('opt') && !(b as HTMLButtonElement).disabled && rightOptions.has(b.textContent ?? ''));
    const input = screen.queryByLabelText('Ditt svar') as HTMLInputElement | null;
    if (opt) { await act(async () => { fireEvent.click(opt); }); continue; }
    if (input && !input.disabled) {
      // try each known typed answer until one is accepted as right (the test doesn't know which exercise this is)
      const prompt = document.querySelector('.prompt')?.textContent ?? '';
      const ex = L.exercises.find(e => e.sv === prompt) ?? L.exercises.find(e => e.type === 'dictation' && typedAnswers.includes(e.it ?? ''));
      fireEvent.change(input, { target: { value: ex?.it ?? typedAnswers[0] } });
      await act(async () => { fireEvent.click(byName(/^Kontrollera$/)!); });
      continue;
    }
    const b = byName(/^(Börja|Fortsätt|Visa|Bra|Jag sa det)$/);
    if (!b) throw new Error('stuck at: ' + document.body.textContent?.slice(0, 300));
    await act(async () => { fireEvent.click(b); });
  }
  expect(screen.getByText('Klart!')).toBeTruthy();
  await waitFor(async () => expect((await store.all()).some(e => e.type === 'lesson-finish')).toBe(true));
  const evs = await store.all();
  const fin = evs.find(e => e.type === 'lesson-finish')!;
  expect(fin).toMatchObject({ lessonId: 'L001', practice: false });
  expect(evs.filter(e => e.type === 'answer').length).toBeGreaterThan(5);
  expect(fin).toMatchObject({ score: 1 });   // every task right at the first try, so the weighted score is 100 %
  // the back of the book: the score, the skills web and the word counts
  const back = screen.getByRole('dialog');
  expect(back.querySelector('.score b')!.textContent).toBe('100');
  expect(back.querySelectorAll('.web .after').length).toBe(1);
  // every new, known and side word of the lesson counts as met; none is known after one day
  const met = L.newWords.length + L.hiddenWords.length;
  await waitFor(() => expect([...back.querySelectorAll('.counts .count b')].map(b => b.textContent)).toEqual([String(met), '0']));
  expect(back.querySelector('.counts')!.textContent).toMatch(/mötta.*kända/);
  expect(back.textContent).not.toMatch(/Inte godkänd/);
  // close the book: back to the main page, where L002 is next now
  await act(async () => { fireEvent.click(within(back).getByRole('button', { name: 'Stäng boken' })); });
  await waitFor(() => expect(document.querySelector('.nextlesson')!.textContent).toContain('L002'));
  // Ordlista lists the lesson's words
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Ordlista' })); });
  expect(await screen.findByText('Kända ord')).toBeTruthy();
  expect(screen.getAllByRole('button').filter(b => b.classList.contains('wordrow')).length).toBeGreaterThanOrEqual(L.newWords.length);
});

test('the dojo reviews a due word; "Kan redan" removes it and the word screen can undo that', async () => {
  const store = memoryStore();
  const w = content.lessons[0].newWords[0];
  await store.append({ type: 'answer', wordId: w, card: 'recognise', rating: 1, source: 'self', where: 'lesson' }, Date.now() - 3600_000);
  await start(store, '#/dojo');
  fireEvent.click(await screen.findByRole('button', { name: 'Visa' }));
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Kan redan' })); });
  expect(await screen.findByText(/Inget att repetera|Klart för nu/)).toBeTruthy();
  expect((await store.all()).some(e => e.type === 'known' && e.wordId === w)).toBe(true);
  // the word screen offers the undo
  await act(async () => { location.hash = `#/word/${w}`; window.dispatchEvent(new HashChangeEvent('hashchange')); });
  await act(async () => { fireEvent.click(await screen.findByRole('button', { name: /Ångra "Kan redan"/ })); });
  expect((await store.all()).some(e => e.type === 'unknown' && e.wordId === w)).toBe(true);
});

test('the dojo can undo card by card back to the first one, and shows the undone card again (2026-12-12)', async () => {
  const store = memoryStore();
  const [a, b] = content.lessons[0].newWords;
  for (const w of [a, b]) await store.append({ type: 'answer', wordId: w, card: 'recognise', rating: 1, source: 'self', where: 'lesson' }, Date.now() - 3600_000);
  await start(store, '#/dojo');
  const shown: string[] = [];   // the Greek of each card, in order
  for (let i = 0; i < 2; i++) {
    shown.push(document.querySelector('.reveal .big')?.textContent ?? '');
    fireEvent.click(await screen.findByRole('button', { name: 'Visa' }));
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Bra' })); });
  }
  const undoBtn = () => screen.queryByRole('button', { name: 'Ångra senaste' });
  await act(async () => { fireEvent.click(undoBtn()!); });
  await act(async () => { fireEvent.click(undoBtn()!); });
  expect(undoBtn()).toBeNull();                                   // nothing left to undo
  const evs = await store.all();
  const dojoAnswers = evs.filter(e => e.type === 'answer' && e.where === 'dojo');
  expect(dojoAnswers).toHaveLength(2);
  expect(evs.filter(e => e.type === 'undo').map(e => e.type === 'undo' && e.target).sort()).toEqual(dojoAnswers.map(e => e.id).sort());
  expect(document.querySelector('.reveal .big')?.textContent).toBe(shown[0]);   // the first card is back
});

/** Shows the card, rates it, and returns its Greek. */
async function rate(name: string) {
  const it = document.querySelector('.reveal .big')?.textContent ?? '';
  fireEvent.click(await screen.findByRole('button', { name: 'Visa' }));
  await act(async () => { fireEvent.click(screen.getByRole('button', { name })); });
  return it;
}

test('three-card rule (2026-12-12): a dojo card answered Igen comes back fourth, after the three locked cards', async () => {
  const store = memoryStore();
  const words = content.lessons[0].newWords.slice(0, 5);
  // all five answered Igen an hour ago, one second apart: learning cards, due now, oldest first
  for (const [i, w] of words.entries()) await store.append({ type: 'answer', wordId: w, card: 'recognise', rating: 1, source: 'self', where: 'lesson' }, Date.now() - 3600_000 + i * 1000);
  await start(store, '#/dojo');
  const shown = [await rate('Igen')];
  for (let i = 0; i < 5; i++) shown.push(await rate('Bra'));
  expect(new Set(shown.slice(0, 5)).size).toBe(5);   // the three locked cards, then the fifth word: already due, so more urgent…
  expect(shown[5]).toBe(shown[0]);                    // …than the card answered Igen (due a minute later), which comes next
});

test('three-card rule: a card falling due cannot jump in front of the three locked cards', async () => {
  const t0 = Date.now();
  let clock = t0;
  const spy = vi.spyOn(Date, 'now').mockImplementation(() => clock);
  try {
    const store = memoryStore();
    const [x, ...reviews] = content.lessons[0].newWords.slice(0, 4);
    for (const w of reviews) await store.append({ type: 'answer', wordId: w, card: 'recognise', rating: 4, source: 'self', where: 'lesson' }, t0 - 9 * 864e5);
    await store.append({ type: 'answer', wordId: x, card: 'recognise', rating: 1, source: 'self', where: 'lesson' }, t0 - 50_000);   // due in ~10 s
    await start(store, '#/dojo');
    const xIt = content.words[x].it;
    const first = await rate('Bra');                 // a due review; behind it: the two other reviews, then x
    expect(first).not.toBe(xIt);
    clock = t0 + 60_000;                             // x is due now and would sort first…
    const next = [await rate('Bra'), await rate('Bra')];
    expect(next).not.toContain(xIt);                 // …but the two locked reviews come first
    expect(await rate('Bra')).toBe(xIt);
  } finally { spy.mockRestore(); }
});

test('three-card rule in a lesson: a new word answered Igen comes back after the next three words', async () => {
  await start(memoryStore(), '#/lesson/L001/vocab');   // opens at the first word card
  const shown = [await rate('Igen')];
  for (let i = 0; i < 4; i++) shown.push(await rate('Bra'));
  expect(new Set(shown.slice(0, 4)).size).toBe(4);
  expect(shown[4]).toBe(shown[0]);
});

test('the learner can change a word\'s note, and reset it to the author\'s', async () => {
  const store = memoryStore();
  const w = Object.values(content.words).find(x => x.notes.length > 0)!;
  await start(store, `#/word/${w.id}`);
  const box = await screen.findByLabelText('Anteckning') as HTMLTextAreaElement;
  expect(box.value).toContain(w.notes[0].text.slice(0, 20));
  fireEvent.change(box, { target: { value: 'Min egen minnesregel' } });
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Spara' })); });
  const notes = (await store.all()).filter(e => e.type === 'note');
  expect(notes.at(-1)).toMatchObject({ wordId: w.id, text: 'Min egen minnesregel' });
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Återställ' })); });
  expect((await store.all()).filter(e => e.type === 'note').at(-1)).toMatchObject({ wordId: w.id, text: null });
});

// ---------- helpers for the tests below (added 2026-12-10, night run) ----------

/** Drives L001 to the first choice/gap exercise that tests a word, and picks a wrong option. */
async function answerWrong(store: Store) {
  const lesson = content.lessons[0];
  await start(store, `#/lesson/${lesson.id}`);
  const right = new Set(lesson.exercises.flatMap(e => e.options.filter(o => o.correct).map(o => o.it)));
  const isTarget = () => {
    const texts = openOptions().map(b => b.textContent ?? '');
    return lesson.exercises.find(e => (e.type === 'choice' || e.type === 'gap') && e.links.length > 0
      && e.options.some(o => !o.correct) && e.options.every(o => texts.includes(o.it)));
  };
  await drive(lesson, () => !!isTarget());
  const ex = isTarget()!;
  const wrong = openOptions().find(b => !right.has(b.textContent ?? '') || b.textContent === ex.options.find(o => !o.correct)!.it)!;
  await click(wrong);
  return ex;
}

test('undo of an answer removes it from the history and shows the exercise again', async () => {
  const store = memoryStore();
  const ex = await answerWrong(store);
  expect(screen.getByText(/Inte riktigt/)).toBeTruthy();
  await click(byName(/^Ångra svaret$/)!);
  const evs = await store.all();
  const answers = evs.filter(e => e.type === 'answer' && e.exerciseId === ex.id);
  expect(answers.length).toBeGreaterThan(0);
  for (const a of answers) expect(evs.some(e => e.type === 'undo' && e.target === a.id)).toBe(true);
  expect(openOptions().length).toBe(ex.options.length);            // the same exercise, ready to answer again
  const { replay } = await import('../engine/state');
  for (const id of ex.links) expect(replay(evs, content).words.get(id)?.recognise ?? null).toBeNull();
});

test('"Jag hade rätt" turns the wrong answer into a right one for FSRS and does not requeue it', async () => {
  const store = memoryStore();
  const ex = await answerWrong(store);
  await click(byName(/^Jag hade rätt$/)!);
  expect(screen.getByText('Noterat: räknas som rätt.')).toBeTruthy();
  const evs = await store.all();
  const a = evs.find(e => e.type === 'answer' && e.exerciseId === ex.id)!;
  expect(a).toMatchObject({ rating: 1 });
  expect(evs.some(e => e.type === 'override' && e.target === a.id)).toBe(true);
  const { replay } = await import('../engine/state');
  expect(replay(evs, content).words.get(ex.links[0])!.recognise!.lapses).toBe(0);
  // finish the lesson: the overridden exercise must not come back as "en gång till"
  let again = false;
  await drive(content.lessons[0], () => { if (screen.queryByText(/en gång till/)) again = true; return !!screen.queryByText('Klart!'); });
  expect(again).toBe(false);
});

test('a replay of a passed lesson is practice: answers are logged but FSRS does not change', async () => {
  const store = memoryStore();
  await pass(store, 'L001');
  await start(store, '#/lesson/L001');
  expect(screen.getByText(/Det här är övning/)).toBeTruthy();
  await drive(content.lessons[0], () => !!screen.queryByText('Klart!'));
  await waitFor(async () => expect((await store.all()).filter(e => e.type === 'lesson-finish').length).toBe(2));
  const evs = await store.all();
  const answers = evs.filter(e => e.type === 'answer');
  expect(answers.length).toBeGreaterThan(0);
  expect(answers.every(e => e.type === 'answer' && e.practice === true)).toBe(true);
  const { replay } = await import('../engine/state');
  expect(replay(evs, content).words.size).toBe(0);
  expect(screen.getByText(/räknades inte in/)).toBeTruthy();
  expect(evs.filter(e => e.type === 'lesson-finish').at(-1)).toMatchObject({ practice: true });
});

test('a known word comes back in the next lesson as a checked production review', async () => {
  const store = memoryStore();
  const wid = content.lessons[0].newWords[0];
  const w = content.words[wid];
  await store.append({ type: 'answer', wordId: wid, card: 'recognise', rating: 3, source: 'self', where: 'lesson' }, Date.now() - 7200_000);
  await store.append({ type: 'known', wordId: wid }, Date.now() - 7200_000);
  await pass(store, 'L001');
  const L2 = content.lessons[1];
  await start(store, `#/lesson/${L2.id}`);
  await drive(L2, () => !!screen.queryByText('Skriv ordet på grekiska'));
  expect(screen.getByText(w.sv)).toBeTruthy();
  fireEvent.change(screen.getByLabelText('Ditt svar'), { target: { value: w.it } });
  await click(byName(/^Kontrollera$/)!);
  expect(screen.getByText(/^Rätt/).closest('.label')?.querySelector('.hd-check')).toBeTruthy();   // the hand-drawn check (2026-12-20)
  const a = (await store.all()).find(e => e.type === 'answer' && e.wordId === wid && e.card === 'produce')!;
  expect(a).toMatchObject({ source: 'auto', where: 'review', rating: 3, practice: false });
  // "Ångra" (Edvard, 2026-12-12): the answer is undone and the same word is asked again
  await click(byName(/^Ångra/)!);
  expect((await store.all()).some(e => e.type === 'undo' && e.target === a.id)).toBe(true);
  expect(screen.getByText('Skriv ordet på grekiska')).toBeTruthy();
  expect((screen.getByLabelText('Ditt svar') as HTMLInputElement).value).toBe('');
});

test('a backup can be imported through Settings; importing it again adds nothing; a foreign file is refused', async () => {
  const { makeBackup } = await import('../storage/backup');
  const other = memoryStore();
  await other.append({ type: 'known', wordId: content.lessons[0].newWords[0] }, 1000);
  await other.append({ type: 'note', wordId: content.lessons[0].newWords[0], text: 'från backupen' }, 2000);
  const text = JSON.stringify(await makeBackup(other, content.version));
  const store = memoryStore();
  await start(store, '#/settings');
  const input = document.querySelector('input[type=file]') as HTMLInputElement;
  const file = new File([text], 'hippolangus-backup.txt', { type: 'text/plain' });
  await act(async () => { fireEvent.change(input, { target: { files: [file] } }); });
  expect(await screen.findByText('Inläst: 2 nya av 2 händelser. Inget togs bort.')).toBeTruthy();
  expect((await store.all()).map(e => e.type)).toEqual(['known', 'note']);
  await act(async () => { fireEvent.change(input, { target: { files: [file] } }); });
  expect(await screen.findByText('Inläst: 0 nya av 2 händelser. Inget togs bort.')).toBeTruthy();
  await act(async () => { fireEvent.change(input, { target: { files: [new File(['{"format":"x"}'], 'x.txt')] } }); });
  expect(await screen.findByText('Filen är inte en Hippolangus-backup.')).toBeTruthy();
});

test('"Lägg till fler ord" in the dojo adds one hidden word of a started lesson, and is blocked with a reason', async () => {
  const L = content.lessons[0];
  const store = memoryStore();
  const yesterday = Date.now() - 864e5;
  await store.append({ type: 'lesson-start', lessonId: L.id, practice: false }, yesterday);
  for (const id of L.newWords) await store.append({ type: 'answer', wordId: id, card: 'recognise', rating: 4, source: 'self', where: 'lesson', lessonId: L.id }, yesterday);
  await start(store, '#/dojo');
  expect(screen.getByText('Inget att repetera just nu.')).toBeTruthy();
  await click(byName(/^Lägg till fler ord$/)!);
  const add = (await store.all()).find(e => e.type === 'add');
  expect(add && add.type === 'add' && L.hiddenWords.includes(add.wordId)).toBe(true);
  const w = content.words[(add as { wordId: string }).wordId];
  expect(screen.getByText(w.it)).toBeTruthy();                       // the added word is shown at once
  // L001 has 2 hidden words and 8 new words: after the second add the list is empty and the button greyed out
  expect(L.hiddenWords.length).toBe(2);
  await click(byName(/^Lägg till fler ord$/)!);
  const adds = (await store.all()).filter(e => e.type === 'add').map(e => (e as { wordId: string }).wordId);
  expect(adds.sort()).toEqual([...L.hiddenWords].sort());
  const btn = screen.getAllByRole('button').find(b => b.textContent === 'Lägg till fler ord') as HTMLButtonElement;
  expect(btn.disabled).toBe(true);
  expect(screen.getByText('Inga fler ord att lägga till just nu. Nästa lektion ger fler.')).toBeTruthy();
});

test('a verb grid blanks 2–3 persons; each typed blank is its own FSRS answer; the grid is right only if all are', async () => {
  // A copy of the content with one grid in L005 (έχω is taught there).
  const c = JSON.parse(JSON.stringify(content)) as Content;
  const L5 = c.lessons.find(l => l.id === 'L005')!;
  const forms = c.words['w-echo'].tables!.present;
  L5.exercises.unshift({
    id: 'L005-grid', type: 'verb-grid', after: L5.chapters[0].id, mode: null, prompt: '', context: '', hint: '', sv: null, it: null,
    accept: [], common_errors: [], options: [], notes: [], correct: forms.join(', '), links: ['w-echo'], card: 'produce', checked: true, et: 60,
    grid: { verb: 'w-echo', infinitive: 'έχω', tense: 'present', tenseName: 'presens', forms, models: [] },
  });
  const store = memoryStore();
  await upTo(store, 'E004');
  location.hash = '#/lesson/L005';
  render(<App content={c} store={store} />);
  await waitFor(() => expect(document.querySelector('main') && !screen.queryByText('Laddar …')).toBeTruthy());
  await drive(L5, () => !!screen.queryByText('Böj verbet'));
  const inputs = screen.getAllByLabelText(/^Formen för /) as HTMLInputElement[];
  expect(inputs.length === 2 || inputs.length === 3).toBe(true);
  const person = (el: HTMLInputElement) => c.persons.indexOf(el.getAttribute('aria-label')!.replace('Formen för ', ''));
  // all right except the last blank
  inputs.forEach((el, i) => fireEvent.change(el, { target: { value: i < inputs.length - 1 ? forms[person(el)] : 'λάθος' } }));
  await click(byName(/^Kontrollera$/)!);
  const evs = await store.all();
  const answers = evs.filter(e => e.type === 'answer' && e.exerciseId === 'L005-grid');
  expect(answers.map(e => e.type === 'answer' && [e.wordId, e.card, e.rating])).toEqual(
    inputs.map((_, i) => ['w-echo', 'produce', i < inputs.length - 1 ? 3 : 1]));
  expect(evs.find(e => e.type === 'exercise' && e.exerciseId === 'L005-grid')).toMatchObject({ grade: 'wrong', attempt: 1 });
  expect(document.querySelectorAll('.vt.grid .hd-check').length).toBe(inputs.length - 1);
  expect(document.querySelectorAll('.vt.grid .hd-cross').length).toBe(1);
});

test('feedback has four colour tiers: exact, forgiven slip, almost, wrong', async () => {
  const { Feedback } = await import('./answering');
  const cls = (grade: 'ok' | 'almost' | 'wrong', result: string) => {
    const r = render(<Feedback grade={grade} result={result} label="x" onNext={() => {}} />);
    const c = r.container.querySelector('.fb')!.className; r.unmount(); return c;
  };
  expect(cls('ok', 'exact')).toBe('fb ok exact');   // exact also gets the green burst (2026-12-12)
  expect(cls('ok', 'accepted-variant')).toBe('fb ok exact');
  expect(cls('ok', 'typo')).toBe('fb ok slip');
  expect(cls('ok', 'accent-mild')).toBe('fb ok slip');
  expect(cls('almost', 'sound')).toBe('fb almost');
  expect(cls('wrong', 'wrong')).toBe('fb wrong');
});

test('Greek words marked *…* in notes render as styled Greek; the style follows Settings', async () => {
  const { Rich } = await import('./parts');
  const r = render(<p><Rich text="Till en vän: *γεια σου*. Till flera: *γεια σας*. Utan stjärnor: vanlig text." /></p>);
  const marked = [...r.container.querySelectorAll('b.itw')];
  expect(marked.map(b => [b.textContent, b.getAttribute('lang')])).toEqual([['γεια σου', 'el'], ['γεια σας', 'el']]);
  expect(r.container.textContent).toBe('Till en vän: γεια σου. Till flera: γεια σας. Utan stjärnor: vanlig text.');
  r.unmount();
  const store = memoryStore();
  await start(store, '#/settings');
  expect(document.documentElement.dataset.itstyle).toBe('italic');
  await act(async () => { fireEvent.change(screen.getByLabelText('Grekiska ord i förklaringar'), { target: { value: 'blue' } }); });
  expect(document.documentElement.dataset.itstyle).toBe('blue');
  expect(await store.get('settings')).toMatchObject({ itStyle: 'blue' });
  // the underline of the lesson's words: blue by default, the accent on request (Edvard, 2026-12-12)
  expect(document.documentElement.dataset.wordline).toBe('blue');
  await act(async () => { fireEvent.change(screen.getByLabelText(/Understrykning av lektionens ord/), { target: { value: 'accent' } }); });
  expect(document.documentElement.dataset.wordline).toBe('accent');
  expect(await store.get('settings')).toMatchObject({ wordLine: 'accent' });
  // the colour theme: the Aegean by default; sea or mountain, light or dark
  expect(document.documentElement.dataset.theme).toBe('aigaio');
  const themeSelect = screen.getByLabelText('Färgtema') as HTMLSelectElement;
  expect([...themeSelect.options].map(o => o.value)).toEqual(['aigaio', 'olympos', 'aigaio-night', 'olympos-night']);
  await act(async () => { fireEvent.change(themeSelect, { target: { value: 'olympos-night' } }); });
  expect(document.documentElement.dataset.theme).toBe('olympos-night');
  expect(await store.get('settings')).toMatchObject({ theme: 'olympos-night' });
});

test('feedback with *…* marks shows styled Greek, never literal asterisks', async () => {
  const { Feedback } = await import('./answering');
  const r = render(<Feedback grade="wrong" label="Inte riktigt" answer="είμαι" feedback="*Είμαι* = jag är. Till en vän: *είσαι*." onNext={() => {}} />);
  expect([...r.container.querySelectorAll('b.itw')].map(b => b.textContent)).toEqual(['Είμαι', 'είσαι']);
  expect(r.container.textContent).not.toContain('*');
  r.unmount();
});

// ---------- the grammar dojo (2026-12-11) ----------
const DRILL = /Skriv rätt form av verbet|Välj rätt (artikel|form|preposition)/;
const upTo = async (store: Store, id: string) => {
  for (const l of content.lessons) { await pass(store, l.id); if (l.id === id) return; }
};
/** Answers the question on the screen; the blank's line and the Swedish identify the drill. */
async function answerDrill(right: boolean) {
  const d = drillOnScreen(content)!;
  expect(d).toBeTruthy();
  await answer(d, right);
  return d;
}

test('the grammar dojo stays closed until lessons are passed', async () => {
  await start(memoryStore(), '#/grammar');
  expect(screen.getByText(/öppnar när du har klarat/)).toBeTruthy();
});

test('the grammar dojo: a whole round with one miss is logged, ends, and comes back tomorrow', async () => {
  const store = memoryStore();
  await upTo(store, 'L005');
  await start(store);
  await click(byName(/^Dojo/)!);
  expect(document.querySelector('.tile') ?? null).toBeNull();
  await click(byName(/^Grammatik/)!);
  await screen.findByText(DRILL);
  let asked = 0;
  const first = await answerDrill(false);
  expect(screen.getByText(/kommer tillbaka i morgon/)).toBeTruthy();
  await click(byName(/^Fortsätt$/)!); asked++;
  while (document.querySelector('.gapline') && asked < 60) { await answerDrill(true); await click(byName(/^Fortsätt$/)!); asked++; }
  expect(screen.getByText(/Klart för nu/)).toBeTruthy();
  const evs = (await store.all()).filter(e => e.type === 'grammar');
  expect(evs.length).toBe(asked);
  expect(evs[0]).toMatchObject({ pointId: first.point, grade: 'wrong', where: 'dojo' });
  const { replay } = await import('../engine/state');
  const { duePoints } = await import('../engine/grammar');
  const s = replay(await store.all(), content);
  expect(duePoints(content, s, Date.now())).toEqual([]);
  expect(duePoints(content, s, Date.now() + 864e5)).toContain(first.point);
});

test('the grammar dojo asks prepositions with four buttons once L006 is passed', async () => {
  const store = memoryStore();
  await upTo(store, 'L006');
  await start(store, '#/grammar');
  for (let i = 0; i < 40 && !screen.queryByText(/Välj rätt preposition/); i++) { await answerDrill(true); await click(byName(/^Fortsätt$/)!); }
  expect(openOptions().map(b => b.textContent)).toEqual(['σε', 'από', 'για', 'με']);
  const d = await answerDrill(false);
  expect(d.kind).toBe('preposition');
  expect(document.querySelector('.fb.wrong .answer')!.textContent).toContain(d.full);
});

test('the grammar dojo has no "Ångra" (Edvard, 2026-12-12); "Jag hade rätt" stays', async () => {
  const store = memoryStore();
  await upTo(store, 'L005');
  await start(store, '#/grammar');
  await answerDrill(false);
  expect(screen.queryByText(/kommer tillbaka i morgon/)).toBeTruthy();   // the feedback is showing
  expect(byName(/^Ångra/)).toBeUndefined();
  expect(byName(/^Jag hade rätt$/)).toBeTruthy();
});

test('a regular lesson asks two grammar questions from earlier lessons', async () => {
  const store = memoryStore();
  await upTo(store, 'L006');
  await start(store, '#/lesson/L007');
  const l7 = content.lessons.find(l => l.id === 'L007')!;
  const isDrill = () => !!screen.queryByText(DRILL);
  let n = 0;
  for (let guard = 0; guard < 8 && !screen.queryByText('Klart!'); guard++) {
    await drive(l7, () => isDrill() || !!screen.queryByText('Klart!'));
    if (isDrill()) { n++; await answerDrill(true); await click(byName(/^Fortsätt$/)!); }
  }
  expect(n).toBe(2);
  expect((await store.all()).filter(e => e.type === 'grammar')).toMatchObject([{ where: 'review', lessonId: 'L007' }, { where: 'review', lessonId: 'L007' }]);
});

// ---------- fixes before the test weekend (2026-12-11) ----------
/** Recognised right three times over two weeks, so it has reached the writing dojo. */
const recognised = async (store: Store, wordId: string) => {
  for (const d of [15, 13, 1]) await store.append({ type: 'answer', wordId, card: 'recognise', rating: 3, source: 'self', where: 'dojo' }, Date.now() - d * 864e5);
};

test('the writing dojo: the Swedish never shows the answer; a wrong word comes back until it is right', async () => {
  const store = memoryStore();
  await recognised(store, 'w-efcharisto');
  await start(store);
  await click(byName(/^Dojo/)!);
  await click(byName(/^Skriva/)!);
  expect(document.querySelector('.prompt')!.textContent).toBe('tack');
  const type = async (text: string) => {
    fireEvent.change(screen.getByLabelText('Ditt svar'), { target: { value: text } });
    await click(byName(/^Kontrollera$/)!);
  };
  await type('efcharisto');                                     // the Latin keyboard: told to switch, nothing graded
  expect(screen.getByText(/latinska bokstäver/)).toBeTruthy();
  expect((await store.all()).filter(e => e.type === 'answer' && e.card === 'produce')).toEqual([]);
  await type('λάθος');
  expect(byName(/^Ångra/)).toBeUndefined();                     // no "Ångra" in the writing dojo (Edvard, 2026-12-12)
  await click(byName(/^Fortsätt$/)!);
  expect(document.querySelector('.prompt')!.textContent).toBe('tack');
  await type('ευχαριστώ');
  await click(byName(/^Fortsätt$/)!);
  expect(screen.getByText(/Du har skrivit 1 ord i dag/)).toBeTruthy();
  expect((await store.all()).filter(e => e.type === 'answer' && e.card === 'produce')).toMatchObject([{ rating: 1, where: 'dojo' }, { rating: 3, where: 'dojo' }]);
});

test('an answer that cannot be saved: a warning on screen, the lesson goes on, and it is saved later, once', async () => {
  const real = memoryStore();
  await recognised(real, 'w-efcharisto');
  let broken = true;
  const store: Store = { ...real, save: async es => { if (broken) throw new Error('disk full'); await real.save(es); } };
  const quiet = vi.spyOn(console, 'warn').mockImplementation(() => {});
  await start(store, '#/write');
  expect(screen.queryByRole('alert')).toBeNull();
  fireEvent.change(screen.getByLabelText('Ditt svar'), { target: { value: 'ευχαριστώ' } });
  await click(byName(/^Kontrollera$/)!);
  expect(screen.getByRole('alert').textContent).toMatch(/inte sparade än \(1\)/);
  expect((await real.all()).length).toBe(3);
  await click(byName(/^Fortsätt$/)!);                                              // the app still works
  expect(screen.getByText(/Du har skrivit 1 ord i dag/)).toBeTruthy();
  await click(byName(/^Försök igen$/)!);
  expect(screen.getByRole('alert')).toBeTruthy();                                  // still broken, still warned
  broken = false;
  await click(byName(/^Försök igen$/)!);
  expect(screen.queryByRole('alert')).toBeNull();
  expect((await real.all()).filter(e => e.type === 'answer' && e.card === 'produce').length).toBe(1);
  quiet.mockRestore();
});

test('a lesson has no read-all button; each line has its own', async () => {
  await start(memoryStore(), '#/lesson/L001');
  await click(byName(/^Börja$/)!);
  expect(byName(/Läs upp hela/)).toBeUndefined();
  expect(document.querySelectorAll('.line .play').length).toBe(content.lessons[0].chapters[0].lines.filter(l => l.it).length);
});

test('story layout (2026-12-14): ornament, "Κεφάλαιο 1" and the title; each line reads name (the play button), Greek, then sv', async () => {
  await start(memoryStore(), '#/lesson/L001');
  await click(byName(/^Börja$/)!);
  const ch = content.lessons[0].chapters[0];
  expect(document.querySelector('.ornament svg.emblem')).not.toBeNull();
  expect(document.querySelector('.chapno')!.textContent).toBe('Κεφάλαιο 1');
  expect(document.querySelector('h2.chaptitle')!.textContent).toBe(ch.title);
  const first = ch.lines.find(l => l.it)!;
  const parts = [...document.querySelector(`#line-${first.id}`)!.children].map(e => e.className);
  expect(parts).toEqual(['who speak play', 'txt', 'btns']);
  const who = document.querySelector(`#line-${first.id} .who`)!;
  expect(who.tagName).toBe('BUTTON');
  expect(who.getAttribute('aria-label')).toContain(first.who);
  expect(document.querySelector(`#line-${first.id} .btns`)!.textContent).toBe('sv');
  // narration sits in the same grid, across the whole width (style.css), not inside a line
  expect(document.querySelectorAll('.story > .action')).toHaveLength(ch.lines.filter(l => l.action).length);
});

// ---------- the clue (C6, 2026-12-11) ----------
test('the clue: grey letters in the empty field, gone while typing; the right answer then counts as Svårt', async () => {
  const store = memoryStore();
  await recognised(store, 'w-efcharisto');
  await start(store, '#/write');
  const field = () => document.querySelector('.typed .clue');
  const input = () => screen.getByLabelText('Ditt svar');
  expect(field()).toBeNull();
  await click(byName(/^Ledtråd$/)!);
  expect(field()!.textContent).toMatch(/^ε____/);
  await click(byName(/^Ledtråd$/)!);
  expect(field()!.textContent).toMatch(/^ευχα____/);
  expect(byName(/^Ledtråd$/)).toBeUndefined();                       // no more clues
  fireEvent.change(input(), { target: { value: 'ε' } });
  expect(field()!.classList.contains('off')).toBe(true);
  fireEvent.change(input(), { target: { value: '' } });
  expect(field()!.classList.contains('off')).toBe(false);
  fireEvent.change(input(), { target: { value: 'ευχαριστώ' } });
  await click(byName(/^Kontrollera$/)!);
  expect(screen.getByText(/Rätt, med ledtråd/)).toBeTruthy();
  expect(byName(/Jag hade rätt/)).toBeUndefined();
  expect((await store.all()).filter(e => e.type === 'answer' && e.card === 'produce')).toMatchObject([{ rating: 2, hint: 2, result: 'hint' }]);
});

test('a clue asked for with text in the field is shown below it until the next letter; the text stays', async () => {
  const store = memoryStore();
  await recognised(store, 'w-efcharisto');
  await start(store, '#/write');
  const input = () => screen.getByLabelText('Ditt svar') as HTMLInputElement;
  fireEvent.change(input(), { target: { value: 'κ' } });
  await click(byName(/^Ledtråd$/)!);
  expect(input().value).toBe('κ');
  expect(document.querySelector('p.clue')!.textContent).toMatch(/^ε____/);
  fireEvent.change(input(), { target: { value: 'κα' } });
  expect(document.querySelector('p.clue')).toBeNull();
});

test('a note table renders headings, row headings and marked Greek words in cells', async () => {
  const { NoteBox } = await import('./parts');
  const L = content.lessons.find(l => l.id === 'L001')!;
  const n = [...L.specials, ...L.chapters.flatMap(c => c.notes)].find(x => x.id === 'p-ch')!;
  const r = render(<NoteBox n={n} />);
  const table = r.container.querySelector('table.notetable')!;
  expect(table.querySelectorAll('thead th').length).toBe(3);
  expect([...table.querySelectorAll('tbody th[scope=row]')].map(th => th.textContent)).toEqual(['Γ', 'Χ']);
  expect([...table.querySelectorAll('td b.itw')].map(b => b.textContent)).toContain('γεια σου');
  expect(table.textContent).not.toContain('*');
  expect(table.querySelector('caption')?.textContent).toMatch(/^Tumregel/);
  r.unmount();
});

test('tapping a marked Greek word says it; endings and word-list rows are not tappable', async () => {
  const spoken: string[] = [];
  vi.stubGlobal('SpeechSynthesisUtterance', class { text: string; lang = ''; rate = 1; voice = null; onend = null; onerror = null; constructor(t: string) { this.text = t; } });
  vi.stubGlobal('speechSynthesis', { speak: (u: { text: string }) => spoken.push(u.text), cancel: () => {}, getVoices: () => [] });
  const { Rich, sayable } = await import('./parts');
  const r = render(<p><Rich text="Verb på *-ω*: *με λένε*. Bokstaven *χ*. *Σπαγγέτι*!" /></p>);
  const say = [...r.container.querySelectorAll('b.itw.say')];
  expect(say.map(b => b.textContent)).toEqual(['με λένε', 'Σπαγγέτι']);
  expect(r.container.querySelectorAll('b.itw').length).toBe(4);
  fireEvent.click(say[0]);
  fireEvent.keyDown(say[1], { key: 'Enter' });
  expect(spoken).toEqual(['με λένε', 'Σπαγγέτι']);
  expect([sayable('-ος'), sayable('χ'), sayable("απ'"), sayable('ο'), sayable('ή')]).toEqual([false, false, true, true, true]);
  r.unmount();
  // in a word-list row (a button) the meaning's Greek words stay plain, so a tap opens the word page as before
  const plain = render(<button type="button"><Rich text="också (*κι εγώ*!)" speak={false} /></button>);
  expect(plain.container.querySelector('.say, [role=button]')).toBeNull();
  plain.unmount();
  vi.unstubAllGlobals();
});

test('story: only the lesson\'s new, side and known words are underlined; others stay tappable', async () => {
  const L = content.lessons[0];
  await start(memoryStore(), `#/lesson/${L.id}`);
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Börja' })); });
  const focus = new Set([...L.newWords, ...L.hiddenWords]);
  const words = [...document.querySelectorAll('.it .w')];
  expect(words.length).toBeGreaterThan(0);
  const underlined = words.filter(w => !w.classList.contains('plain'));
  expect(underlined.length).toBeGreaterThan(0);
  // every underlined word belongs to the lesson's lists, every plain one does not
  const ids = (w: Element) => {
    const part = L.chapters.flatMap(c => c.lines).flatMap(l => l.parts ?? []).find(p => p.t === w.textContent && p.g);
    return content.glossary[part!.g!].ids;
  };
  for (const w of underlined) expect(ids(w).some(id => focus.has(id))).toBe(true);
  for (const w of words.filter(x => x.classList.contains('plain'))) { expect(ids(w).some(id => focus.has(id))).toBe(false); expect(w.getAttribute('role')).toBe('button'); }
});

test('a completely right answer gets the green burst; a forgiven typo does not; rating buttons carry their colour class', async () => {
  const { Feedback, RevealCard } = await import('./answering');
  const r1 = render(<Feedback grade="ok" result="exact" label="Rätt!" onNext={() => {}} />);
  expect(r1.container.querySelector('.fb.ok.exact')).not.toBeNull();
  r1.unmount();
  const r2 = render(<Feedback grade="ok" result="typo" label="Rätt, med ett litet stavfel." onNext={() => {}} />);
  expect(r2.container.querySelector('.fb.exact')).toBeNull();
  r2.unmount();
  const w = Object.values(content.words)[0];
  const r3 = render(<RevealCard word={w} onRate={() => {}} />);
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Visa' })); });
  expect([...r3.container.querySelectorAll('.rate button')].map(b => b.className)).toEqual(['r1', 'r2', 'r3', 'r4']);
  r3.unmount();
});

test('tap-to-know everywhere: a marked word outside the stories opens the tap bar; a new screen closes it (2026-12-12)', async () => {
  // w-pou's meaning is marked: "var (*πού είσαι;* = var är du?)"; είσαι is a form of είμαι
  expect(content.marks?.['πού είσαι;']?.filter(p => p.g).map(p => p.t)).toEqual(['πού', 'είσαι']);
  expect(content.marks?.['γεια σου']).toEqual([{ t: 'γεια σου', g: 'w-geia-sou' }]);   // a phrase: one target
  await start(memoryStore(), '#/word/w-pou');
  const eisai = [...document.querySelectorAll('.prompt .itw .tap')].find(x => x.textContent === 'είσαι')!;
  await act(async () => { fireEvent.click(eisai); });
  const bar = screen.getByRole('dialog', { name: /./ });
  expect(bar.textContent).toContain(content.words['w-eimai'].sv);
  await act(async () => { location.hash = '#/ordlista'; window.dispatchEvent(new HashChangeEvent('hashchange')); });
  expect(screen.queryByRole('dialog')).toBeNull();
});

test('"Ordagrant" shows the word-for-word line (CL) under every Greek line, and hides it again (2026-12-12)', async () => {
  const L = content.lessons[0];
  await start(memoryStore(), `#/lesson/${L.id}`);
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Börja' })); });
  expect(document.querySelectorAll('.line .cl')).toHaveLength(0);
  const toggle = screen.getByRole('button', { name: 'Ordagrant' });
  await act(async () => { fireEvent.click(toggle); });
  const ch = L.chapters[0];
  const want = ch.lines.filter(l => l.it && l.cl).map(l => l.cl);
  expect(want.length).toBeGreaterThan(0);
  expect([...document.querySelectorAll('.line .cl')].map(x => x.textContent)).toEqual(want);
  expect(toggle.getAttribute('aria-pressed')).toBe('true');
  await act(async () => { fireEvent.click(toggle); });
  expect(document.querySelectorAll('.line .cl')).toHaveLength(0);
});

test('a Greek narration line has no speaker: only the play button, and the Swedish on demand (Edvard, 2026-12-26)', async () => {
  const L = content.lessons.find(l => l.chapters[0].lines.some(x => x.it && !x.who))!;
  expect(L, 'a lesson with Greek narration in its first chapter').toBeTruthy();
  const store = memoryStore();
  await upTo(store, content.lessons[content.lessons.indexOf(L) - 1].id);   // a lesson opens when the one before is passed
  await start(store, `#/lesson/${L.id}`);
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Börja' })); });
  if (L.previously?.length) await act(async () => { fireEvent.click(screen.getByRole('button', { name: /Fortsätt|Vidare|Till berättelsen/ })); });
  const line = L.chapters[0].lines.find(x => x.it && !x.who)!;
  const row = document.querySelector(`#line-${line.id}`)!;
  expect(row.className).toContain('nar');
  expect(row.querySelector('.nm')).toBeNull();
  expect(row.querySelector('.who')!.getAttribute('aria-label')).toBe('Lyssna: berättaren');
  expect(row.querySelector('.it')!.textContent).toBe(line.it);
  await act(async () => { fireEvent.click(row.querySelector('.btns button')!); });
  expect(row.querySelector('.sv')!.textContent).toBe(line.sv);
});

// ---------- D1 ending, D3 "Tidigare…", F3 grammar marks (2026-12-12) ----------
test('steps: "Tidigare…" comes right after the start, the ending lines right after the dessert', () => {
  const L7 = content.lessons.find(l => l.id === 'L007')!;
  const kinds = buildSteps(L7, []).map(s => s.k);
  expect(kinds.slice(0, 3)).toEqual(['scene', 'previously', 'chapter']);
  expect(kinds.slice(-3)).toEqual(['dessert', 'ending', 'end']);
  expect(buildSteps({ ...L7, ending: [], previously: [] }, []).map(s => s.k).filter(k => k === 'ending' || k === 'previously')).toEqual([]);
});

test('today\'s grammar is marked in the story; the line still reads exactly as written', async () => {
  const store = memoryStore();
  await upTo(store, 'L002');
  await start(store, '#/lesson/L003');
  await click(byName(/^Börja$/)!);
  const marks = [...document.querySelectorAll('.line .gm')].map(e => e.textContent?.toLowerCase());
  expect(marks.length).toBeGreaterThan(0);
  expect(screen.getByText(/Dagens grammatik är markerad/)).toBeTruthy();
  const first = content.lessons.find(l => l.id === 'L003')!.chapters[0].lines.find(l => l.it)!;
  expect(document.querySelector(`#line-${first.id} .it`)!.textContent).toBe(first.it);
});

// ---------- "Spara på hemskärmen" (Edvard, 2026-12-13) ----------
const NOTICE = /Spara webbsidan på hemskärmen/;

test('the home-screen notice waits for L001, shows once in a browser tab, and the pop-up opens and closes', async () => {
  const store = memoryStore();
  const r1 = await start(store);
  expect(screen.queryByText(NOTICE)).toBeNull();          // L001 not done yet
  r1.unmount();
  await pass(store, 'L001');
  const r2 = await start(store);
  await waitFor(() => expect(screen.getByText(NOTICE)).toBeTruthy());
  expect(await store.get('homeHintShown')).toBeTruthy();
  await click(byName(/^Så gör du$/)!);
  expect(screen.queryByText(NOTICE)).toBeNull();          // the pop-up replaces the notice
  const dialog = screen.getByRole('dialog');
  expect(dialog.textContent).toContain('Lägg till på hemskärmen');   // jsdom is neither iPhone nor Android: both lists
  expect(dialog.textContent).toContain('Installera app');
  await click(byName(/^Stäng$/)!);
  expect(screen.queryByRole('dialog')).toBeNull();
  r2.unmount();
  await start(store);                                       // shown once only
  await act(async () => { await new Promise(res => setTimeout(res, 50)); });
  expect(screen.queryByText(NOTICE)).toBeNull();
});

test('the home-screen notice is not shown when the app was opened from the home screen', async () => {
  const store = memoryStore();
  await pass(store, 'L001');
  const old = window.matchMedia;
  window.matchMedia = ((q: string) => ({ matches: q.includes('standalone'), media: q })) as unknown as typeof window.matchMedia;
  try {
    await start(store);
    await act(async () => { await new Promise(res => setTimeout(res, 50)); });
    expect(screen.queryByText(NOTICE)).toBeNull();
    expect(await store.get('homeHintShown')).toBeUndefined();   // still shown later if they open it in a browser tab
  } finally { window.matchMedia = old; }
});

test('the home-screen notice slides out after 8 seconds', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  try {
    const store = memoryStore();
    await pass(store, 'L001');
    await start(store);
    await waitFor(() => expect(screen.getByText(NOTICE)).toBeTruthy());
    await act(async () => { vi.advanceTimersByTime(7_900); });
    expect(document.querySelector('.homehint.in')).toBeTruthy();
    await act(async () => { vi.advanceTimersByTime(200); });
    expect(document.querySelector('.homehint.out')).toBeTruthy();
    await act(async () => { vi.advanceTimersByTime(500); });
    expect(screen.queryByText(NOTICE)).toBeNull();
  } finally { vi.useRealTimers(); }
});

// ---------- the main page's painting and the font (Edvard, 2026-12-14) ----------
test('the painting blur keeps a flat colour flat and spreads a point; a new picture each day', async () => {
  const { boxBlur, paintingFor, PAINTINGS } = await import('./painting');
  const w = 9, h = 9, flat = new Uint8ClampedArray(w * h * 4).fill(120);
  boxBlur(flat, w, h, 2);
  expect([...flat].every(v => v === 120)).toBe(true);
  const spot = new Uint8ClampedArray(w * h * 4);
  spot[(4 * w + 4) * 4] = 255;                                   // one red pixel in the middle
  boxBlur(spot, w, h, 1);
  expect(spot[(4 * w + 4) * 4]).toBeLessThan(255);
  expect(spot[(4 * w + 5) * 4]).toBeGreaterThan(0);              // its neighbour got some red
  expect(spot[(0 * w + 0) * 4]).toBe(0);                         // the corner did not
  const ids = Array.from({ length: PAINTINGS.length }, (_, d) => paintingFor(20_000 + d).id);
  expect(new Set(ids).size).toBe(PAINTINGS.length);              // a week shows every picture once
  expect(paintingFor(20_000).id).toBe(paintingFor(20_000 + PAINTINGS.length).id);
});

test('Settings: the font (Garamond or plain) and the main page picture (dotted, mosaic, blurred) are kept', async () => {
  const store = memoryStore();
  await start(store, '#/settings');
  expect(document.documentElement.dataset.font).toBe('garamond');
  await act(async () => { fireEvent.change(screen.getByLabelText('Typsnitt'), { target: { value: 'plain' } }); });
  expect(document.documentElement.dataset.font).toBe('plain');
  const pic = screen.getByLabelText('Startsidans bild') as HTMLSelectElement;
  expect([...pic.options].map(o => o.textContent)).toEqual(['Prickad', 'Mosaik', 'Blurrad']);
  await act(async () => { fireEvent.change(pic, { target: { value: 'mosaic' } }); });
  expect(await store.get('settings')).toMatchObject({ font: 'plain', picture: 'mosaic' });
  await act(async () => { fireEvent.change(screen.getByLabelText('Typsnitt'), { target: { value: 'garamond' } }); });
});

test('the main page: a painting at the top and an icon on every tile', async () => {
  await start();
  expect(document.querySelector('.homehero canvas.painting')).not.toBeNull();
  expect([...document.querySelectorAll('.tile')].every(b => b.querySelector('svg'))).toBe(true);
  expect(document.querySelector('.homehead .play')).toBeNull();   // no play button by the greeting (Edvard)
});

// ---------- the Uttalsdojo (Edvard, 2026-12-17) ----------
const U01 = () => content.uttal!.find(u => u.id === 'U01')!;
const press = (name: string | RegExp) => act(async () => { fireEvent.click(screen.getByRole('button', { name })); });
async function throughIntro() {
  expect(screen.getByText(`[${U01().sound}]`)).toBeTruthy();      // the sound, then how to make it
  expect(screen.getByText('Så gör du')).toBeTruthy();
  await press('Fortsätt');
  expect(screen.getByText('Finns ljudet i andra språk?')).toBeTruthy();
  expect(screen.getByText(/Engelska:/)).toBeTruthy();
  await press('Fortsätt');
  expect(screen.getByText('Orden')).toBeTruthy();
  expect(document.querySelectorAll('.uttalwords li').length).toBe(U01().words.length);
  await press('Fortsätt');
}

test('Uttal: the Dojo page lists it; without speech recognition the learner rates each word alone; Bra on all = 80 = done', async () => {
  const store = memoryStore();
  await start(store, '#/dojos');
  expect(screen.getByRole('button', { name: /Uttal/ })).toBeTruthy();
  await press(/Uttal/);
  expect(screen.getByRole('button', { name: /Ny/ })).toBeTruthy();
  await press(/Ny/);
  await throughIntro();
  // no recogniser in jsdom: no consent question, no microphone, straight to self-rating
  expect(screen.queryByText('Ska appen lyssna?')).toBeNull();
  for (let i = 0; i < U01().words.length; i++) {
    expect(screen.getByText(`Ord ${i + 1} av ${U01().words.length}`)).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Säg ordet/ })).toBeNull();
    await press('Bra');
  }
  expect(screen.getByText('Poäng: 80 av 100.')).toBeTruthy();
  expect(screen.getByText(/behöver du inte öva igen/)).toBeTruthy();
  await waitFor(async () => expect((await store.all()).filter(e => e.type === 'uttal').length).toBe(1));
  const ev = (await store.all()).find(e => e.type === 'uttal')!;
  expect(ev).toMatchObject({ lessonId: 'U01', score: 80 });
  expect(ev.type === 'uttal' && ev.words.every(w => w.voice === null && w.self === 3)).toBe(true);
  await press('Till Uttal');
  expect(screen.getByRole('button', { name: /Klar/ })).toBeTruthy();
});

test('Uttal with the microphone: asks first; right at try 1 = 100, at try 2 = 70, missed twice = 30; below 80 = Öva igen', async () => {
  // A fake recogniser that answers with the next scripted transcripts.
  const script: string[][] = [];
  class FakeRec {
    lang = ''; interimResults = false; maxAlternatives = 1; continuous = false;
    onresult: ((e: { results: string[][][] }) => void) | null = null;
    onerror: ((e: { error: string }) => void) | null = null;
    onend: (() => void) | null = null;
    start() { const alts = script.shift()!; setTimeout(() => this.onresult?.({ results: [alts.map(transcript => ({ transcript }))] as never }), 0); }
    abort() { /* nothing */ }
  }
  (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition = FakeRec;
  try {
    const store = memoryStore();
    await start(store, '#/uttal/U01');
    await throughIntro();
    expect(screen.getByText('Ska appen lyssna?')).toBeTruthy();
    expect(screen.getByText(/skicka ljudet till Google/)).toBeTruthy();
    await press('Ja, lyssna');
    expect(await store.get('settings')).toMatchObject({ uttalVoice: 'on' });
    const words = U01().words;
    // word 1: right at once; word 2: a miss, then right ("5" counts as πέντε when the word is πέντε)
    script.push(['Ναι']);
    await press(/Säg ordet/);
    await waitFor(() => expect(screen.getByText('✓ Jag hörde: Ναι')).toBeTruthy());
    expect(screen.queryByRole('button', { name: /Försök igen/ })).toBeNull();
    await press('Lätt');
    script.push(['πέντα'], ['5']);
    await press(/Säg ordet/);
    await waitFor(() => expect(screen.getByText('Jag hörde: πέντα')).toBeTruthy());
    await press(/Försök igen/);
    await waitFor(() => expect(screen.getByText('✓ Jag hörde: 5')).toBeTruthy());
    await press('Bra');
    // the rest: missed twice, rated Svårt
    for (let i = 2; i < words.length; i++) {
      script.push(['τίποτα'], ['τίποτα']);
      await press(/Säg ordet/);
      await waitFor(() => expect(screen.getByRole('button', { name: /Försök igen/ })).toBeTruthy());
      await press(/Försök igen/);
      await waitFor(() => expect(screen.getByRole('button', { name: 'Svårt' })).toBeTruthy());
      await press('Svårt');
    }
    // (100+100)/2 = 100, (70+80)/2 = 75, and four of (30+40)/2 = 35 → (100 + 75 + 140) / 6 = 52.5 → 53
    expect(screen.getByText('Poäng: 53 av 100.')).toBeTruthy();
    expect(screen.getByText(/Det behövs 80 poäng/)).toBeTruthy();
    const ev = await waitFor(async () => { const e = (await store.all()).find(x => x.type === 'uttal'); expect(e).toBeTruthy(); return e!; });
    expect(ev.type === 'uttal' && ev.words.map(w => w.voice)).toEqual([100, 70, 30, 30, 30, 30]);
    expect(ev.type === 'uttal' && ev.words[1].heard).toBe('5');
    await press('Till Uttal');
    expect(screen.getByRole('button', { name: /Öva igen/ })).toBeTruthy();
  } finally {
    delete (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;
  }
});
