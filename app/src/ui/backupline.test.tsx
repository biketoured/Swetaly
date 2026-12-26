// The quiet backup reminder on the lesson-end screen (Edvard, 2026-12-13): when it shows, and what happens on a
// backup that works, one the learner cancels and one that fails.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen, fireEvent, act, waitFor, cleanup } from '@testing-library/react';
import type { Content } from '../content/types';
import type { AppEvent } from '../engine/events';
import { snapshot } from '../engine/summary';
import { replay } from '../engine/state';
import { isReminderDay } from '../storage/backup';
import { memoryStore, type Store } from '../storage/db';
import { AppProvider } from './AppContext';
import { BackupLine } from './BackupLine';
import { EndBack } from './EndBack';

const content = JSON.parse(readFileSync(join(__dirname, '../../public/content.json'), 'utf8')) as Content;
const DAY = 86_400_000;
const NOW = new Date(2026, 11, 27, 12).getTime();   // a Sunday, one of the reminder's days
const note = (ts: number): AppEvent => ({ id: `n${ts}`, ts, type: 'note', wordId: content.lessons[0].newWords[0], text: 'x' });

async function show(daysOfHistory: number, backupDaysAgo?: number, before?: (s: Store) => void, at = NOW) {
  const store = memoryStore();
  await store.save([note(NOW - daysOfHistory * DAY), note(NOW)]);
  if (backupDaysAgo !== undefined) await store.set('lastBackup', new Date(NOW - backupDaysAgo * DAY).toISOString());
  before?.(store);
  render(<AppProvider content={content} store={store} now={() => at}><p>här</p><BackupLine /></AppProvider>);
  await screen.findByText('här');
  await act(async () => { await Promise.resolve(); });
  return store;
}
const line = () => document.querySelector('.backupline');
const save = async () => { await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Spara backup' })); }); };
function phoneShare(share: () => Promise<void>) {
  Object.assign(navigator, { canShare: () => true, share });
}
afterEach(() => { delete (navigator as Partial<Navigator>).canShare; delete (navigator as Partial<Navigator>).share; });

test('no backup yet: nothing for the first two weeks, then the line', async () => {
  await show(13);
  expect(line()).toBeNull();
  cleanup();
  await show(15);
  expect(line()!.textContent).toBe('Dina framsteg finns bara i telefonen än så länge. Spara en backup i molnet eller mejla den till dig själv.Spara backup');
});

test('an old backup shows its date; a recent one shows nothing, however long the history', async () => {
  await show(200, 14);
  expect(line()).toBeNull();
  cleanup();
  await show(200, 24);
  expect(line()!.textContent).toContain('Senaste backupen är från 3 december 2026.');
});

test('only on Tuesdays, Thursdays and Sundays, by the learning day that starts at 04:00', async () => {
  // Monday 28 December 2026 to Sunday 3 January 2027, at noon
  expect([28, 29, 30, 31, 32, 33, 34].filter(d => isReminderDay(new Date(2026, 11, d, 12).getTime()))).toEqual([29, 31, 34]);
  expect(isReminderDay(new Date(2026, 11, 30, 1).getTime())).toBe(true);    // the night to Wednesday: still Tuesday
  expect(isReminderDay(new Date(2026, 11, 29, 3).getTime())).toBe(false);   // the night to Tuesday: still Monday
  await show(30, undefined, undefined, NOW + DAY);   // Monday
  expect(line()).toBeNull();
  cleanup();
  await show(30, undefined, undefined, NOW + 2 * DAY);   // Tuesday
  expect(line()).toBeTruthy();
});

test('the line names the place as it is called on this kind of phone', async () => {
  const ua = vi.spyOn(navigator, 'userAgent', 'get');
  try {
    ua.mockReturnValue('Mozilla/5.0 (Linux; Android 15) Chrome/140 Mobile');
    await show(30);
    expect(line()!.textContent).toContain('Spara en backup i Google Drive eller mejla den till dig själv.');
    cleanup();
    ua.mockReturnValue('Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) Safari');
    await show(30);
    expect(line()!.textContent).toContain('Spara en backup i Filer (iCloud Drive) eller mejla den till dig själv.');
  } finally { ua.mockRestore(); }
});

test('a backup that works: it is dated, the button goes and the line says so, with the focus', async () => {
  let shared = 0;
  phoneShare(async () => { shared++; });
  const store = await show(30);
  await save();
  expect(shared).toBe(1);
  expect(await store.get('lastBackup')).toBeTruthy();
  expect(line()!.textContent).toBe('Backupen är skickad. Spara filen på ett säkert ställe.');
  expect(document.activeElement).toBe(line()!.querySelector('p'));
});

test('closing the share menu changes nothing; a failure is told and can be tried again', async () => {
  phoneShare(async () => { throw new DOMException('closed', 'AbortError'); });
  const store = await show(30);
  await save();
  expect(line()!.textContent).toContain('än så länge');
  phoneShare(async () => { throw new Error('fullt'); });
  await save();
  expect(line()!.textContent).toContain('Backupen misslyckades: fullt');
  expect(await store.get('lastBackup')).toBeUndefined();
  expect((screen.getByRole('button', { name: 'Spara backup' }) as HTMLButtonElement).disabled).toBe(false);
});

test('if the date cannot be read, the lesson end stays quiet', async () => {
  await show(30, undefined, s => {
    const get = s.get.bind(s);
    s.get = <T,>(key: string) => (key === 'lastBackup' ? Promise.reject(new Error('storage')) : get<T>(key));
  });
  expect(line()).toBeNull();
});

test('the lesson-end screen has the line', async () => {
  const store = memoryStore();
  await store.save([note(NOW - 30 * DAY)]);
  const after = snapshot(content, replay(await store.all(), content));
  render(<AppProvider content={content} store={store} now={() => NOW}>
    <EndBack lessonId="L001" label="Lektion 1" title="x" practice={false} score={1} right={1} total={1} pass before={null} after={after} onClose={() => {}} onRetry={() => {}} />
  </AppProvider>);
  await waitFor(() => expect(document.querySelector('.book-back .backupline')).toBeTruthy());
});
