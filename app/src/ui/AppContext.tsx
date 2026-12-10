// The one place screens get data from: content, the learner's state (replayed from the log), settings,
// and log(), the only way to change anything. Screens never touch storage directly (architecture rule 1).
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Content } from '../content/types';
import type { AppEvent, NewEvent } from '../engine/events';
import { replay, type LearnerState } from '../engine/state';
import { openStore, memoryStore, type Store } from '../storage/db';
import i18n from '../i18n';

export interface Settings {
  uiLang: 'sv' | 'en';
  /** 1 = normal, 1.15 = large, 1.3 = larger */
  fontScale: number;
  /** speech rate for the Italian voice */
  speechRate: number;
  /** show the number of due words in the dojo (Edvard, 2026-12-09: toggleable, off by default) */
  backlogCounter: boolean;
  /** how Italian words marked *…* in notes look (Edvard, 2026-12-10): bold + italics by default, or bold + a colour */
  itStyle: 'italic' | 'green' | 'blue';
}

export const DEFAULT_SETTINGS: Settings = { uiLang: 'sv', fontScale: 1, speechRate: 1, backlogCounter: false, itStyle: 'italic' };

interface Ctx {
  content: Content;
  store: Store;
  /** true when IndexedDB failed and progress lives only in memory until the page closes */
  memoryOnly: boolean;
  events: AppEvent[];
  state: LearnerState;
  settings: Settings;
  /** Appends events (all or nothing) and returns them with ids. */
  log: (evs: NewEvent[]) => Promise<AppEvent[]>;
  setSettings: (s: Partial<Settings>) => Promise<void>;
  /** Re-reads the log from storage (after an import). */
  reload: () => Promise<void>;
  now: () => number;
}

const AppCtx = createContext<Ctx | null>(null);

export function useApp(): Ctx {
  const c = useContext(AppCtx);
  if (!c) throw new Error('useApp outside AppProvider');
  return c;
}

export function applySettings(s: Settings): void {
  document.documentElement.style.fontSize = `${100 * s.fontScale}%`;
  document.documentElement.lang = s.uiLang;
  document.documentElement.dataset.itstyle = s.itStyle;
  void i18n.changeLanguage(s.uiLang);
}

interface ProviderProps {
  children: ReactNode;
  /** For tests: preloaded content and store. */
  content?: Content;
  store?: Store;
  now?: () => number;
}

export function AppProvider({ children, content: givenContent, store: givenStore, now = Date.now }: ProviderProps) {
  const [content, setContent] = useState<Content | null>(givenContent ?? null);
  const [store, setStore] = useState<Store | null>(givenStore ?? null);
  const [memoryOnly, setMemoryOnly] = useState(false);
  const [events, setEvents] = useState<AppEvent[]>([]);
  const [settings, setSettingsState] = useState<Settings>(DEFAULT_SETTINGS);
  const [error, setError] = useState<string | null>(null);
  // Screens must not render before the log is read: some (LessonRunner's practice flag) decide once, on mount.
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const c = givenContent ?? await loadContent();
        let s = givenStore;
        if (!s) {
          try { s = await openStore(); }
          catch { s = memoryStore(); if (!cancelled) setMemoryOnly(true); }
        }
        const [evs, st] = await Promise.all([s.all(), s.get<Settings>('settings')]);
        if (cancelled) return;
        const merged = { ...DEFAULT_SETTINGS, ...(st ?? {}) };
        applySettings(merged);
        setContent(c); setStore(s); setEvents(evs); setSettingsState(merged); setReady(true);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e));
      }
    })();
    return () => { cancelled = true; };
  }, [givenContent, givenStore]);

  const state = useMemo(() => replay(events, content), [events, content]);

  const log = useCallback(async (evs: NewEvent[]) => {
    if (!store) throw new Error('store not ready');
    const added = await store.appendMany(evs, now());
    setEvents(prev => [...prev, ...added]);
    return added;
  }, [store, now]);

  const setSettings = useCallback(async (patch: Partial<Settings>) => {
    if (!store) return;
    const next = { ...settings, ...patch };
    setSettingsState(next);
    applySettings(next);
    await store.set('settings', next);
  }, [store, settings]);

  const reload = useCallback(async () => {
    if (!store) return;
    setEvents(await store.all());
    const st = await store.get<Settings>('settings');
    if (st) { const merged = { ...DEFAULT_SETTINGS, ...st }; setSettingsState(merged); applySettings(merged); }
  }, [store]);

  if (error) return <main><h1>Hippolangus</h1><div className="warnbox" role="alert">{i18n.t('app.loadError', { error })}</div></main>;
  if (!content || !store || !ready) return <main><p className="muted">{i18n.t('app.loading')}</p></main>;

  return (
    <AppCtx.Provider value={{ content, store, memoryOnly, events, state, settings, log, setSettings, reload, now }}>
      {children}
    </AppCtx.Provider>
  );
}

async function loadContent(): Promise<Content> {
  const r = await fetch('./content.json', { cache: 'no-cache' });
  if (!r.ok) throw new Error(`content.json: HTTP ${r.status}`);
  const c = (await r.json()) as Content;
  if (c.schema !== 1) throw new Error(`content.json has schema ${c.schema}; this app reads schema 1`);
  return c;
}
