// Backup, export and import (panel G11, architecture §6).
// A backup is the whole event log + settings as JSON, shared as a .txt file: Chrome on Android refused to
// share .json files in the 2026-12-06 phone test (NotAllowedError) but shared .txt. Import accepts both.
// Import MERGES by event id, so importing the same backup twice changes nothing, and nothing is ever deleted.
import type { AppEvent } from '../engine/events';
import type { Store } from './db';

export const BACKUP_FORMAT = 'hippolangus-backup';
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
  return `hippolangus-backup-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}.txt`;
}

export class BackupError extends Error {}

/** Parses and checks a backup file's text. Throws BackupError with a message the learner can read. */
export function parseBackup(text: string): Backup {
  let data: unknown;
  try { data = JSON.parse(text); } catch { throw new BackupError('Filen är inte en Hippolangus-backup (kunde inte läsas som JSON).'); }
  const b = data as Partial<Backup>;
  if (!b || b.format !== BACKUP_FORMAT) throw new BackupError('Filen är inte en Hippolangus-backup.');
  if (typeof b.version !== 'number' || b.version > BACKUP_VERSION) throw new BackupError('Backupen kommer från en nyare version av appen. Uppdatera appen först.');
  if (!Array.isArray(b.events)) throw new BackupError('Backupen saknar historik.');
  for (const e of b.events) {
    if (!e || typeof e.id !== 'string' || typeof e.ts !== 'number' || typeof e.type !== 'string') throw new BackupError('Backupen är skadad (en händelse saknar id, tid eller typ).');
  }
  return b as Backup;
}

export async function importBackup(store: Store, text: string): Promise<{ added: number; total: number }> {
  const b = parseBackup(text);
  const added = await store.merge(b.events);
  if (b.settings && !(await store.get('settings'))) await store.set('settings', b.settings);
  return { added, total: b.events.length };
}

/** Makes, shares and dates a backup (Settings and the home-screen pop-up). Throws AbortError if the learner closes the share menu. */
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
    await navigator.share({ files: [file], title: 'Hippolangus backup' });
    return 'shared';
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return 'downloaded';
}
