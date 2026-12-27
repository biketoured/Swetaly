// Storage tests on an in-memory IndexedDB (fake-indexeddb): the log, merge-import, broken backups,
// and an old log loaded with new content.
import { openStore, memoryStore } from './db';
import { makeBackup, parseBackup, importBackup, backupDue, BackupError } from './backup';
import { replay } from '../engine/state';
import type { Content } from '../content/types';

let dbn = 0;
const fresh = () => openStore(`test-${++dbn}`);

test('events are appended and read back in time order; a batch is all-or-nothing', async () => {
  const s = await fresh();
  await s.append({ type: 'lookup', key: 'b' }, 2000);
  await s.appendMany([{ type: 'lookup', key: 'a' }, { type: 'known', wordId: 'w-a' }], 1000);
  const all = await s.all();
  expect(all.map(e => e.ts)).toEqual([1000, 1000, 2000]);
  expect(new Set(all.map(e => e.id)).size).toBe(3);
});

test('settings and other small values are stored', async () => {
  const s = await fresh();
  await s.set('settings', { uiLang: 'sv' });
  expect(await s.get('settings')).toEqual({ uiLang: 'sv' });
});

test('a backup round-trips, and importing it twice adds nothing the second time', async () => {
  const a = await fresh();
  await a.append({ type: 'known', wordId: 'w-a' }, 1000);
  await a.append({ type: 'note', wordId: 'w-a', text: 'min anteckning' }, 2000);
  const text = JSON.stringify(await makeBackup(a, 'v1'));
  const b = await fresh();
  expect(await importBackup(b, text)).toEqual({ added: 2, total: 2 });
  expect(await importBackup(b, text)).toEqual({ added: 0, total: 2 });
  expect((await b.all()).map(e => e.type)).toEqual(['known', 'note']);
});

test('a broken or foreign backup is refused with a readable message and nothing is imported', async () => {
  const s = memoryStore();
  await expect(importBackup(s, '{not json')).rejects.toBeInstanceOf(BackupError);
  await expect(importBackup(s, '{"format":"other"}')).rejects.toThrow('inte en Hippolangus-backup');
  expect(() => parseBackup('{"format":"hippolangus-greek-backup","version":1,"events":[{"id":"x"}]}')).toThrow('skadad');
  expect(() => parseBackup('{"format":"hippolangus-greek-backup","version":99,"events":[]}')).toThrow('nyare version');
  await expect(importBackup(s, '{"format":"hippolangus-backup","version":1,"events":[]}')).rejects.toThrow('den italienska appen');
  expect(await s.all()).toEqual([]);
});

test('an old log loaded with new content keeps all progress for words that still exist', async () => {
  const s = memoryStore();
  await s.append({ type: 'answer', wordId: 'w-a', card: 'recognise', rating: 3, source: 'self', where: 'dojo' }, 1000);
  await s.append({ type: 'answer', wordId: 'w-removed', card: 'recognise', rating: 3, source: 'self', where: 'dojo' }, 1000);
  const newContent = { words: { 'w-a': {}, 'w-new': {} } } as unknown as Content;
  const st = replay(await s.all(), newContent);
  expect(st.words.get('w-a')!.recognise!.reps).toBe(1);
  expect(st.words.has('w-removed')).toBe(false);          // ignored, but still in the log
  expect((await s.all()).length).toBe(2);
});

test('loading a backup on a new phone dates it, so no reminder follows; a file that lacks something here, or is older, does not', async () => {
  const DAY = 86_400_000, now = Date.now();
  const old = await fresh();
  await old.append({ type: 'note', wordId: 'w', text: 'a' }, now - 40 * DAY);
  const file = await makeBackup(old, 'v1');
  const phone = await fresh();
  await importBackup(phone, JSON.stringify(file));
  expect(await phone.get('lastBackup')).toBe(file.exportedAt);
  expect(backupDue(await phone.all(), file.exportedAt, now)).toBe(false);
  expect(backupDue(await phone.all(), null, now)).toBe(true);
  // an older file doesn't move the date back
  await importBackup(phone, JSON.stringify({ ...file, exportedAt: new Date(now - 30 * DAY).toISOString() }));
  expect(await phone.get('lastBackup')).toBe(file.exportedAt);
  // this phone has an answer that isn't in the file: it has no backup of its own yet
  const own = await fresh();
  await own.append({ type: 'note', wordId: 'w', text: 'b' }, now);
  await importBackup(own, JSON.stringify(file));
  expect(await own.get('lastBackup')).toBeUndefined();
});
