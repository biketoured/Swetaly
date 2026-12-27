// Small building blocks shared by the screens.
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { GlossPart, GrammarPoint, Note, VerbExample } from '../content/types';
import { say } from './speech';
import { useTap, type TapApi } from './tapContext';

export function SpeakerIcon() {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
      <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function PlayButton({ text, slow = false, label }: { text: string; slow?: boolean; label?: string }) {
  const { t } = useTranslation();
  return (
    <button type="button" className="small play" aria-label={label ?? t('common.listen')} onClick={e => { e.stopPropagation(); say(text, { slow }); }}>
      {slow ? t('common.slow') : <SpeakerIcon />}
    </button>
  );
}

/**
 * Swedish text with Greek words marked *…* by the author (Edvard, 2026-12-10): notes, note and grammar titles,
 * word meanings, feedback, hints and desserts. Marked words get lang="el" and the learner's chosen style
 * (Settings: bold + italics, bold + the main colour, bold + dark blue). Unmarked text is plain.
 * Tap-to-know (Edvard, 2026-12-12): each marked word the dictionary knows opens the tap bar (meaning + sound);
 * a marked phrase in the dictionary (*με λένε*) is one target. A marked word the dictionary doesn't know is
 * only said aloud (tap-to-hear, 2026-12-12). Dotted underline on both.
 * `speak={false}` where the text sits inside something already tappable (an Ordlista row is a button).
 */
export function Rich({ text, speak = true }: { text: string | null | undefined; speak?: boolean }) {
  const api = useTap();
  if (!text) return null;
  const parts = text.split(/\*([^*\n]+)\*/);
  return <>{parts.map((p, i) => {
    if (i % 2 === 0) return p;
    if (!speak) return <b key={i} className="itw" lang="el">{p}</b>;
    const known = api?.marks[p];
    if (known && api) return <b key={i} className="itw" lang="el"><TapParts parts={known} api={api} /></b>;
    if (!sayable(p)) return <b key={i} className="itw" lang="el">{p}</b>;
    const play = (e: { stopPropagation: () => void }) => { e.stopPropagation(); say(p); };
    return (
      <b key={i} className="itw say" lang="el" role="button" tabIndex={0} onClick={play}
        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(e); } }}>{p}</b>
    );
  })}</>;
}

/** Glossed words as tap targets; the spaces and unknown words between them stay plain. */
function TapParts({ parts, api }: { parts: GlossPart[]; api: TapApi }) {
  return <>{parts.map((q, j) => {
    if (!q.g) return q.t;
    const open = (e: { stopPropagation: () => void }) => { e.stopPropagation(); api.tap({ key: q.g!, text: q.t }); };
    return (
      <span key={j} className="tap" role="button" tabIndex={0} onClick={open}
        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(e); } }}>{q.t}</span>
    );
  })}</>;
}

/** A whole Greek line (a note example), tappable word by word like a story line. */
export function ItLine({ text }: { text: string }) {
  const api = useTap();
  const known = api?.marks[text];
  return known && api ? <TapParts parts={known} api={api} /> : <>{text}</>;
}

/** Endings (*-ος*, *-ω*) and single letters (*χ*, but not the articles *ο* and *η*) are not words to listen to. */
export function sayable(p: string): boolean {
  const w = p.trim();
  return !/^-|-$/.test(w) && ([...w].length > 1 || /^[οηήΟΗΉ]$/.test(w));
}

function Examples({ ex }: { ex?: { it: string; sv: string }[] }) {
  return <>{(ex ?? []).map((e, i) => <span key={i}><br /><i lang="el"><ItLine text={e.it} /></i> – {e.sv}</span>)}</>;
}

/** A note's table: headings across the top, the first column as row headings, Greek words marked *…*. */
function NoteTable({ t }: { t: NonNullable<Note['table']> }) {
  return (
    <table className="notetable">
      {t.caption && <caption><Rich text={t.caption} /></caption>}
      <thead><tr>{t.headers.map((h, i) => <th key={i} scope="col"><Rich text={h} /></th>)}</tr></thead>
      <tbody>{t.rows.map((r, i) => (
        <tr key={i}>{r.map((c, j) => j === 0 ? <th key={j} scope="row"><Rich text={c} /></th> : <td key={j}><Rich text={c} /></td>)}</tr>
      ))}</tbody>
    </table>
  );
}

export function NoteBox({ n }: { n: Note }) {
  const { t } = useTranslation();
  return (
    <div className="note">
      {n.title && <><b><Rich text={n.title} /></b><br /></>}
      <Rich text={n.text} />
      {n.table && <NoteTable t={n.table} />}
      <Examples ex={n.examples} />
      {n.more && (
        <details><summary>{t('common.readMore')}</summary><Rich text={n.more.text} /><Examples ex={n.more.examples} /></details>
      )}
    </div>
  );
}

/** One grammar point, or one part of it; `skip` = note ids already shown with the chapter just before. */
export function GrammarView({ g, part = null, skip = new Set<string>() }: { g: GrammarPoint; part?: number | null; skip?: Set<string> }) {
  const blocks = g.blocks.filter(b => (part === null || (b.part ?? 1) === part) && !(b.type === 'note' && b.id && skip.has(b.id)));
  if (!blocks.length) return null;
  const sub = part !== null && g.parts.length > 1 ? g.parts[part - 1] : '';
  return (
    <section>
      <h3><Rich text={sub || g.title} /></h3>
      {blocks.map((b, i) => {
        if (b.type === 'table') return (
          <table key={i}><thead><tr>{b.headers!.map((h, j) => <th key={j}>{h}</th>)}</tr></thead>
            <tbody>{b.rows!.map((r, j) => <tr key={j}>{r.map((c, k) => <td key={k} lang={k === 1 ? 'el' : undefined}>{c}</td>)}</tr>)}</tbody></table>
        );
        if (b.type === 'rule') return <p key={i}><Rich text={b.text} /></p>;
        return <NoteBox key={i} n={b as unknown as Note} />;
      })}
    </section>
  );
}

/** The six persons of one tense: the "verb tree" (Edvard, 2026-12-10: only the tapped tense, plus the dictionary form). */
export function VerbTree({ infinitive, tenseName, table, persons, highlight, examples }: {
  infinitive: string; tenseName: string; table: string[]; persons: string[]; highlight?: number[];
  /** example sentences, shown in the tapped person (the first person when none was tapped) */
  examples?: VerbExample[];
}) {
  const shown = highlight?.[0] ?? 0;
  return (
    <div className="verbtree">
      <div><b lang="el">{infinitive}</b> · {tenseName}</div>
      <table><tbody>
        {table.map((f, i) => (
          <tr key={i} className={highlight?.includes(i) ? 'hl' : undefined}>
            <td lang="el">{persons[i]}</td><td lang="el"><b>{f}</b>{highlight?.includes(i) ? ' ◀' : ''}</td><td><PlayButton text={`${persons[i].split('/')[0]} ${f}`} /></td>
          </tr>
        ))}
      </tbody></table>
      {examples && examples.length > 0 && (
        <ul className="verbex">
          {examples.map((x, i) => <li key={i}><span lang="el">{x.it[shown]}</span> <PlayButton text={x.it[shown]} /><br /><span className="muted">{x.sv[shown]}</span></li>)}
        </ul>
      )}
    </div>
  );
}

export function TopBar({ title, progress, onLeave }: { title: string; progress?: number; onLeave: () => void }) {
  const { t } = useTranslation();
  return (
    <>
      <div className="top">
        <button type="button" className="link" onClick={onLeave}>← {t('common.back')}</button>
        <span className="title">{title}</span>
      </div>
      {progress !== undefined && <div className="bar" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}><div style={{ width: `${Math.round(progress * 100)}%` }} /></div>}
    </>
  );
}

export function Collapsible({ summary, children }: { summary: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" className="link" aria-expanded={open} onClick={() => setOpen(!open)}>{summary}</button>
      {open && children}
    </div>
  );
}
