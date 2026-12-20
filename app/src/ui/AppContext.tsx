// The one place screens get data from: content, the learner's state (replayed from the log), settings,
// and log(), the only way to change anything. Screens never touch storage directly (architecture rule 1).
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Content } from '../content/types';
import type { AppEvent, NewEvent } from '../engine/events';
import { replay, type LearnerState } from '../engine/state';
import { openStore, memoryStore, stamp, type Store } from '../storage/db';
import i18n from '../i18n';
import type { PaintStyle } from './painting';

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
  /** "Ordagrant": the word-for-word Swedish (CL) under each Italian story line (Edvard, 2026-12-12; E5) */
  showCl: boolean;
  /** the underline of the lesson's words in the story: blue (default) or the theme's accent (Edvard, 2026-12-12) */
  wordLine: 'blue' | 'accent';
  /** the colour theme (Edvard, 2026-12-12): Italia is the default and the one checked for colour blindness; style.css */
  theme: Theme;
  /** the main page's painting (Edvard, 2026-12-14): dots (default), mosaic or a soft blur; ui/painting.ts */
  picture: PaintStyle;
  /** the app's font (Edvard, 2026-12-14): EB Garamond (default) or the phone's plain font, easier for some readers */
  font: 'garamond' | 'plain';
  /** the Uttalsdojo's voice rating (Edvard, 2026-12-17): ask before the first test, then on or off. Chrome's speech
   *  recognition may send the audio to Google, so it is never on without a yes (architecture §8). */
  uttalVoice: 'ask' | 'on' | 'off';
}

export const THEMES = ['italia', 'ink', 'venezia', 'toscana', 'italia-notte', 'venezia-notte', 'toscana-notte'] as const;
export type Theme = typeof THEMES[number];

export const DEFAULT_SETTINGS: Settings = { uiLang: 'sv', fontScale: 1, speechRate: 1, backlogCounter: false, itStyle: 'italic', showCl: false, wordLine: 'blue', theme: 'italia', picture: 'dots', font: 'garamond', uttalVoice: 'ask' };

/** A save that takes longer than this counts as failed (it is retried, and repeating a save is harmless). */
const SAVE_TIMEOUT_MS = 4000;
const SAVE_RETRY_MS = 10_000;

interface Ctx {
  content: Content;
  store: Store;
  /** true when IndexedDB failed and progress lives only in memory until the page closes */
  memoryOnly: boolean;
  /** answers that could not be saved to the phone yet (0 = all saved) */
  unsaved: number;
  /** tries again to save them */
  retrySave: () => Promise<void>;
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

/** the largest root text size: the "Större" setting on the usual 16 px base */
export const MAX_ROOT_PX = 16 * 1.3;

export function applySettings(s: Settings): void {
  // capped at the largest own setting (1.3 × 16 px), so a browser that also scales text from the phone's settings
  // (Firefox on Android) can't push the layout past what it was built for (Edvard, 2026-12-20)
  document.documentElement.style.fontSize = `min(${100 * s.fontScale}%, ${MAX_ROOT_PX}px)`;
  document.documentElement.lang = s.uiLang;
  document.documentElement.dataset.itstyle = s.itStyle;
  document.documentElement.dataset.wordline = s.wordLine;
  document.documentElement.dataset.theme = s.theme;
  document.documentElement.dataset.font = s.font;
  statusBarColour();
  void i18n.changeLanguage(s.uiLang);
}

/** The phone's status bar (Android, and the tab bar in Safari) takes the theme's page colour (Edvard, 2026-12-17). */
export function statusBarColour(): void {
  const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  if (bg) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg);
}

interface ProviderProps {
  children: ReactNode;
  /** For tests: preloaded content and store. */
  content?: Content;
  store?: Store;
  now?: () => number;
  /** false on the design page: the page, not each frame, sets text size, language and the Italian-word style */
  applyGlobal?: boolean;
}

export function AppProvider({ children, content: givenContent, store: givenStore, now = Date.now, applyGlobal = true }: ProviderProps) {
  const [content, setContent] = useState<Content | null>(givenContent ?? null);
  const [store, setStore] = useState<Store | null>(givenStore ?? null);
  const [memoryOnly, setMemoryOnly] = useState(false);
  const [events, setEvents] = useState<AppEvent[]>([]);
  const [unsaved, setUnsaved] = useState(0);
  const pending = useRef<AppEvent[]>([]);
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
        if (applyGlobal) applySettings(merged);
        setContent(c); setStore(s); setEvents(evs); setSettingsState(merged); setReady(true);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e));
      }
    })();
    return () => { cancelled = true; };
  }, [givenContent, givenStore, applyGlobal]);

  const state = useMemo(() => replay(events, content), [events, content]);

  // Saving (Edvard, 2026-12-11: warn on screen when an answer can't be saved). If a save fails, the lesson goes on:
  // the answers stay in memory, a banner says so, and they are saved again with the next answer or every 10 seconds.
  const retrySave = useCallback(async () => {
    if (!store) return;
    const batch = [...pending.current];
    if (batch.length) {
      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        await Promise.race([store.save(batch), new Promise((_, no) => { timer = setTimeout(() => no(new Error('timeout')), SAVE_TIMEOUT_MS); })]);
        const done = new Set(batch.map(e => e.id));
        pending.current = pending.current.filter(e => !done.has(e.id));
      } catch (e) { console.warn('save failed', e); }
      clearTimeout(timer);
    }
    setUnsaved(pending.current.length);
  }, [store]);

  useEffect(() => {
    if (!unsaved) return;
    const id = setInterval(() => void retrySave(), SAVE_RETRY_MS);
    return () => clearInterval(id);
  }, [unsaved, retrySave]);

  const log = useCallback(async (evs: NewEvent[]) => {
    if (!store) throw new Error('store not ready');
    const ts = now();
    const added = evs.map(e => stamp(e, ts));
    pending.current = [...pending.current, ...added];
    await retrySave();
    setEvents(prev => [...prev, ...added]);
    return added;
  }, [store, now, retrySave]);

  const setSettings = useCallback(async (patch: Partial<Settings>) => {
    if (!store) return;
    const next = { ...settings, ...patch };
    setSettingsState(next);
    if (applyGlobal) applySettings(next);
    await store.set('settings', next);
  }, [store, settings, applyGlobal]);

  const reload = useCallback(async () => {
    if (!store) return;
    const saved = await store.all(), ids = new Set(saved.map(e => e.id));
    setEvents([...saved, ...pending.current.filter(e => !ids.has(e.id))]);
    const st = await store.get<Settings>('settings');
    if (st) { const merged = { ...DEFAULT_SETTINGS, ...st }; setSettingsState(merged); if (applyGlobal) applySettings(merged); }
  }, [store, applyGlobal]);

  if (error) return <main><h1>Hippolangus</h1><div className="warnbox" role="alert">{i18n.t('app.loadError', { error })}</div></main>;
  if (!content || !store || !ready) return <main><p className="muted">{i18n.t('app.loading')}</p></main>;

  return (
    <AppCtx.Provider value={{ content, store, memoryOnly, unsaved, retrySave, events, state, settings, log, setSettings, reload, now }}>
      {children}
    </AppCtx.Provider>
  );
}

export async function loadContent(): Promise<Content> {
  const r = await fetch('./content.json', { cache: 'no-cache' });
  if (!r.ok) throw new Error(`content.json: HTTP ${r.status}`);
  const c = (await r.json()) as Content;
  if (c.schema !== 1) throw new Error(`content.json has schema ${c.schema}; this app reads schema 1`);
  return c;
}
