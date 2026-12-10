// Answer widgets shared by lessons, lesson reviews and the dojo.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { Word } from '../content/types';
import type { Rating } from '../engine/events';
import { PlayButton, Rich } from './parts';
import { isSlip } from '../engine/answer';
import { say } from './speech';

/** Italian word → reveal the meaning → rate yourself (Igen / Svårt / Bra / Lätt), optionally "Kan redan". */
export function RevealCard({ word, note, onRate, onKnown, attempt = 1 }: {
  word: Word; note?: string | null; onRate: (r: Rating) => void; onKnown?: () => void; attempt?: number;
}) {
  const { t } = useTranslation();
  const [shown, setShown] = useState(false);
  // A new word (or a second attempt) hides the answer again and says the word.
  // eslint-disable-next-line react/set-state-in-effect
  useEffect(() => { setShown(false); say(word.it); }, [word.id, word.it, attempt]);
  const notes = note ? [{ title: t('tap.yourNote'), text: note }] : word.notes;
  return (
    <div className="reveal">
      <p className="big" lang="it">{word.it}</p>
      <div className="row"><PlayButton text={word.it} /></div>
      {!shown ? (
        <button type="button" className="primary" onClick={() => setShown(true)}>{t('rate.show')}</button>
      ) : (
        <>
          <p className="prompt">{word.sv}</p>
          {notes.map((n, i) => <div className="note" key={i}>{n.title && <><b>{n.title}</b><br /></>}<Rich text={n.text} /></div>)}
          <p className="muted">{t('rate.how')}</p>
          <div className="row rate">
            {([1, 2, 3, 4] as Rating[]).map(r => (
              <button type="button" key={r} onClick={() => onRate(r)}>{t(`rate.r${r}`)}</button>
            ))}
          </div>
          {onKnown && <button type="button" className="known" onClick={onKnown}>{t('rate.known')}</button>}
        </>
      )}
    </div>
  );
}

const ACCENTS = ['à', 'è', 'é', 'ì', 'ò', 'ù', "'"];

/** A text field for Italian with accent buttons, "Vet inte" and "Kontrollera". */
export function TypedAnswer({ onSubmit, onDontKnow, disabled, emptyMessage }: {
  onSubmit: (text: string) => boolean; onDontKnow: (text: string) => void; disabled: boolean; emptyMessage: string;
}) {
  const { t } = useTranslation();
  const [value, setValue] = useState('');
  const [msg, setMsg] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  const submit = () => { if (!onSubmit(value)) setMsg(emptyMessage); else setMsg(''); };
  const insert = (c: string) => {
    const el = ref.current; if (!el) return;
    const s = el.selectionStart ?? value.length, e = el.selectionEnd ?? s;
    const v = value.slice(0, s) + c + value.slice(e);
    setValue(v);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(s + 1, s + 1); });
  };
  return (
    <>
      <input ref={ref} type="text" lang="it" value={value} disabled={disabled} aria-label={t('ex.yourAnswer')}
        autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} enterKeyHint="done"
        onChange={e => setValue(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') submit(); }} />
      <div className="accents">{ACCENTS.map(c => <button type="button" key={c} className="small" disabled={disabled} onClick={() => insert(c)}>{c}</button>)}</div>
      <div className="row">
        <button type="button" disabled={disabled} onClick={() => onDontKnow(value)}>{t('ex.dontKnow')}</button>
        <button type="button" className="solid" disabled={disabled} onClick={submit}>{t('ex.check')}</button>
      </div>
      {msg && <p className="muted" role="status">{msg}</p>}
    </>
  );
}

export type FbGrade = 'ok' | 'almost' | 'wrong' | 'dont-know';

/** Feedback after a checked answer: a text label as well as the colour (never colour alone). */
// Colours (Edvard, 2026-12-10): dark green = exact; light green = right with a forgiven slip (typo, harmless
// accent); yellow = "almost" (double consonant, meaning-changing accent; Svårt); red = wrong.
export function Feedback({ grade, result, label, answer, feedback, children, onNext, onOverride, onUndo, overridden }: {
  grade: FbGrade; result?: string; label: string; answer?: string | null; feedback?: string; children?: ReactNode;
  onNext: () => void; onOverride?: () => void; onUndo?: () => void; overridden?: boolean;
}) {
  const { t } = useTranslation();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }); }, []);
  const mark = grade === 'ok' ? '✓ ' : grade === 'wrong' ? '✗ ' : '';
  return (
    <div ref={ref} className={`fb ${grade === 'dont-know' ? '' : grade}${grade === 'ok' && isSlip(result) ? ' slip' : ''}`} role="status">
      <div className="label">{mark}{label}</div>
      {answer && <div className="answer"><span lang="it">{answer}</span> <PlayButton text={answer} /></div>}
      {feedback && <p>{feedback}</p>}
      {children}
      {onOverride && (grade === 'wrong' || grade === 'almost') && (
        <button type="button" className="link" disabled={overridden} onClick={onOverride}>{overridden ? t('ex.overridden') : t('ex.override')}</button>
      )}
      {onUndo && <button type="button" className="link" onClick={onUndo}>{t('ex.undo')}</button>}
      <button type="button" className="primary" onClick={onNext}>{t('common.continue')}</button>
    </div>
  );
}
