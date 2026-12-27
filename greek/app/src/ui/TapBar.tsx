// The tap-word bar at the bottom (Edvard's five parts, 2026-12-09/10). A lookup is free and neutral:
// it is logged, but never changes FSRS (decided 2026-12-05).
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { tapInfo } from '../content/lookup';
import { useApp } from './AppContext';
import { PlayButton, Rich, VerbTree } from './parts';
import { say } from './speech';
import { TapCtx, useTap, type TapApi, type Tapped } from './tapContext';

export type { Tapped };

/** One tap bar for every screen inside it. It closes when `resetKey` changes (a new screen). */
export function TapProvider({ resetKey, children }: { resetKey?: string; children: ReactNode }) {
  const { content } = useApp();
  const [tapped, setTapped] = useState<Tapped | null>(null);
  const [lastKey, setLastKey] = useState(resetKey);
  if (lastKey !== resetKey) { setLastKey(resetKey); setTapped(null); }
  const api = useMemo<TapApi>(() => ({ tap: setTapped, close: () => setTapped(null), marks: content.marks ?? {} }), [content]);
  return (
    <TapCtx.Provider value={api}>
      {children}
      <TapBar tapped={tapped} onClose={() => setTapped(null)} />
    </TapCtx.Provider>
  );
}

/** Inside a lesson: taps are logged with the lesson's id. */
export function TapScope({ lessonId, children }: { lessonId: string; children: ReactNode }) {
  const parent = useTap();
  const api = useMemo<TapApi | null>(() => parent && { ...parent, tap: t => parent.tap({ ...t, lessonId }) }, [parent, lessonId]);
  return <TapCtx.Provider value={api}>{children}</TapCtx.Provider>;
}

export function TapBar({ tapped, onClose }: { tapped: Tapped | null; onClose: () => void }) {
  const { t } = useTranslation();
  const { content, state, log } = useApp();
  const [tree, setTree] = useState(false);
  const [showNotes, setShowNotes] = useState(false);

  // A new tap closes the verb tree and the note, says the word and logs the lookup.
  useEffect(() => {
    // eslint-disable-next-line react/set-state-in-effect
    setTree(false);
    setShowNotes(false);
    if (tapped) {
      say(tapped.text);
      void log([{ type: 'lookup', key: tapped.key, lessonId: tapped.lessonId }]);
    }
    // log is stable per store; only a new tap should log
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tapped]);

  if (!tapped) return null;
  if (tapped.key === 'name') {
    return <div className="gloss" role="dialog" aria-label={t('tap.label')}><div className="inner"><div className="txt"><b lang="el">{tapped.text}</b>{t('tap.name')}</div><button type="button" className="small" aria-label={t('common.close')} onClick={onClose}>✕</button></div></div>;
  }
  const info = tapInfo(content, tapped.key, tapped.text);
  if (!info) return null;
  // 5: the learner's own note replaces the author's note for that word
  const notes = info.wordIds.flatMap(id => {
    const own = state.words.get(id)?.note;
    if (own) return [{ key: `${id}-own`, title: t('tap.yourNote'), text: own }];
    return info.authorNotes.filter(n => n.wordId === id).map((n, i) => ({ key: `${id}-${i}`, title: n.title, text: n.text }));
  });
  const gr = info.grammar[0];
  // είναι is both "she is" and "they are": every person the tapped form fits
  const persons = info.grammar.filter(g => g.wordId === gr.wordId && g.tense === gr.tense).map(g => g.person);
  return (
    <div className="gloss" role="dialog" aria-label={t('tap.label')}>
      <div className="inner">
        <div className="txt">
          <b lang="el">{info.text}</b>
          <span><Rich text={info.meaning} /></span>
        </div>
        <PlayButton text={info.text} />
        <button type="button" className="small" aria-label={t('common.close')} onClick={onClose}>✕</button>
      </div>
      {gr && (
        <div className="gloss-more">
          <p>{t('tap.grammarLine', { form: info.text, person: persons.map(p => content.personsSv[p]).join(', '), personIt: persons.map(p => content.persons[p]).join(', '), infinitive: gr.infinitive, tense: gr.tenseName })}</p>
          <button type="button" className="link" aria-expanded={tree} onClick={() => setTree(!tree)}>{tree ? t('tap.hideTree') : t('tap.showTree')}</button>
          {tree && <VerbTree infinitive={gr.infinitive} tenseName={gr.tenseName} table={gr.table} persons={content.persons} highlight={persons} examples={content.words[gr.wordId]?.examples?.[gr.tense]} />}
        </div>
      )}
      {notes.length > 0 && (
        <div className="gloss-more">
          {/* Short notes show at once; long ones fold, so the bar never hides the story (smoke test 2026-12-10). */}
          {notes.reduce((n, x) => n + x.text.length, 0) <= 160 || showNotes
            ? notes.map(n => <p key={n.key}>{n.title && <b><Rich text={n.title} />: </b>}<Rich text={n.text} /></p>)
            : <button type="button" className="link" onClick={() => setShowNotes(true)}>{t('tap.showNote')}</button>}
        </div>
      )}
    </div>
  );
}
