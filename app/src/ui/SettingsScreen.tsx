// Inställningar: interface language, text size, speech speed, the dojo's backlog counter, backup and
// import, and where the data lives. Never nags: the last backup date is just shown.
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useApp, THEMES, type Theme, type Settings } from './AppContext';
import { backupNow, importBackup, BackupError } from '../storage/backup';
import { italianVoiceName, setSpeechRate, speechAvailable, recognitionAvailable } from './speech';
import { Rich, TopBar } from './parts';
import { isLeech, lapses } from '../engine/levels';

const LICENCES = [
  ['React, React DOM', 'MIT'], ['ts-fsrs', 'MIT'], ['idb', 'ISC'], ['i18next, react-i18next', 'MIT'],
  ['Vite, vite-plugin-pwa (build tools)', 'MIT'],
  // the word frequencies on the lesson-end screen (scripts/build-frequency.mjs); the derived table is CC BY-SA 4.0 too
  ['FrequencyWords, Hermit Dave (OpenSubtitles 2018)', 'CC BY-SA 4.0'],
  ['Morph-it! 0.4.8, Marco Baroni and Eros Zanchetta', 'CC BY-SA 2.0'],
  // the map (tools/map-mockup/build.mjs, scripts/build-app-map.mjs)
  ['ISTAT: regiongränser och folkmängd 1 januari 2026, bearbetade (istat.it/note-legali)', 'CC BY 4.0 (creativecommons.org/licenses/by/4.0)'],
  ['Natural Earth: grannländer, sjöar och floder (naturalearthdata.com)', 'public domain'],
];

export function SettingsScreen({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation();
  const { settings, setSettings, store, memoryOnly, content, events, reload, state } = useApp();
  const leeches = [...state.words.values()].filter(w => content.words[w.wordId] && isLeech(w)).sort((a, b) => lapses(b) - lapses(a));
  const [msg, setMsg] = useState('');
  const [lastBackup, setLastBackup] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => { void store.get<string>('lastBackup').then(v => setLastBackup(v ?? null)); }, [store]);

  const backup = async () => {
    try {
      const how = await backupNow(store, content.version);
      setLastBackup((await store.get<string>('lastBackup')) ?? null);
      setMsg(how === 'shared' ? t('settings.backupShared') : t('settings.backupDownloaded'));
    } catch (e) {
      if ((e as DOMException)?.name === 'AbortError') return;   // the learner closed the share menu
      setMsg(t('settings.backupFailed', { error: (e as Error).message }));
    }
  };
  const doImport = async (f: File) => {
    try {
      const r = await importBackup(store, await f.text());
      await reload();
      setMsg(t('settings.imported', { added: r.added, total: r.total }));
    } catch (e) {
      setMsg(e instanceof BackupError ? e.message : t('settings.importFailed', { error: (e as Error).message }));
    }
  };

  return (
    <main>
      <TopBar title={t('nav.settings')} onLeave={onBack} />
      <h1>{t('nav.settings')}</h1>
      {memoryOnly && <div className="warnbox" role="alert">{t('settings.memoryOnly')}</div>}

      <label className="field">{t('settings.language')}
        <select value={settings.uiLang} onChange={e => void setSettings({ uiLang: e.target.value as 'sv' | 'en' })}>
          <option value="sv">Svenska</option><option value="en">English</option>
        </select>
      </label>
      <label className="field">{t('settings.textSize')}
        <select value={String(settings.fontScale)} onChange={e => void setSettings({ fontScale: Number(e.target.value) })}>
          <option value="1">{t('settings.sizeNormal')}</option><option value="1.15">{t('settings.sizeLarge')}</option><option value="1.3">{t('settings.sizeLarger')}</option>
        </select>
      </label>
      <label className="field">{t('settings.theme')}
        <select value={settings.theme} onChange={e => void setSettings({ theme: e.target.value as Theme })}>
          {THEMES.map(th => <option key={th} value={th}>{t(`settings.theme_${th}`)}</option>)}
        </select>
      </label>
      <label className="field">{t('settings.font')}
        <select value={settings.font} onChange={e => void setSettings({ font: e.target.value as Settings['font'] })}>
          <option value="garamond">{t('settings.fontGaramond')}</option><option value="plain">{t('settings.fontPlain')}</option>
        </select>
      </label>
      <label className="field">{t('settings.picture')}
        <select value={settings.picture} onChange={e => void setSettings({ picture: e.target.value as Settings['picture'] })}>
          <option value="dots">{t('settings.pictureDots')}</option><option value="mosaic">{t('settings.pictureMosaic')}</option><option value="blur">{t('settings.pictureBlur')}</option>
        </select>
      </label>
      <label className="field">{t('settings.speechRate')}
        <select value={String(settings.speechRate)} onChange={e => { const r = Number(e.target.value); setSpeechRate(r); void setSettings({ speechRate: r }); }}>
          <option value="0.7">{t('settings.rateSlow')}</option><option value="0.85">{t('settings.rateBitSlow')}</option><option value="1">{t('settings.rateNormal')}</option>
        </select>
      </label>
      <label className="field">{t('settings.itStyle')}
        <select value={settings.itStyle} onChange={e => void setSettings({ itStyle: e.target.value as 'italic' | 'green' | 'blue' })}>
          <option value="italic">{t('settings.itItalic')}</option><option value="green">{t('settings.itGreen')}</option><option value="blue">{t('settings.itBlue')}</option>
        </select>
      </label>
      <p className="muted">{t('settings.itExample')} <b className="itw" lang="it">capisco</b>.</p>
      <label className="field">{t('settings.wordLine')}
        <select value={settings.wordLine} onChange={e => void setSettings({ wordLine: e.target.value as 'blue' | 'accent' })}>
          <option value="blue">{t('settings.lineBlue')}</option><option value="accent">{t('settings.lineAccent')}</option>
        </select>
      </label>
      <p className="muted">{!speechAvailable() ? t('settings.noSpeech') : italianVoiceName() ? t('settings.voice', { name: italianVoiceName() }) : t('settings.noItalianVoice')}</p>
      <label className="field">{t('settings.uttalVoice')}
        <select value={settings.uttalVoice} onChange={e => void setSettings({ uttalVoice: e.target.value as Settings['uttalVoice'] })}>
          <option value="ask">{t('settings.uttalAsk')}</option><option value="on">{t('settings.uttalOn')}</option><option value="off">{t('settings.uttalOff')}</option>
        </select>
      </label>
      <p className="muted">{recognitionAvailable() ? t('uttal.privacy') : t('settings.noRecognition')}</p>
      <label className="field check">
        <input type="checkbox" checked={settings.backlogCounter} onChange={e => void setSettings({ backlogCounter: e.target.checked })} />
        {t('settings.backlogCounter')}
      </label>

      <h2>{t('settings.backupTitle')}</h2>
      <p className="muted">{lastBackup ? t('settings.lastBackup', { date: new Date(lastBackup).toLocaleDateString(settings.uiLang === 'sv' ? 'sv-SE' : 'en-GB') }) : t('settings.noBackup')}</p>
      <button type="button" className="primary" onClick={() => void backup()}>{t('settings.backupNow')}</button>
      <button type="button" onClick={() => fileRef.current?.click()}>{t('settings.import')}</button>
      <input ref={fileRef} type="file" accept=".txt,.json,text/plain,application/json" hidden
        onChange={e => { const f = e.target.files?.[0]; if (f) void doImport(f); e.target.value = ''; }} />
      {msg && <p role="status">{msg}</p>}
      <p className="muted">{t('settings.storage', { n: events.length })} {store.persistent ? t('settings.persistent') : t('settings.notPersistent')}</p>

      <h2>{t('settings.leechTitle')}</h2>
      <p className="muted">{t('settings.leechHelp')}</p>
      {leeches.length === 0 ? <p className="muted">{t('settings.noLeeches')}</p> : (
        <ul>{leeches.map(w => <li key={w.wordId}><span lang="it">{content.words[w.wordId].it}</span> – <Rich text={content.words[w.wordId].sv} /> ({t('settings.lapses', { n: lapses(w) })})</li>)}</ul>
      )}

      <h2>{t('settings.about')}</h2>
      <p className="muted">{t('settings.contentVersion', { v: content.version })}</p>
      <details><summary>{t('settings.licences')}</summary>
        <ul>{LICENCES.map(([n, l]) => <li key={n}>{n}: {l}</li>)}</ul>
      </details>
    </main>
  );
}
