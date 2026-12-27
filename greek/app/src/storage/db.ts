// The storage layer (architecture rule 1: screens never touch IndexedDB directly; they call these functions).
// Stores:
//   events     the append-only event log (the master record), keyed by event id
//   kv         small values: settings, installId, lastBackup, persistent-storage result
//   snapshots  a copy of the log taken before every schema migration (the last 5 are kept)
// How it fails: if IndexedDB can't open (private mode, storage refused), openStore() throws and the app shows
// a banner and runs on an in-memory store (memoryStore) so a lesson can still be done; Settings says so.
import { openDB, type IDBPDatabase } from 'idb';
import type { AppEvent, NewEvent } from '../engine/events';
import { newId } from '../engine/events';

/** Its own name: on a shared web address the Italian app's progress ('hippolangus') and this one must never mix. */
export const DB_NAME = 'hippolangus-greek';
export const DB_VERSION = 1;
const KEEP_SNAPSHOTS = 5;

export interface Store {
  append(e: NewEvent, ts?: number): Promise<AppEvent>;
  appendMany(es: NewEvent[], ts?: number): Promise<AppEvent[]>;
  /** Writes stamped events, all or nothing. Safe to repeat: the same id is the same event. */
  save(events: AppEvent[]): Promise<void>;
  all(): Promise<AppEvent[]>;
  get<T>(key: string): Promise<T | undefined>;
  set(key: string, value: unknown): Promise<void>;
  /** Adds events that aren't there yet (by id); returns how many were new. Used by import. */
  merge(events: AppEvent[]): Promise<number>;
  readonly persistent: boolean;
}

export function stamp(e: NewEvent, ts: number): AppEvent {
  return { ...e, id: newId(ts), ts } as AppEvent;
}

export async function openStore(name = DB_NAME): Promise<Store> {
  const db: IDBPDatabase = await openDB(name, DB_VERSION, {
    async upgrade(udb, oldVersion, _newVersion, tx) {
      if (oldVersion < 1) {
        udb.createObjectStore('events', { keyPath: 'id' }).createIndex('ts', 'ts');
        udb.createObjectStore('kv');
        udb.createObjectStore('snapshots', { keyPath: 'takenAt' });
      }
      // Future migrations go below. Before any change to existing data, snapshot the log:
      if (oldVersion >= 1) {
        const events = await tx.objectStore('events').getAll();
        const snaps = tx.objectStore('snapshots');
        await snaps.put({ takenAt: Date.now(), fromVersion: oldVersion, events });
        const keys = (await snaps.getAllKeys()) as number[];
        for (const k of keys.sort((a, b) => a - b).slice(0, Math.max(0, keys.length - KEEP_SNAPSHOTS))) await snaps.delete(k);
      }
    },
  });
  let persistent = false;
  try { persistent = (await navigator.storage?.persist?.()) ?? false; } catch { persistent = false; }
  return {
    persistent,
    async append(e, ts = Date.now()) { const ev = stamp(e, ts); await db.put('events', ev); return ev; },
    async appendMany(es, ts = Date.now()) {
      const tx = db.transaction('events', 'readwrite');
      const out = es.map(e => stamp(e, ts));
      await Promise.all([...out.map(ev => tx.store.put(ev)), tx.done]);   // all or nothing
      return out;
    },
    async save(es) {
      const tx = db.transaction('events', 'readwrite');
      await Promise.all([...es.map(ev => tx.store.put(ev)), tx.done]);
    },
    async all() { return (await db.getAllFromIndex('events', 'ts')) as AppEvent[]; },
    async get<T>(key: string) { return (await db.get('kv', key)) as T | undefined; },
    async set(key, value) { await db.put('kv', value, key); },
    async merge(events) {
      const tx = db.transaction('events', 'readwrite');
      let added = 0;
      for (const ev of events) if (!(await tx.store.get(ev.id))) { await tx.store.put(ev); added++; }
      await tx.done;
      return added;
    },
  };
}

/** A store that lives only in memory (used when IndexedDB is unavailable, and in screen tests). */
export function memoryStore(): Store {
  const events = new Map<string, AppEvent>();
  const kv = new Map<string, unknown>();
  return {
    persistent: false,
    async append(e, ts = Date.now()) { const ev = stamp(e, ts); events.set(ev.id, ev); return ev; },
    async appendMany(es, ts = Date.now()) { const out = es.map(e => stamp(e, ts)); out.forEach(ev => events.set(ev.id, ev)); return out; },
    async save(es) { es.forEach(ev => events.set(ev.id, ev)); },
    async all() { return [...events.values()].sort((a, b) => a.ts - b.ts); },
    async get<T>(key: string) { return kv.get(key) as T | undefined; },
    async set(key, value) { kv.set(key, value); },
    async merge(evs) { let n = 0; for (const e of evs) if (!events.has(e.id)) { events.set(e.id, e); n++; } return n; },
  };
}
