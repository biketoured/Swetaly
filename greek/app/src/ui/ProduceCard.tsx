// Write a word in Greek: the Swedish is shown, the app checks the answer. Used in lesson reviews (känt words) and in
// the writing dojo. The Swedish never holds the answer (scripts/lib/prompts.mjs; Edvard, 2026-12-11).
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { checkTyped, formSet, LABELS, withHint, type Result } from '../engine/answer';
import type { AppEvent, Rating } from '../engine/events';
import { typedHints } from '../engine/hint';
import { useApp } from './AppContext';
import { Feedback, TypedAnswer, type FbGrade } from './answering';
import { Rich } from './parts';

export function ProduceCard({ wordId, where, lessonId, practice, onNext, onUndone }: {
  wordId: string; where: 'review' | 'dojo'; lessonId?: string; practice?: boolean;
  onNext: (wrong: boolean) => void;
  /** the answer was undone: show the word again (no "Ångra" without it) */
  onUndone?: () => void;
}) {
  const { t } = useTranslation();
  const { content, log } = useApp();
  const w = content.words[wordId];
  const knownForms = useMemo(() => formSet(content.forms), [content]);
  const [res, setRes] = useState<{ grade: FbGrade; result: string; evs: AppEvent[]; given?: string } | null>(null);
  const [overridden, setOverridden] = useState(false);
  const submit = async (text: string, dontKnow: boolean, hint = 0) => {
    if (dontKnow) {
      const evs = await log([{ type: 'dont-know', wordId, card: 'produce', where, lessonId, practice }]);
      setRes({ grade: 'dont-know', result: 'dont-know', evs });
      return;
    }
    const r = withHint(checkTyped(text, { it: w.it, accept: w.forms }, knownForms), hint);
    const rating: Rating = r.grade === 'ok' ? 3 : r.grade === 'almost' ? 2 : 1;
    const evs = await log([{ type: 'answer', wordId, card: 'produce', rating, source: 'auto', where, lessonId, practice, result: r.result, given: text, hint: hint || undefined }]);
    setRes({ grade: r.grade as FbGrade, result: r.result, evs, given: text });
  };
  return (
    <>
      <h2 className="kind">{t('ex.kind.produce')}</h2>
      <p className="prompt"><Rich text={w.prompt ?? w.sv} /></p>
      <TypedAnswer disabled={!!res} emptyMessage={LABELS.empty} hints={typedHints(w.it)}
        onSubmit={(text, hint) => { if (!text.trim()) return false; void submit(text, false, hint); return true; }}
        onDontKnow={text => void submit(text, true)} />
      {res && (
        <Feedback grade={res.grade} result={res.result} label={res.grade === 'dont-know' ? t('ex.hereIsAnswer') : LABELS[res.result as Result] ?? ''} answer={w.it} given={res.given}
          overridden={overridden}
          onOverride={async () => { setOverridden(true); await log(res.evs.map(e => ({ type: 'override' as const, target: e.id }))); }}
          onUndo={onUndone && (async () => { await log(res.evs.map(e => ({ type: 'undo' as const, target: e.id }))); onUndone(); })}
          onNext={() => onNext(res.grade === 'wrong' && !overridden)} />
      )}
    </>
  );
}
