// Backup, export and import (panel G11, architecture §6).
// A backup is the whole event log + settings as JSON, shared as a .txt file: Chrome on Android refused to
// share .json files in the 2026-12-06 phone test (NotAllowedError) but shared .txt. Import accepts both.
// Import MERGES by event id, so importing the same backup twice changes nothing, and nothing is ever deleted.
import { CONFIG } from '../engine/config';
import type { AppEvent } from '../engine/events';
import { learningDay } from '../engine/day';
import type { Store } from './db';

export const BACKUP_FORMAT = 'hippolangus-greek-backup';
/** The Italian app's backups: recognised only to say which app the file belongs to. */
const ITALIAN_FORMAT = 'hippolangus-backup';
export const BACKUP_VERSION = 1;

export interface Backup {
  format: typeof BACKUP_FORMAT;
  version: number;
  exportedAt: string;
  contentVersion: string;
  settings: unknown;
  events: AppEvent[];
}

export async function makeBackup(store: Store, contentVersion: string): Promise<Backup> {
  return {
    format: BACKUP_FORMAT, version: BACKUP_VERSION, exportedAt: new Date().toISOString(), contentVersion,
    settings: (await store.get('settings')) ?? null,
    events: await store.all(),
  };
}

export function backupFileName(d = new Date()): string {
  const p = (x: number) => String(x).padStart(2, '0');
  return `hippolangus-grekiska-backup-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}.txt`;
}

export class BackupError extends Error {}

/** Parses and checks a backup file's text. Throws BackupError with a message the learner can read. */
export function parseBackup(text: string): Backup {
  let data: unknown;
  try { data = JSON.parse(text); } catch { throw new BackupError('Filen är inte en Hippolangus-backup (kunde inte läsas som JSON).'); }
  const b = data as Partial<Backup>;
  if ((b as { format?: unknown } | null)?.format === ITALIAN_FORMAT) throw new BackupError('Filen är en backup från den italienska appen. Den kan inte läsas in i den grekiska.');
  if (!b || b.format !== BACKUP_FORMAT) throw new BackupError('Filen är inte en Hippolangus-backup.');
  if (typeof b.version !== 'number' || b.version > BACKUP_VERSION) throw new BackupError('Backupen kommer från en nyare version av appen. Uppdatera appen först.');
  if (!Array.isArray(b.events)) throw new BackupError('Backupen saknar historik.');
  for (const e of b.events) {
    if (!e || typeof e.id !== 'string' || typeof e.ts !== 'number' || typeof e.type !== 'string') throw new BackupError('Backupen är skadad (en händelse saknar id, tid eller typ).');
  }
  return b as Backup;
}

/** Is it time to remind about a backup? Counted from the last one, or from the first thing logged if there is none. */
export function backupDue(events: AppEvent[], lastBackup: string | null, now: number): boolean {
  const last = lastBackup ? Date.parse(lastBackup) : NaN;
  const since = Number.isNaN(last) ? events.reduce((min, e) => Math.min(min, e.ts), Infinity) : last;
  return now - since > CONFIG.backupReminderDays * 86_400_000;
}

/** The reminder's weekdays, by the learning day: 01:00 on the night to Wednesday is still Tuesday. */
export function isReminderDay(now: number): boolean {
  return CONFIG.backupReminderWeekdays.includes(new Date(learningDay(now) * 86_400_000).getUTCDay());
}

export async function importBackup(store: Store, text: string): Promise<{ added: number; total: number }> {
  const b = parseBackup(text);
  const added = await store.merge(b.events);
  if (b.settings && !(await store.get('settings'))) await store.set('settings', b.settings);
  // If the file holds everything on this phone, it is this phone's backup: without its date, a learner who has just
  // moved to a new phone would be reminded at once. An older file never replaces a newer date.
  const inFile = new Set(b.events.map(e => e.id)), made = Date.parse(b.exportedAt);
  if (!Number.isNaN(made) && (await store.all()).every(e => inFile.has(e.id))) {
    const last = Date.parse((await store.get<string>('lastBackup')) ?? '');
    if (Number.isNaN(last) || made > last) await store.set('lastBackup', b.exportedAt);
  }
  return { added, total: b.events.length };
}

/** Makes, shares and dates a backup (screens use it through ui/useBackup.ts). Throws AbortError if the learner closes the share menu. */
export async function backupNow(store: Store, contentVersion: string): Promise<'shared' | 'downloaded'> {
  const how = await shareBackup(await makeBackup(store, contentVersion));
  await store.set('lastBackup', new Date().toISOString());
  return how;
}

/** Shares the backup through the phone's share menu, or downloads it where sharing files isn't possible. */
export async function shareBackup(b: Backup): Promise<'shared' | 'downloaded'> {
  const name = backupFileName();
  const file = new File([JSON.stringify(b)], name, { type: 'text/plain' });
  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file], title: 'Hippolangus grekiska backup' });
    return 'shared';
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return 'downloaded';
}
