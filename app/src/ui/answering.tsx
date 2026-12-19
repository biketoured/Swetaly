// Answer widgets shared by lessons, lesson reviews and the dojo.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { Grid, Word } from '../content/types';
import type { BlankOutcome } from '../engine/grade';
import { checkTyped } from '../engine/answer';
import { spokenHint } from '../engine/hint';
import { useApp } from './AppContext';
import type { Rating } from '../engine/events';
import { PlayButton, Rich } from './parts';
import { isSlip } from '../engine/answer';
import { say } from './speech';
import { designMode } from './designMode';
import { Check, Cross, MarkedAnswer } from './marks';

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
          <p className="prompt"><Rich text={word.sv} /></p>
          {notes.map((n, i) => <div className="note" key={i}>{n.title && <><b><Rich text={n.title} /></b><br /></>}<Rich text={n.text} /></div>)}
          <p className="muted">{t('rate.how')}</p>
          <div className="row rate">
            {([1, 2, 3, 4] as Rating[]).map(r => (
              <button type="button" key={r} className={`r${r}`} onClick={() => onRate(r)}>{t(`rate.r${r}`)}</button>
            ))}
          </div>
          {onKnown && <button type="button" className="known" onClick={onKnown}>{t('rate.known')}</button>}
        </>
      )}
    </div>
  );
}

const ACCENTS = ['à', 'è', 'é', 'ì', 'ò', 'ù', "'"];

/** Picks 2 or 3 of the six persons to blank, at random (Edvard, 2026-12-10). */
export function pickBlanks(rand: () => number = Math.random): number[] {
  const count = rand() < 0.5 ? 2 : 3;
  const all = [0, 1, 2, 3, 4, 5];
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  return all.slice(0, count).sort((a, b) => a - b);
}

/**
 * A verb grid: the six persons of one verb in one tense, 2–3 forms blank. Each blank is checked on its own with the
 * usual answer checker (accents, double consonants, typos), and marked with a hand-drawn check or cross beside the row.
 */
export function GridAnswer({ grid, e, knownForms, disabled, onSubmit, onDontKnow }: {
  grid: Grid; e: { common_errors: { it: string; result: string | null; feedback?: string }[] }; knownForms: Set<string>;
  disabled: boolean; onSubmit: (blanks: BlankOutcome[]) => void; onDontKnow: () => void;
}) {
  const { t } = useTranslation();
  const { content } = useApp();
  const [blanks] = useState(() => pickBlanks());
  const [values, setValues] = useState<Record<number, string>>({});
  const [results, setResults] = useState<BlankOutcome[] | null>(null);
  const [msg, setMsg] = useState('');
  const [focus, setFocus] = useState(blanks[0]);
  const refs = useRef<Record<number, HTMLInputElement | null>>({});
  const insert = (c: string) => {
    const el = refs.current[focus]; if (!el) return;
    const v = values[focus] ?? '';
    const s = el.selectionStart ?? v.length, end = el.selectionEnd ?? s;
    setValues(x => ({ ...x, [focus]: v.slice(0, s) + c + v.slice(end) }));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(s + 1, s + 1); });
  };
  const submit = () => {
    if (blanks.some(p => !(values[p] ?? '').trim())) { setMsg(t('ex.fillAll')); return; }
    setMsg('');
    const out = blanks.map(p => {
      const r = checkTyped(values[p], { it: grid.forms[p], common_errors: e.common_errors }, knownForms);
      const grade = r.grade === 'ok' || r.grade === 'almost' ? r.grade : 'wrong';
      return { person: p, given: values[p], grade, result: r.result } as BlankOutcome;
    });
    setResults(out);
    onSubmit(out);
  };
  const off = disabled || !!results;
  return (
    <>
      <p className="prompt"><span lang="it">{grid.infinitive}</span> · {grid.tenseName}</p>
      {grid.models.length > 0 && (
        <details><summary>{t('ex.gridModels', { verbs: grid.models.map(m => m.it).join(', ') })}</summary>
          {grid.models.map(m => (
            <table key={m.it} className="vt"><tbody>{m.forms.map((f, i) => <tr key={i}><td lang="it">{content.persons[i]}</td><td lang="it">{f}</td></tr>)}</tbody></table>
          ))}
        </details>
      )}
      <table className="vt grid"><tbody>
        {grid.forms.map((f, i) => {
          const res = results?.find(r => r.person === i);
          return (
            <tr key={i}>
              <td lang="it">{content.persons[i]}</td>
              <td lang="it">{blanks.includes(i)
                ? <input ref={el => { refs.current[i] = el; }} type="text" lang="it" value={values[i] ?? ''} disabled={off}
                    aria-label={t('ex.gridBlank', { person: content.persons[i] })}
                    autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false}
                    onFocus={() => setFocus(i)} onChange={ev => setValues(x => ({ ...x, [i]: ev.target.value }))}
                    onKeyDown={ev => { if (ev.key === 'Enter') submit(); }} />
                : <b>{f}</b>}
              </td>
              <td aria-live="polite">{res && (res.grade === 'ok' ? <><Check /><span className="sronly">{t('ex.rightAnswer')}</span></> : <><Cross /><span className="sronly">{t('ex.yourWrong')}</span> <span lang="it">{f}</span></>)}</td>
            </tr>
          );
        })}
      </tbody></table>
      <div className="accents">{ACCENTS.map(c => <button type="button" key={c} className="small" disabled={off} onClick={() => insert(c)}>{c}</button>)}</div>
      <div className="row">
        <button type="button" disabled={off} onClick={onDontKnow}>{t('ex.dontKnow')}</button>
        <button type="button" className="solid" disabled={off} onClick={submit}>{t('ex.check')}</button>
      </div>
      {msg && <p className="muted" role="status">{msg}</p>}
    </>
  );
}

/**
 * A text field for Italian with accent buttons, "Vet inte", "Ledtråd" and "Kontrollera". The clue is grey letters in
 * the empty field, and is gone once the learner types (Edvard, 2026-12-11: C6). `hints`: the clues, one per tap.
 */
export function TypedAnswer({ onSubmit, onDontKnow, disabled, emptyMessage, hints }: {
  hints: string[]; onSubmit: (text: string, hint: number) => boolean; onDontKnow: (text: string) => void; disabled: boolean; emptyMessage: string;
}) {
  const { t } = useTranslation();
  const [value, setValue] = useState('');
  const [msg, setMsg] = useState('');
  const [level, setLevel] = useState(0);
  // tapped with text in the field: the clue is shown below it until the next letter, so nothing typed is lost
  const [below, setBelow] = useState(false);
  const clue = level > 0 ? hints[level - 1] : null;
  const ref = useRef<HTMLInputElement>(null);
  const submit = () => { if (!onSubmit(value, level)) setMsg(emptyMessage); else setMsg(''); };
  const insert = (c: string) => {
    const el = ref.current; if (!el) return;
    const s = el.selectionStart ?? value.length, e = el.selectionEnd ?? s;
    const v = value.slice(0, s) + c + value.slice(e);
    setValue(v); setBelow(false);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(s + 1, s + 1); });
  };
  return (
    <>
      <div className="typed">
        <input ref={ref} type="text" lang="it" value={value} disabled={disabled} aria-label={t('ex.yourAnswer')}
          autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} enterKeyHint="done"
          onChange={e => { setValue(e.target.value); setBelow(false); }} onKeyDown={e => { if (e.key === 'Enter') submit(); }} />
        {/* kept (invisible) while typing, so the field doesn't change height under the finger */}
        {clue && <span className={`clue${value ? ' off' : ''}`} lang="it" aria-hidden="true">{clue}</span>}
      </div>
      {clue && value && below && <p className="clue" lang="it" aria-hidden="true">{clue}</p>}
      <span className="sronly" role="status">{clue ? t('ex.hintSays', { hint: spokenHint(clue) }) : ''}</span>
      <div className="accents">{ACCENTS.map(c => <button type="button" key={c} className="small" disabled={disabled} onClick={() => insert(c)}>{c}</button>)}</div>
      <div className="row">
        <button type="button" disabled={disabled} onClick={() => onDontKnow(value)}>{t('ex.dontKnow')}</button>
        {hints.length > 0 && <button type="button" disabled={disabled || level >= hints.length} onClick={() => { setLevel(x => x + 1); setBelow(!!value); }}>{t('ex.hint')}</button>}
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
// Marks (2026-12-20, marks.tsx): a hand-drawn check (right) or cross (wrong) by the label; the shown answer is
// underlined, or the letters that differ from `given` are circled (slips and "almost").
export function Feedback({ grade, result, label, answer, given, feedback, children, onNext, onOverride, onUndo, overridden }: {
  grade: FbGrade; result?: string; label: string; answer?: string | null; given?: string; feedback?: string; children?: ReactNode;
  onNext: () => void; onOverride?: () => void; onUndo?: () => void; overridden?: boolean;
}) {
  const { t } = useTranslation();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!designMode.on) ref.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }); }, []);
  const mark = grade === 'ok' ? <Check /> : grade === 'wrong' ? <Cross /> : null;
  const circle = (grade === 'ok' && isSlip(result)) || grade === 'almost';
  return (
    <div ref={ref} className={`fb ${grade === 'dont-know' ? '' : grade}${grade === 'ok' && isSlip(result) ? ' slip' : ''}${grade === 'ok' && (result === 'exact' || result === 'accepted-variant') ? ' exact' : ''}`} role="status">
      <div className="label">{mark}{label}</div>
      {answer && <div className="answer"><span lang="it"><MarkedAnswer answer={answer} given={given} circle={circle} /></span> <PlayButton text={answer} /></div>}
      {feedback && <p><Rich text={feedback} /></p>}
      {children}
      {onOverride && result !== 'hint' && (grade === 'wrong' || grade === 'almost') && (
        <button type="button" className="link" disabled={overridden} onClick={onOverride}>{overridden ? t('ex.overridden') : t('ex.override')}</button>
      )}
      {onUndo && <button type="button" className="link" onClick={onUndo}>{t('ex.undo')}</button>}
      <button type="button" className="primary" onClick={onNext}>{t('common.continue')}</button>
    </div>
  );
}
