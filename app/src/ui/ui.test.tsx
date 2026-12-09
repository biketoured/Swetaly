// Screen tests on the real content.json, an in-memory store and jsdom: the main menu, locks, a full lesson
// driven by clicks, the dojo, the word screen, and that every UI text key exists in Swedish and English.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import type { Content } from '../content/types';
import { memoryStore, type Store } from '../storage/db';
import { App } from './App';
import sv from '../locales/sv.json';
import en from '../locales/en.json';

const content = JSON.parse(readFileSync(join(__dirname, '../../public/content.json'), 'utf8')) as Content;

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
  const missing = [...used].filter(k => !s.includes(k));
  expect(missing).toEqual([]);
});

async function start(store: Store = memoryStore(), hash = '#/') {
  location.hash = hash;
  const r = render(<App content={content} store={store} />);
  await waitFor(() => expect(document.querySelector('main') && !screen.queryByText('Laddar …')).toBeTruthy());
  return r;
}

beforeEach(() => { location.hash = '#/'; });

test('Lektioner shows the next lesson and locks the ones after it', async () => {
  await start();
  expect(screen.getByText(/Nästa lektion/)).toBeTruthy();
  const buttons = screen.getAllByRole('button').filter(b => b.classList.contains('lesson'));
  expect(buttons[0].textContent).toContain('L001');
  expect((buttons[0] as HTMLButtonElement).disabled).toBe(false);
  expect((buttons[1] as HTMLButtonElement).disabled).toBe(true);
  expect(buttons[1].textContent).toContain('Låst');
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
    const byName = (n: RegExp) => screen.queryAllByRole('button').find(b => n.test(b.textContent ?? '') && !(b as HTMLButtonElement).disabled);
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
  expect(screen.getByText(/Godkänd/)).toBeTruthy();
  // back to Lektioner: L002 is open now
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Till lektionerna' })); });
  const lessonButtons = (await screen.findAllByRole('button')).filter(b => b.classList.contains('lesson'));
  expect((lessonButtons[1] as HTMLButtonElement).disabled).toBe(false);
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
