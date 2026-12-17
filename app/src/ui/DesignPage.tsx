// Design page, #/design (Edvard, 2026-12-11): every screen of the app side by side in phone-sized frames, with live
// controls for colours, text size, font, line spacing and corner rounding, so design can be judged and tuned at once.
// - Each frame is the real app (the same components and style.css), so the page can never drift from the app.
// - Each frame has its own in-memory store with a sample learner: clicking around in a frame never touches the
//   learner's real progress (IndexedDB is not opened at all on this page).
// - Control values live only in this browser (localStorage); "Kopiera ändringar" copies them, and Claude makes them
//   permanent in style.css. Leaving the page removes them, so the app itself is unchanged.
// - Speech is off here (many screens would talk at once). Labels are Swedish only: this is an authoring tool.
// - A theme choice shows the whole page in that colour theme; #/design/venezia opens it directly (for screenshots).
//   Colour changes belong to one theme, so switching theme drops them.
// - Two animation samples (2026-12-17, AnimSamples.tsx) follow the answer tiers; they are not in the app yet.
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Content } from '../content/types';
import type { AppEvent, NewEvent } from '../engine/events';
import { replay } from '../engine/state';
import { openLessons } from '../engine/queues';
import { LABELS } from '../engine/answer';
import { memoryStore, stamp } from '../storage/db';
import { AppProvider, loadContent, THEMES, type Theme } from './AppContext';
import { Screens } from './App';
import { Feedback } from './answering';
import { HandDrawnSample, PaperSample } from './AnimSamples';
import { designMode } from './designMode';
import { setSpeechMuted } from './speech';

const KEY = 'hippo-design-draft';
const DAY = 86_400_000;

/** The colour variables of style.css, with what each one paints. */
export const COLOURS: [string, string, string][] = [
  ['--main', 'Huvudfärg', 'knappar, ramar, länkar, framstegsstapel'],
  ['--on-main', 'Text på huvudfärgen', 'text på fyllda knappar och valda flikar'],
  ['--text', 'Text', 'all brödtext'],
  ['--muted', 'Dämpad text', 'hjälptext, inaktiva menyval'],
  ['--bg', 'Bakgrund', 'sidans bakgrund'],
  ['--paper', 'Kort', 'kort, anteckningar, svarsrutor'],
  ['--accent', 'Accent', 'efterrättens kant, ordens understrykning om vald, knappen Så gör du; aldrig text'],
  ['--on-accent', 'Text på accenten', 'texten på knappen Så gör du'],
  ['--stone', 'Linjer', 'kanter, avdelare'],
  ['--sky-pale', 'Ljusblå', 'vald meny, ordrutan, infobox, knappen Lätt'],
  ['--sky-deep', 'Mörkblå', 'streckad linje under tryckbara ord'],
  ['--ok', 'Rätt', 'ram, text och klart-märken'],
  ['--almost', 'Nästan', 'ram och text'],
  ['--wrong', 'Fel', 'ram och text'],
  ['--ok-bg', 'Rätt: bakgrund', 'svarsruta, rätt alternativ, knappen Bra'],
  ['--almost-bg', 'Nästan: bakgrund', 'svarsruta, varningar, knappen Svårt'],
  ['--wrong-bg', 'Fel: bakgrund', 'svarsruta, fel alternativ, knappen Igen'],
  ['--slip', 'Litet stavfel: ram', 'ljusare än Rätt'],
  ['--slip-bg', 'Litet stavfel: bakgrund', 'ljusare än Rätt'],
  ['--story-sv', 'Svenska i berättelsen', 'översättning och berättartext'],
  ['--story-cl', 'Ordagrant', 'ord för ord under italienskan'],
  ['--prev', 'Tidigare…', 'blekare berättartext i början av lektionen'],
  ['--gram', 'Dagens grammatik', 'färg och understrykning i berättelsen'],
  ['--it-blue', 'Italienska ord, blå', 'när stilen "blå" är vald'],
];

export const FONTS: [string, string][] = [
  ['system-ui, sans-serif', 'Telefonens eget (nu)'],
  ['Verdana, sans-serif', 'Verdana (bred, tydlig)'],
  ['"Trebuchet MS", sans-serif', 'Trebuchet'],
  ['Georgia, serif', 'Georgia (med klackar)'],
  ['"Segoe UI", Roboto, sans-serif', 'Segoe UI / Roboto'],
];

export const THEME_NAMES: Record<Theme, string> = { italia: 'Italia', ink: 'Bläck', venezia: 'Venezia', toscana: 'Toscana', 'italia-notte': 'Italia notte', 'venezia-notte': 'Venezia notte', 'toscana-notte': 'Toscana notte' };

export interface Draft { vars: Record<string, string>; fontScale: number; itStyle: 'italic' | 'green' | 'blue'; width: number; theme: Theme }
const EMPTY: Draft = { vars: {}, fontScale: 1, itStyle: 'italic', width: 390, theme: 'italia' };
const isTheme = (t: unknown): t is Theme => (THEMES as readonly unknown[]).includes(t);
const COLOUR_VARS = new Set(COLOURS.map(c => c[0]));

function readDraft(): Draft {
  let d = EMPTY;
  try { d = { ...EMPTY, ...(JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Draft>) }; } catch { /* a broken draft: start empty */ }
  if (!isTheme(d.theme)) d = { ...d, theme: 'italia' };
  const fromHash = /^#\/design\/(\w+)/.exec(location.hash)?.[1];
  if (isTheme(fromHash) && fromHash !== d.theme) d = { ...d, theme: fromHash, vars: withoutColours(d.vars) };
  return d;
}

function withoutColours(vars: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.entries(vars).filter(([k]) => !COLOUR_VARS.has(k)));
}

/** The stylesheet's own values for a theme: drop the draft's inline values, switch theme, read. */
function themeDefaults(theme: Theme): Record<string, string> {
  const root = document.documentElement;
  for (const v of COLOUR_VARS) root.style.removeProperty(v);
  root.dataset.theme = theme;
  const cs = getComputedStyle(root);
  return Object.fromEntries([...COLOUR_VARS, '--radius', '--font', '--lh'].map(v => [v, cs.getPropertyValue(v).trim()]));
}

/** #abc → #aabbcc (the colour picker needs six digits). */
function hex6(v: string): string {
  const s = v.trim().toLowerCase();
  return /^#[0-9a-f]{3}$/.test(s) ? '#' + [...s.slice(1)].map(c => c + c).join('') : s;
}

/** The changes as text to paste to Claude: only what differs from style.css. */
export function draftText(d: Draft): string {
  const lines = Object.entries(d.vars).map(([k, v]) => `  ${k}: ${v};`);
  const out = [];
  if (d.theme !== 'italia') out.push(`Tema: ${THEME_NAMES[d.theme]}`);
  const sel = d.theme === 'italia' ? ':root' : `html[data-theme="${d.theme}"]`;
  if (lines.length) out.push(`${sel} {\n${lines.join('\n')}\n}`);
  if (d.fontScale !== 1) out.push(`Textstorlek: ${Math.round(d.fontScale * 100)} %`);
  if (d.itStyle !== 'italic') out.push(`Italienska ord: ${d.itStyle}`);
  return out.join('\n') || 'Inga ändringar.';
}

/** A sample learner: the first three lessons passed, their words at different levels, some due today. */
export function sampleEvents(content: Content, now: number): AppEvent[] {
  const evs: AppEvent[] = [];
  const add = (e: NewEvent, daysAgo: number) => evs.push(stamp(e, now - daysAgo * DAY));
  content.lessons.slice(0, 3).forEach((L, i) => {
    const d = 30 - i * 8;
    add({ type: 'lesson-start', lessonId: L.id, practice: false }, d);
    add({ type: 'lesson-finish', lessonId: L.id, practice: false, firstTryRight: 9, firstTryChecked: 10, minutes: 9 }, d);
    L.newWords.forEach((wordId, j) => {
      const answer = (card: 'recognise' | 'produce', rating: 1 | 2 | 3 | 4, ago: number) =>
        add({ type: 'answer', wordId, card, rating, source: 'auto', where: 'lesson', lessonId: L.id }, ago);
      answer('recognise', 3, d);
      if (j % 4 === 0) { answer('recognise', 3, d - 2); answer('recognise', 3, d - 13); answer('produce', 3, d); answer('produce', 3, d - 5); }
      if (j % 4 === 1) answer('produce', 2, d);
      if (j % 4 === 2) answer('recognise', 1, 2);
      if (j % 4 === 3) { answer('recognise', 4, d - 3); answer('produce', 3, d - 3); }
    });
  });
  return evs;
}

interface FrameDef { title: string; hash?: string; special?: 'feedback' | 'anim-hand' | 'anim-paper' }

/** One frame per screen; lesson frames use the first open lesson that has that kind of step. */
export function frameList(content: Content, events: AppEvent[]): FrameDef[] {
  const state = replay(events, content);
  const open = openLessons(content, state);
  const lessons = content.lessons.filter(l => open.has(l.id));
  const first = lessons[0] ?? content.lessons[0];
  const lessonWith = (ok: (l: Content['lessons'][number]) => boolean) => lessons.find(ok);
  const out: FrameDef[] = [{ title: 'Startsidan', hash: '#/' }, { title: 'Arkiv', hash: '#/arkiv' }];
  if (first && state.lessons.get(first.id)?.finished) out.push({ title: `Arkiv: läsa (${first.id})`, hash: `#/arkiv/${first.id}` });
  if (first) out.push({ title: `Lektion: början (${first.id})`, hash: `#/lesson/${first.id}` });
  const steps: [string, string, (l: Content['lessons'][number]) => boolean][] = [
    ['chapter', 'Lektion: berättelse', l => l.chapters.length > 0],
    ['grammar', 'Lektion: grammatik', l => l.grammar.length > 0],
    ['ex-choice', 'Övning: flerval', l => l.exercises.some(e => e.type === 'choice')],
    ['ex-gap', 'Övning: lucka', l => l.exercises.some(e => e.type === 'gap')],
    ['ex-translate', 'Övning: skriv på italienska', l => l.exercises.some(e => e.type === 'translate')],
    ['ex-dictation', 'Övning: diktamen', l => l.exercises.some(e => e.type === 'dictation')],
    ['vocab', 'Lektion: nya ord', l => l.newWords.length > 0],
    ['dessert', 'Lektion: efterrätt', l => !!l.dessert],
  ];
  for (const [step, title, ok] of steps) {
    const L = lessonWith(ok);
    if (L) out.push({ title: `${title} (${L.id})`, hash: `#/lesson/${L.id}/${step}` });
  }
  out.push({ title: 'Svar: de fyra färgnivåerna', special: 'feedback' });
  out.push({ title: 'Prov: handritade svar', special: 'anim-hand' }, { title: 'Prov: papperskänsla', special: 'anim-paper' });
  const word = [...state.words.values()].find(w => w.metAt !== null && content.words[w.wordId])?.wordId;
  out.push({ title: 'Ordlista', hash: '#/ordlista' });
  if (word) out.push({ title: 'Ordsida', hash: `#/word/${word}` });
  out.push(
    { title: 'Dojo', hash: '#/dojos' },
    { title: 'Ordträning (dojo)', hash: '#/dojo' },
    { title: 'Grammatikträning', hash: '#/grammar' },
    { title: 'Skrivträning', hash: '#/write' },
    { title: 'Inställningar', hash: '#/settings' },
  );
  return out;
}

function FeedbackTiers() {
  const noop = () => {};
  return (
    <main>
      <h2>Svar</h2>
      <Feedback grade="ok" result="exact" label={LABELS.exact} answer="Sono svedese." onNext={noop} />
      <Feedback grade="ok" result="typo" label={LABELS.typo} answer="Sono svedese." onNext={noop} />
      <Feedback grade="almost" result="double" label={LABELS.double} answer="nonna" feedback="Dubbelt n: *nonna* (mormor). *Nona* betyder den nionde." onNext={noop} />
      <Feedback grade="wrong" result="wrong" label={LABELS.wrong} answer="Non sono tedesco." feedback="*Non* står före verbet: *non sono*." onNext={noop} />
    </main>
  );
}

function Frame({ def, content, events, width }: { def: FrameDef; content: Content; events: AppEvent[]; width: number }) {
  const store = useMemo(() => { const s = memoryStore(); void s.save(events); return s; }, [events]);
  const [run, setRun] = useState(0);
  let inner: ReactNode = <Screens startHash={def.hash} />;
  if (def.special === 'feedback') inner = <FeedbackTiers />;
  if (def.special === 'anim-hand') inner = <HandDrawnSample />;
  if (def.special === 'anim-paper') inner = <PaperSample />;
  return (
    <figure>
      <figcaption>{def.title} <button type="button" className="link" onClick={() => setRun(r => r + 1)}>börja om</button></figcaption>
      <div className="dframe" style={{ width }}>
        <div className="dframe-scroll">
          <AppProvider key={run} content={content} store={store} applyGlobal={false}>{inner}</AppProvider>
        </div>
      </div>
    </figure>
  );
}

export function DesignPage() {
  const [content, setContent] = useState<Content | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(readDraft);
  const [copied, setCopied] = useState<string | null>(null);
  // the app's own theme, given back on leaving; the stylesheet's values for the chosen theme, read before any change
  const [appTheme] = useState(() => document.documentElement.dataset.theme);
  const [defaults, setDefaults] = useState(() => themeDefaults(draft.theme));
  const chooseTheme = (theme: Theme) => {
    setDefaults(themeDefaults(theme));
    setDraft(d => ({ ...d, theme, vars: withoutColours(d.vars) }));
  };

  useEffect(() => {
    designMode.on = true;
    setSpeechMuted(true);
    loadContent().then(setContent).catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)));
    return () => { designMode.on = false; setSpeechMuted(false); };
  }, []);

  // apply the draft to the whole page (all frames at once), and keep it for the next visit
  useEffect(() => {
    const root = document.documentElement;
    for (const v of Object.keys(defaults)) {
      if (draft.vars[v]) root.style.setProperty(v, draft.vars[v]); else root.style.removeProperty(v);
    }
    root.style.fontSize = `${100 * draft.fontScale}%`;
    root.dataset.itstyle = draft.itStyle;
    root.dataset.theme = draft.theme; // again here: the cleanup below also runs when the theme's defaults change
    try { localStorage.setItem(KEY, JSON.stringify(draft)); } catch { /* private mode: the draft lasts until the tab closes */ }
  }, [draft, defaults]);
  // leaving the page: the app gets its own look back
  useEffect(() => () => {
    const root = document.documentElement;
    for (const v of Object.keys(defaults)) root.style.removeProperty(v);
    root.style.fontSize = '';
    if (appTheme) root.dataset.theme = appTheme; else delete root.dataset.theme;
  }, [defaults, appTheme]);

  const [now] = useState(() => Date.now());
  const events = useMemo(() => content ? sampleEvents(content, now) : [], [content, now]);
  const frames = useMemo(() => content ? frameList(content, events) : [], [content, events]);
  const setVar = (v: string, val: string) => setDraft(d => {
    const vars = { ...d.vars };
    if (val === defaults[v]) delete vars[v]; else vars[v] = val;
    return { ...d, vars };
  });
  const value = (v: string) => draft.vars[v] ?? defaults[v];
  const copy = async () => {
    const text = draftText(draft);
    setCopied(text);
    try { await navigator.clipboard.writeText(text); } catch { /* the text is shown below to copy by hand */ }
  };

  return (
    <div className="design">
      <div className="dhead">
        <h1>Designsida</h1>
        <details className="panel" open>
          <summary>Färger, text och former</summary>
          <div className="controls">
            <label>Färgtema
              <select value={draft.theme} onChange={e => chooseTheme(e.target.value as Theme)}>
                {THEMES.map(th => <option key={th} value={th}>{THEME_NAMES[th]}</option>)}
              </select>
            </label>
            {COLOURS.map(([v, name, what]) => (
              <label key={v}>
                <input type="color" value={hex6(value(v))} onChange={e => setVar(v, e.target.value)} aria-label={name} />
                <span>{name}<span className="what">{what}</span></span>
              </label>
            ))}
            <label>Textstorlek {Math.round(draft.fontScale * 100)} %
              <input type="range" min={0.85} max={1.5} step={0.05} value={draft.fontScale} onChange={e => setDraft(d => ({ ...d, fontScale: Number(e.target.value) }))} />
            </label>
            <label>Radavstånd {value('--lh')}
              <input type="range" min={1.3} max={1.9} step={0.05} value={Number(value('--lh'))} onChange={e => setVar('--lh', String(Number(e.target.value)))} />
            </label>
            <label>Rundade hörn {value('--radius')}
              <input type="range" min={0} max={24} step={1} value={parseInt(value('--radius'), 10)} onChange={e => setVar('--radius', `${e.target.value}px`)} />
            </label>
            <label>Typsnitt
              <select value={value('--font')} onChange={e => setVar('--font', e.target.value)}>
                {FONTS.map(([css, name]) => <option key={css} value={css}>{name}</option>)}
              </select>
            </label>
            <label>Italienska ord
              <select value={draft.itStyle} onChange={e => setDraft(d => ({ ...d, itStyle: e.target.value as Draft['itStyle'] }))}>
                <option value="italic">fet + kursiv</option><option value="green">fet + huvudfärgen</option><option value="blue">fet + mörkblå</option>
              </select>
            </label>
            <label>Ramens bredd
              <select value={draft.width} onChange={e => setDraft(d => ({ ...d, width: Number(e.target.value) }))}>
                <option value={360}>360 px (liten telefon)</option><option value={390}>390 px (vanlig)</option><option value={412}>412 px (stor Android)</option>
              </select>
            </label>
          </div>
        </details>
        <div className="row">
          <button type="button" className="solid" onClick={() => void copy()}>Kopiera ändringar</button>
          <button type="button" onClick={() => { setDefaults(themeDefaults('italia')); setDraft(EMPTY); setCopied(null); }}>Återställ allt</button>
          <a href="#/">← Till appen</a>
        </div>
        {copied !== null && <textarea className="copied" readOnly value={copied} aria-label="Ändringarna" onFocus={e => e.target.select()} />}
      </div>
      {error && <div className="warnbox" role="alert">Kunde inte läsa innehållet: {error}</div>}
      {!content && !error && <p className="muted">Laddar …</p>}
      <div className="frames">
        {content && frames.map(f => <Frame key={f.title} def={f} content={content} events={events} width={draft.width} />)}
      </div>
      <p className="muted" style={{ padding: '0 1rem 2rem' }}>Exempeldata: en elev som klarat de tre första lektionerna. Klick i en ram påverkar bara den ramen, aldrig dina riktiga framsteg. Ljudet är avstängt här.</p>
    </div>
  );
}
