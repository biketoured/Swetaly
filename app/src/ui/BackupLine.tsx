// The quiet backup reminder on the lesson-end screen (Edvard, 2026-12-13): one line and a button when the last backup
// is more than CONFIG.backupReminderDays old, on Tuesdays, Thursdays and Sundays only (Edvard, 2026-12-26). It states a fact, says where to put
// the file (a place outside the phone, named as on this kind of phone) and never blames. After a backup it says how that went.
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { backupDue, isReminderDay } from '../storage/backup';
import { useApp } from './AppContext';
import { phoneKind } from './HomeScreenHint';
import { useBackup } from './useBackup';

export function BackupLine() {
  const { t } = useTranslation();
  const { store, events, settings, now } = useApp();
  const backup = useBackup();
  /** undefined = not read yet, null = never made one */
  const [last, setLast] = useState<string | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; msg: string } | null>(null);
  const line = useRef<HTMLParagraphElement>(null);
  // If the date can't be read, stay silent: the reminder must never get in the way of the lesson's result.
  useEffect(() => { store.get<string>('lastBackup').then(v => setLast(v ?? null), () => undefined); }, [store]);
  // The button goes away after a backup, so the focus moves to the line that says it is done.
  useEffect(() => { if (result?.ok) line.current?.focus({ preventScroll: true }); }, [result]);

  if (last === undefined || (!result && !(isReminderDay(now()) && backupDue(events, last, now())))) return null;
  const run = async () => {
    setBusy(true);
    const r = await backup();
    setBusy(false);
    if (r) setResult(r);
  };
  const date = last && new Date(last).toLocaleDateString(settings.uiLang === 'sv' ? 'sv-SE' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <div className="backupline">
      <p ref={line} tabIndex={-1} role="status">{result?.msg ?? `${date ? t('end.backupOld', { date }) : t('end.backupNone')} ${t(`settings.backupWhere.${phoneKind()}`)}`}</p>
      {!result?.ok && <button type="button" disabled={busy} onClick={() => void run()}>{t('end.backupSave')}</button>}
    </div>
  );
}
