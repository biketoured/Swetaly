// A word's detail screen (W4, minimal): meaning, audio, both levels, verb tables, the note (the author's
// default, which the learner can change; Edvard, 2026-12-10) and "Ångra Kan redan" (2026-12-10).
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useApp } from './AppContext';
import { recognitionLevel, productionLevel, LEVEL_ICON } from '../engine/levels';
import { PlayButton, Rich, TopBar, VerbTree } from './parts';

export function WordScreen({ wordId, onBack }: { wordId: string; onBack: () => void }) {
  const { t } = useTranslation();
  const { content, state, log } = useApp();
  const w = content.words[wordId];
  const ws = state.words.get(wordId);
  const authorText = w?.notes.map(n => (n.title ? `${n.title}: ` : '') + n.text).join('\n\n') ?? '';
  const [draft, setDraft] = useState<string>(ws?.note ?? authorText);
  const [saved, setSaved] = useState(false);
  if (!w) return <main><TopBar title="" onLeave={onBack} /><p>{t('words.notFound')}</p></main>;
  const rl = ws ? recognitionLevel(ws) : 0, pl = ws ? productionLevel(ws) : 0;
  const save = async (text: string | null) => {
    await log([{ type: 'note', wordId, text: text === authorText ? null : text }]);
    if (text === null) setDraft(authorText);
    setSaved(true);
  };
  return (
    <main>
      <TopBar title={t('nav.words')} onLeave={onBack} />
      <h1 lang="it">{w.it} <PlayButton text={w.it} /></h1>
      <p className="prompt"><Rich text={w.sv} /></p>
      <p><span aria-hidden="true">{LEVEL_ICON[rl]}</span> {t('words.known')}: {t(`words.level.known.${rl}`)}<br />
        <span aria-hidden="true">{LEVEL_ICON[pl]}</span> {t('words.mastered')}: {t(`words.level.mastered.${pl}`)}</p>
      {ws?.knownTag && (
        <div className="infobox">
          {t('words.taggedKnown')}{' '}
          <button type="button" className="link" onClick={() => void log([{ type: 'unknown', wordId }])}>{t('words.undoKnown')}</button>
        </div>
      )}
      {w.tables && Object.entries(w.tables).map(([tense, table]) => (
        <VerbTree key={tense} infinitive={w.it} tenseName={content.tenses[tense] ?? tense} table={table} persons={content.persons} examples={w.examples?.[tense]} />
      ))}
      <h3>{t('words.note')}</h3>
      <p className="muted">{t('words.noteHelp')}</p>
      <textarea value={draft} onChange={e => { setDraft(e.target.value); setSaved(false); }} aria-label={t('words.note')} />
      <div className="row">
        <button type="button" onClick={() => void save(null)} disabled={!ws?.note}>{t('words.noteReset')}</button>
        <button type="button" className="solid" onClick={() => void save(draft.trim() ? draft : null)}>{t('common.save')}</button>
      </div>
      {saved && <p className="muted" role="status">{t('common.saved')}</p>}
    </main>
  );
}
