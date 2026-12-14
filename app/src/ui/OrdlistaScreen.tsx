// Ordlista (Edvard, 2026-12-09): two sections, Kända ord (recognition levels) and Bemästrade ord (production
// levels), grouped by level, A–Z inside each group. Only words the learner has met are listed, plus one line
// about the words still to come. The dojo starts from here.
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useApp } from './AppContext';
import { recognitionLevel, productionLevel, LEVEL_ICON, type Level } from '../engine/levels';
import { dojoQueue } from '../engine/queues';
import { Rich, TopBar } from './parts';

const sortKey = (it: string) => it.toLowerCase().replace(/^(il|lo|la|l'|i|gli|le|un|una|uno|un')\s+/, '').replace(/^l'/, '');

export function OrdlistaScreen({ go, onBack }: { go: (hash: string) => void; onBack: () => void }) {
  const { t } = useTranslation();
  const { content, state, now, settings } = useApp();
  const [tab, setTab] = useState<'known' | 'mastered'>('known');
  const met = [...state.words.values()].filter(w => content.words[w.wordId] && (w.metAt !== null || w.knownTag));
  const metIds = new Set(met.map(w => w.wordId));
  const toCome = Object.values(content.words).filter(w => w.taughtIn && !metIds.has(w.id)).length;
  const due = dojoQueue(content, state, now()).length;
  const levelOf = tab === 'known' ? recognitionLevel : productionLevel;
  const groups = ([3, 2, 1, 0] as Level[]).map(lvl => ({
    lvl,
    words: met.filter(w => levelOf(w) === lvl).map(w => content.words[w.wordId]).sort((a, b) => sortKey(a.it).localeCompare(sortKey(b.it), 'it')),
  })).filter(g => g.words.length);
  return (
    <main>
      <TopBar title={t('nav.words')} onLeave={onBack} />
      <h1>{t('nav.words')}</h1>
      <button type="button" className="primary" onClick={() => go('#/dojo')}>
        {t('dojo.name')}{settings.backlogCounter ? ` · ${t('dojo.dueCount', { n: due })}` : due === 0 ? ` · ${t('dojo.nothingDue')}` : ''}
      </button>
      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'known'} className={tab === 'known' ? 'on' : ''} onClick={() => setTab('known')}>{t('words.known')}</button>
        <button type="button" role="tab" aria-selected={tab === 'mastered'} className={tab === 'mastered' ? 'on' : ''} onClick={() => setTab('mastered')}>{t('words.mastered')}</button>
      </div>
      <p className="muted">{tab === 'known' ? t('words.knownHelp') : t('words.masteredHelp')}</p>
      {met.length === 0 && <p>{t('words.empty')}</p>}
      {groups.map(g => (
        <section key={g.lvl}>
          <h3><span aria-hidden="true">{LEVEL_ICON[g.lvl]}</span> {t(`words.level.${tab}.${g.lvl}`)} ({g.words.length})</h3>
          <ul className="wordlist">
            {g.words.map(w => (
              <li key={w.id}>
                <button type="button" className="wordrow" onClick={() => go(`#/word/${w.id}`)}>
                  <span lang="it" className="wit">{w.it}</span><span className="wsv"><Rich text={w.sv} speak={false} /></span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {toCome > 0 && <p className="muted">{t('words.toCome', { n: toCome })}</p>}
    </main>
  );
}
