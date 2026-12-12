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
