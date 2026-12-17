// Text-to-speech with the phone's own Italian voice (free browser voices only, v1-scope).
// Works without any voice installed: say() then does nothing and calls onEnd, so the app never blocks on audio.
let voice: SpeechSynthesisVoice | null = null;
let svVoice: SpeechSynthesisVoice | null = null;   // Swedish narration in "Tidigare…"
let rate = 1;
let muted = false;

/** Silences all speech (the design page, where many screens are mounted at once). */
export function setSpeechMuted(m: boolean): void { muted = m; if (m) stopSpeech(); }

function pickVoice(): void {
  if (typeof speechSynthesis === 'undefined') return;
  voice = speechSynthesis.getVoices().find(v => /^it([-_]|$)/i.test(v.lang)) ?? null;
  svVoice = speechSynthesis.getVoices().find(v => /^sv([-_]|$)/i.test(v.lang)) ?? null;
}
if (typeof speechSynthesis !== 'undefined') { speechSynthesis.onvoiceschanged = pickVoice; pickVoice(); }

export function setSpeechRate(r: number): void { rate = r; }
export function italianVoiceName(): string | null { return voice?.name ?? null; }
export function speechAvailable(): boolean { return typeof speechSynthesis !== 'undefined'; }

/** Speaks Italian (default) or, with lang 'sv', Swedish narration with the phone's Swedish voice. */
export function say(text: string, opts: { slow?: boolean; lang?: 'it' | 'sv'; onEnd?: () => void } = {}): void {
  if (typeof speechSynthesis === 'undefined' || !text || muted) { opts.onEnd?.(); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const v = opts.lang === 'sv' ? svVoice : voice;
  u.lang = opts.lang === 'sv' ? 'sv-SE' : 'it-IT';
  if (v) u.voice = v;
  u.rate = opts.slow ? Math.min(0.7, rate) : rate;
  u.onend = () => opts.onEnd?.();
  u.onerror = () => opts.onEnd?.();
  speechSynthesis.speak(u);
}

export function stopSpeech(): void {
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
}

// ---------- speech recognition (the Uttalsdojo, Edvard 2026-12-17) ----------
// Chrome's recognition may send the audio to Google (architecture §8), so it is only used after the learner said
// yes (Settings → uttalVoice). It returns words, not sounds; engine/uttal.ts compares them with some leeway.
interface Recogniser {
  lang: string; interimResults: boolean; maxAlternatives: number; continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void; abort: () => void;
}
type RecogniserClass = new () => Recogniser;

function recogniserClass(): RecogniserClass | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: RecogniserClass; webkitSpeechRecognition?: RecogniserClass };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function recognitionAvailable(): boolean { return recogniserClass() !== null; }

/** What listen() gives back: the alternatives heard, or why nothing was heard. */
export type Heard = { alts: string[] } | { error: 'no-speech' | 'not-allowed' | 'unavailable' | 'other' };

/** Listens once for Italian and resolves with up to five alternatives. Never rejects; gives up after `timeoutMs`. */
export function listen(timeoutMs = 8000): Promise<Heard> {
  const R = recogniserClass();
  if (!R) return Promise.resolve({ error: 'unavailable' });
  stopSpeech();   // the phone's own voice must not be what it hears
  return new Promise(resolve => {
    let done = false;
    const finish = (h: Heard) => { if (done) return; done = true; clearTimeout(timer); resolve(h); };
    const rec = new R();
    rec.lang = 'it-IT'; rec.interimResults = false; rec.maxAlternatives = 5; rec.continuous = false;
    rec.onresult = e => {
      const first = e.results[0];
      const alts = first ? Array.from(first, a => a.transcript).filter(Boolean) : [];
      finish(alts.length ? { alts } : { error: 'no-speech' });
    };
    rec.onerror = e => finish({ error: e.error === 'no-speech' || e.error === 'aborted' ? 'no-speech'
      : e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'not-allowed' : 'other' });
    rec.onend = () => finish({ error: 'no-speech' });
    const timer = setTimeout(() => { try { rec.abort(); } catch { /* already stopped */ } finish({ error: 'no-speech' }); }, timeoutMs);
    try { rec.start(); } catch { finish({ error: 'other' }); }
  });
}
