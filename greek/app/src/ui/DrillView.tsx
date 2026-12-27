// One grammar question: a story sentence with one word blanked (the grammar dojo, and lessons). Articles,
// prepositions and case forms are buttons; verb forms are typed. The Swedish and the person are always shown, so only one answer fits.
import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Drill } from '../content/types';
import type { AppEvent } from '../engine/events';
import { checkTyped, formSet, LABELS, norm, withHint, type Result } from '../engine/answer';
import { verbHints } from '../engine/hint';
import { useApp } from './AppContext';
import { Feedback, TypedAnswer, type FbGrade } from './answering';
import { GrammarView } from './parts';
import { Check, Cross } from './marks';

const KIND = { verb: 'grammarDojo.verb', article: 'grammarDojo.article', case: 'grammarDojo.case', preposition: 'grammarDojo.preposition' } as const;

export function DrillView({ drill: d, where, lessonId, practice = false, onNext, onUndone }: {
  drill: Drill; where: 'dojo' | 'review'; lessonId?: string; practice?: boolean;
  onNext: () => void;
  /** the answer was undone: show the question again. No "Ångra" without it (the grammar dojo has none, Edvard 2026-12-12) */
  onUndone?: () => void;
}) {
  const { t } = useTranslation();
  const { content, log } = useApp();
  const [res, setRes] = useState<{ grade: FbGrade; result: string; evs: AppEvent[]; given?: string } | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const [overridden, setOverridden] = useState(false);
  const busy = useRef(false);
  const w = d.word ? content.words[d.word] : null;
  const table = w && d.tense ? w.tables?.[d.tense] : null;
  const known = useMemo(() => formSet([...content.forms, ...(table ?? [])]), [content, table]);
  const point = useMemo(() => content.lessons.flatMap(l => l.grammar).find(g => g.id === d.point), [content, d.point]);

  const answer = async (grade: FbGrade, result: string, given?: string, hint = 0) => {
    if (busy.current) return; busy.current = true;
    const evs = await log([{ type: 'grammar', pointId: d.point, drillId: d.id, grade, where, lessonId, practice, result, given, hint: hint || undefined }]);
    setRes({ grade, result, evs, given });
  };
  const typed = (text: string, hint: number): boolean => {
    // "εγώ μένω" is as right as "μένω"
    const subjects = d.person === undefined ? [] : (content.persons[d.person] ?? '').split('/');
    const r = withHint(checkTyped(text, { it: d.answer, accept: subjects.map(s => `${s} ${d.answer}`) }, known), hint);
    if (r.grade === 'empty') return false;
    void answer(r.grade, r.result, text, hint);
    return true;
  };
  const [before, after = ''] = d.it.split('___');

  return (
    <>
      <h2 className="kind">{t(KIND[d.kind])}</h2>
      <p className="gapline" lang="el">{before}<span className="blank" aria-label={t('ex.gap')} />{after}</p>
      <p className="muted">{d.sv}</p>
      {d.kind === 'verb' && w && (
        <p className="drillverb"><b lang="el">{w.it}</b> · {content.tenses[d.tense!] ?? d.tense}{d.person !== undefined && <> · {content.personsSv[d.person]}</>}</p>
      )}
      {d.kind !== 'verb' ? (
        <>
          {(d.options ?? []).map(o => {
            const isRight = !!res && norm(o) === norm(d.answer), isWrong = !!res && chosen === o && !isRight;
            return (
              <button type="button" key={o} lang="el" disabled={!!res} className={`opt${isRight ? ' right' : ''}${isWrong ? ' chosen-wrong' : ''}`}
                aria-label={isRight ? `${o} – ${t('ex.rightAnswer')}` : isWrong ? `${o} – ${t('ex.yourWrong')}` : undefined}
                onClick={() => { setChosen(o); const ok = norm(o) === norm(d.answer); void answer(ok ? 'ok' : 'wrong', ok ? 'exact' : 'wrong', o); }}>
                {isRight && <Check />}{isWrong && <Cross />}{o}
              </button>
            );
          })}
          <div className="row"><button type="button" disabled={!!res} onClick={() => void answer('dont-know', 'dont-know')}>{t('ex.dontKnow')}</button></div>
        </>
      ) : (
        <TypedAnswer disabled={!!res} emptyMessage={LABELS.empty} hints={verbHints(d.answer, w?.it ?? '', d.tense, d.person)} onSubmit={typed} onDontKnow={text => void answer('dont-know', 'dont-know', text)} />
      )}
      {res && (
        <Feedback grade={res.grade} result={res.result} overridden={overridden} answer={d.full} given={res.given}
          label={res.grade === 'dont-know' ? t('ex.hereIsAnswer') : LABELS[res.result as Result] ?? ''}
          feedback={res.grade === 'wrong' ? t('grammarDojo.missed') : undefined}
          onOverride={async () => { setOverridden(true); await log(res.evs.map(e => ({ type: 'override' as const, target: e.id }))); }}
          onUndo={onUndone && (async () => { await log(res.evs.map(e => ({ type: 'undo' as const, target: e.id }))); onUndone(); })}
          onNext={onNext}>
          {point && <details><summary>{t('grammarDojo.rule')}</summary><GrammarView g={point} /></details>}
        </Feedback>
      )}
    </>
  );
}
