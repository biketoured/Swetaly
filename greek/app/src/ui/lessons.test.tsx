// Every real lesson (public/content.json, built by `npm run content`) is played from start to end by clicking, with
// every answer right: it must reach the end with a full score. A lesson that breaks the app stops here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen, waitFor } from '@testing-library/react';
import type { Content } from '../content/types';
import { memoryStore } from '../storage/db';
import { drive, pass } from '../testDrive';
import { App } from './App';

const content = JSON.parse(readFileSync(join(__dirname, '../../public/content.json'), 'utf8')) as Content;

test('there is a course', () => expect(content.lessons.length).toBeGreaterThan(0));

test.each(content.lessons.map((l, i) => [l.id, i] as const))('%s can be played to its end, and every line shows as written', async (id, i) => {
  const L = content.lessons[i], store = memoryStore();
  for (const l of content.lessons.slice(0, i)) await pass(store, l.id);   // the lessons before it are done, so it is open
  location.hash = `#/lesson/${id}`;
  render(<App content={content} store={store} />);
  await waitFor(() => expect(document.querySelector('main') && !screen.queryByText('Laddar …')).toBeTruthy());
  const seen = new Set<string>();
  await drive(L, () => {
    for (const el of document.querySelectorAll('.story .line')) seen.add(`${el.id.slice(5)}|${el.querySelector('.it')?.textContent}`);
    return !!screen.queryByText('Klart!');
  }, content);
  await waitFor(async () => expect((await store.all()).find(e => e.type === 'lesson-finish' && e.lessonId === id)).toMatchObject({ practice: false, score: 1 }));
  const lines = [...L.chapters.flatMap(c => c.lines), ...(L.ending ?? [])].filter(l => l.it);
  for (const l of lines) expect(seen.has(`${l.id}|${l.it}`), `${l.id}: ${l.it}`).toBe(true);
  expect(document.body.textContent).not.toMatch(/\*|undefined|\{\{/);      // no stray marks or empty fields on the last screen
});
