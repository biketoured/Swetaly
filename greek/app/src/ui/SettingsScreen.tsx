// Inställningar: interface language, text size, speech speed, the dojo's backlog counter, backup and
// import, and where the data lives. Never nags: the last backup date is just shown.
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useApp, THEMES, type Theme, type Settings } from './AppContext';
import { importBackup, BackupError } from '../storage/backup';
import { phoneKind } from './HomeScreenHint';
import { useBackup } from './useBackup';
import { greekVoiceName, setSpeechRate, speechAvailable, recognitionAvailable } from './speech';
import { Rich, TopBar } from './parts';
import { isLeech, lapses } from '../engine/levels';

const LICENCES = [
  ['React, React DOM', 'MIT'], ['ts-fsrs', 'MIT'], ['idb', 'ISC'], ['i18next, react-i18next', 'MIT'],
  ['Vite, vite-plugin-pwa (build tools)', 'MIT'],
  ['EB Garamond (typsnitt)', 'OFL 1.1'],
];

/** What the map and the islands are drawn from, word for word as the sources ask (tools/islands/README.md). */
const MAP_DATA = [
  'Islands: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.',
  'Mountains on the map: the same, with Copernicus WorldDEM-90.',
  'Coast of Spinalonga and Donousa: © ESA WorldCover project / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium (CC BY 4.0).',
  'Heights of Donousa: NASA SRTM, via Terrain Tiles (Mapzen/Tilezen).',
  'Regions, lakes and rivers: Made with Natural Earth.',
];

export function SettingsScreen({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation();
  const { settings, setSettings, store, memoryOnly, content, events, reload, state } = useApp();
  const leeches = [...state.words.values()].filter(w => content.words[w.wordId] && isLeech(w)).sort((a, b) => lapses(b) - lapses(a));
  const makeBackup = useBackup();
  const [msg, setMsg] = useState('');
  const [lastBackup, setLastBackup] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => { void store.get<string>('lastBackup').then(v => setLastBackup(v ?? null)); }, [store]);

  const readLast = async () => setLastBackup((await store.get<string>('lastBackup')) ?? null);
  const backup = async () => {
    const r = await makeBackup();
    if (!r) return;
    if (r.ok) await readLast();
    setMsg(r.msg);
  };
  const doImport = async (f: File) => {
    try {
      const r = await importBackup(store, await f.text());
      await reload();
      await readLast();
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
      <p className="muted">{t('settings.itExample')} <b className="itw" lang="el">καταλαβαίνω</b>.</p>
      <label className="field">{t('settings.wordLine')}
        <select value={settings.wordLine} onChange={e => void setSettings({ wordLine: e.target.value as 'blue' | 'accent' })}>
          <option value="blue">{t('settings.lineBlue')}</option><option value="accent">{t('settings.lineAccent')}</option>
        </select>
      </label>
      <p className="muted">{!speechAvailable() ? t('settings.noSpeech') : greekVoiceName() ? t('settings.voice', { name: greekVoiceName() }) : t('settings.noGreekVoice')}</p>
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
      <p className="muted">{t(`settings.backupWhere.${phoneKind()}`)}</p>
      <button type="button" className="primary" onClick={() => void backup()}>{t('settings.backupNow')}</button>
      <button type="button" onClick={() => fileRef.current?.click()}>{t('settings.import')}</button>
      <input ref={fileRef} type="file" accept=".txt,.json,text/plain,application/json" hidden
        onChange={e => { const f = e.target.files?.[0]; if (f) void doImport(f); e.target.value = ''; }} />
      {msg && <p role="status">{msg}</p>}
      <p className="muted">{t('settings.storage', { n: events.length })} {store.persistent ? t('settings.persistent') : t('settings.notPersistent')}</p>

      <h2>{t('settings.leechTitle')}</h2>
      <p className="muted">{t('settings.leechHelp')}</p>
      {leeches.length === 0 ? <p className="muted">{t('settings.noLeeches')}</p> : (
        <ul>{leeches.map(w => <li key={w.wordId}><span lang="el">{content.words[w.wordId].it}</span> – <Rich text={content.words[w.wordId].sv} /> ({t('settings.lapses', { n: lapses(w) })})</li>)}</ul>
      )}

      <h2>{t('settings.about')}</h2>
      <p className="muted">{t('settings.contentVersion', { v: content.version })}</p>
      <details><summary>{t('settings.licences')}</summary>
        <ul>{LICENCES.map(([n, l]) => <li key={n}>{n}: {l}</li>)}</ul>
      </details>
      <details><summary>{t('settings.mapData')}</summary>
        <p>{t('settings.mapDataHelp')}</p>
        <ul lang="en">{MAP_DATA.map(x => <li key={x}>{x}</li>)}</ul>
      </details>
    </main>
  );
}
