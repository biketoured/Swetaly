// Lektioner: the Today card (one button, the load in minutes, no backlog numbers), then all lessons
// in course order with their status. Locked lessons can't be opened.
import { useTranslation } from 'react-i18next';
import { useApp } from './AppContext';
import { nextLesson, openLessons, dojoQueue, writeQueue } from '../engine/queues';
import { duePoints } from '../engine/grammar';
import { lessonMinutes } from './LessonRunner';
import { UpdateBanner } from './UpdateBanner';

export function LessonsScreen({ go }: { go: (hash: string) => void }) {
  const { t } = useTranslation();
  const { content, state, now, settings } = useApp();
  const open = openLessons(content, state);
  const nl = nextLesson(content, state);
  const due = dojoQueue(content, state, now()).length;
  const writeDue = writeQueue(content, state, now()).queue.length;
  const grammarDue = duePoints(content, state, now()).length;
  return (
    <main>
      <UpdateBanner />
      <h1>{t('nav.lessons')}</h1>
      <div className="card today">
        {nl ? (
          <>
            <div className="muted">{t('today.next')}</div>
            <div className="today-title">{nl.id} · {nl.theme}</div>
            <button type="button" className="primary" onClick={() => go(`#/lesson/${nl.id}`)}>
              {state.lessons.get(nl.id)?.finished ? t('today.retry') : t('today.start')} · ≈ {t('today.minutes', { n: lessonMinutes(nl) })}
            </button>
          </>
        ) : <p>{t('today.allDone')}</p>}
        {due > 0 && (
          <button type="button" className="dojo-link" onClick={() => go('#/dojo')}>
            {settings.backlogCounter ? t('today.dojoCount', { n: due }) : t('today.dojo')}
          </button>
        )}
        {writeDue > 0 && (
          <button type="button" className="dojo-link" onClick={() => go('#/write')}>
            {settings.backlogCounter ? t('today.writeCount', { n: writeDue }) : t('today.write')}
          </button>
        )}
        {grammarDue > 0 && (
          <button type="button" className="dojo-link" onClick={() => go('#/grammar')}>
            {settings.backlogCounter ? t('today.grammarCount', { n: grammarDue }) : t('today.grammar')}
          </button>
        )}
      </div>
      <h2>{t('lessons.all')}</h2>
      {content.lessons.map(L => {
        const ls = state.lessons.get(L.id);
        const isOpen = open.has(L.id);
        const status = !isOpen ? t('lessons.locked')
          : ls?.passed ? t('lessons.passed', { pct: Math.round((ls.bestScore ?? 1) * 100) })
          : ls?.finished ? t('lessons.notPassed', { pct: Math.round((ls.bestScore ?? 0) * 100) })
          : t('lessons.new');
        const cls = !isOpen ? 'locked' : ls?.passed ? 'done' : '';
        return (
          <button type="button" key={L.id} className={`lesson ${cls}`} disabled={!isOpen} onClick={() => go(`#/lesson/${L.id}`)}>
            <span className="id">{L.id}</span>
            <span className="th">{L.theme}{L.kind === 'filler' && <span className="muted"> · {t('lessons.extra')}</span>}</span>
            <span className={`tag ${cls}`}>{!isOpen ? '🔒 ' : ls?.passed ? '✓ ' : ''}{status}</span>
          </button>
        );
      })}
    </main>
  );
}
