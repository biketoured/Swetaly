// Arkiv (Edvard, 2026-12-14): every lesson in number order, extra lessons (E) between the regular ones as their
// numbers say (L003, E004, L005). A lesson taken before opens its story to re-read; an open lesson not taken yet
// starts it; a locked one can't be opened. Reading changes nothing in the log.
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { Lesson } from '../content/types';
import { useApp } from './AppContext';
import { openLessons } from '../engine/queues';
import { ChapterHead, StoryLines } from './LessonRunner';
import { TapScope } from './TapBar';
import { useTap } from './tapContext';
import { Rich, TopBar } from './parts';

/** Course order by number alone: L003 < E004 < L005. */
export function byNumber(a: Lesson, b: Lesson): number {
  return Number(a.id.slice(1)) - Number(b.id.slice(1)) || a.id.localeCompare(b.id);
}

export function ArkivScreen({ go, onBack }: { go: (hash: string) => void; onBack: () => void }) {
  const { t } = useTranslation();
  const { content, state } = useApp();
  const open = openLessons(content, state);
  const lessons = [...content.lessons].sort(byNumber);
  return (
    <main>
      <TopBar title={t('home.archive')} onLeave={onBack} />
      <h1>{t('home.archive')}</h1>
      <p className="muted">{t('archive.help')}</p>
      {lessons.map(L => {
        const ls = state.lessons.get(L.id);
        const isOpen = open.has(L.id);
        const taken = ls?.finished ?? false;
        const status = !isOpen ? t('lessons.locked')
          : ls?.passed ? t('lessons.passed', { pct: Math.round((ls.bestScore ?? 1) * 100) })
          : taken ? t('lessons.notPassed', { pct: Math.round((ls?.bestScore ?? 0) * 100) })
          : t('lessons.new');
        const cls = !isOpen ? 'locked' : ls?.passed ? 'done' : '';
        return (
          <button type="button" key={L.id} className={`lesson ${cls}`} disabled={!isOpen}
            onClick={() => go(taken ? `#/arkiv/${L.id}` : `#/lesson/${L.id}`)}>
            <span className="id">{L.id}</span>
            <span className="th">{L.theme}{L.kind === 'filler' && <span className="muted"> · {t('lessons.extra')}</span>}
              {taken && <span className="muted"> · {t('archive.read')}</span>}</span>
            <span className={`tag ${cls}`}>{!isOpen ? '🔒 ' : ls?.passed ? '✓ ' : ''}{status}</span>
          </button>
        );
      })}
    </main>
  );
}

/** One lesson's story to re-read: the scene, every chapter and the ending lines; then "Gör om lektionen". */
export function ArkivReader({ lesson: L, go, onBack }: { lesson: Lesson; go: (hash: string) => void; onBack: () => void }) {
  const { t } = useTranslation();
  const { settings, setSettings } = useApp();
  const tapApi = useTap();
  const focus = useMemo(() => new Set([...L.newWords, ...L.hiddenWords]), [L]);
  const hasCl = L.chapters.some(ch => ch.lines.some(l => l.cl));
  const onTap = (x: Parameters<NonNullable<typeof tapApi>['tap']>[0]) => tapApi?.tap(x);
  return (
    <main>
      <TapScope lessonId={L.id}>
        <TopBar title={`${L.id} · ${L.theme}`} onLeave={onBack} />
        <div className="chaphead">
          <h1>{L.theme}</h1>
          {hasCl && <button type="button" className="small" aria-pressed={settings.showCl} onClick={() => void setSettings({ showCl: !settings.showCl })}>{t('lesson.cl')}</button>}
        </div>
        {L.scene && <div className="scene"><Rich text={L.scene} /></div>}
        <p className="muted">{t('lesson.tapHint')}</p>
        {L.chapters.map((ch, i) => (
          <section key={ch.title}>
            <ChapterHead n={i + 1} title={ch.title} />
            <StoryLines lines={ch.lines} lessonId={L.id} focus={focus} onTap={onTap} />
          </section>
        ))}
        {(L.ending?.length ?? 0) > 0 && <StoryLines lines={L.ending!} lessonId={L.id} focus={focus} onTap={onTap} />}
        <button type="button" className="primary" onClick={() => go(`#/lesson/${L.id}`)}>{t('archive.redo')}</button>
      </TapScope>
    </main>
  );
}
