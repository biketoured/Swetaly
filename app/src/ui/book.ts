// The lesson as a book (Edvard: tried in tools/anim-mockup, v2 approved 2026-12-19, built 2026-12-20).
// Opening a lesson: the tapped card or row grows into a closed book (0.56 s) with the lesson's number, its picture in
// mosaic in a thin gold frame, its title and a double gold rule round the edges; the lesson is already under it. A
// swipe to the left opens the cover (it follows the finger; past about a third of the way, or a flick, it swings open
// in 0.9 s, else it falls back). A tap, Enter or Space opens it too; "← Tillbaka" (or Escape, or the browser's back)
// turns it back into the card. Leaving a lesson: the cover swings shut over it, the main page comes in under it and
// the book shrinks back into the card while the painting paints itself in again.
// The end of a lesson (Edvard, 2026-12-20/21; tools/end-mockup): the cover swings shut over the lesson and the book
// turns over; its back shows the lesson's result (EndBack.tsx, drawn by React). "Stäng boken" shrinks a copy of the
// back into the card.
// With "reduce motion" the book only fades in and out. Without the Web Animations API (tests, very old browsers) there
// is no book: a plain cut, as before. Driven from changeScreen in App.tsx; plain DOM, outside React, so the cover can
// stay on screen while React swaps the screen under it.
import { flushSync } from 'react-dom';
import i18n from '../i18n';
import { paint, PAINTINGS } from './painting';
import { forgetPainted } from './HomeScreen';

/** label: "Lezione 5" (or the id, for lessons that are not numbered L lessons); picture: an id in public/paintings */
export interface BookInfo { label: string; title: string; picture: string }

let info: (lessonId: string) => BookInfo | null = () => null;
/** Screens tells the book how to find a lesson's number, title and picture. */
export function bookInfo(lessonId: string): BookInfo | null { return info(lessonId); }
export function setBookInfo(f: typeof info): void { info = f; }

/** A stand-in picture per lesson until each lesson has its own (from Edvard's photos): the main page's pictures in turn. */
export function standInPicture(n: number): string { return PAINTINGS[(Math.max(1, n) - 1) % PAINTINGS.length].id; }

const canAnimate = () => typeof Element !== 'undefined' && typeof Element.prototype.animate === 'function';
const calm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
const GROW = 560, SWING = 900, EASE = 'cubic-bezier(.3,.7,.3,1)';

/** The last thing tapped (a button or a role=button), so the book can grow out of it. */
let tapped: { el: Element; at: number } | null = null;
if (typeof document !== 'undefined') {
  document.addEventListener('click', e => {
    const el = (e.target as Element | null)?.closest?.('button, [role="button"], a');
    if (el && !el.closest('.book-cover')) tapped = { el, at: Date.now() };
  }, true);
}

type State = 'idle' | 'growing' | 'closed' | 'opening' | 'closing' | 'turning' | 'back';
let state: State = 'idle';
let cover: HTMLDivElement | null = null;
let backTo = '#/';
let running: Animation[] = [];

interface Box { left: number; top: number; width: number; height: number }
/** The book fills the app's column (the whole phone; on a computer the centred column). */
export function fullBox(): Box {
  const main = document.querySelector('main')?.getBoundingClientRect();
  const width = main && main.width > 0 ? Math.min(window.innerWidth, main.width) : window.innerWidth;
  return { left: main && main.width > 0 ? main.left : 0, top: 0, width, height: window.innerHeight };
}
const boxOf = (el: Element): Box => { const r = el.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; };
export const px = (b: Box) => ({ left: `${b.left}px`, top: `${b.top}px`, width: `${b.width}px`, height: `${b.height}px` });
const turn = (deg: number) => `perspective(1000px) rotateY(${deg}deg)`;
const frame = () => new Promise<void>(r => requestAnimationFrame(() => r()));

function play(el: HTMLElement, keys: Keyframe[], ms: number, easing = EASE): Promise<void> {
  const a = el.animate(keys, { duration: ms, easing, fill: 'forwards' });
  running.push(a);
  return a.finished.then(() => undefined, () => undefined);
}
function stopAll(): void { running.forEach(a => a.cancel()); running = []; }

function build(): HTMLDivElement {
  const c = document.createElement('div');
  c.className = 'book-cover';
  c.tabIndex = 0;
  c.setAttribute('role', 'button');
  c.innerHTML = '<button type="button" class="link cback"></button><div class="num" lang="it"></div><canvas class="coverpic" aria-hidden="true"></canvas><div class="ttl"></div><div class="hint" aria-hidden="true"></div>';
  c.hidden = true;
  document.body.append(c);
  c.querySelector<HTMLButtonElement>('.cback')!.addEventListener('click', e => { e.stopPropagation(); if (state === 'closed') location.hash = backTo; });
  c.addEventListener('keydown', e => {
    if (state !== 'closed') return;
    if (e.key === 'Enter' || e.key === ' ') { if ((e.target as Element).closest('.cback')) return; e.preventDefault(); void openFrom(0); }
    if (e.key === 'Escape') { e.preventDefault(); location.hash = backTo; }
  });
  // the swipe: the cover follows the finger; past about a third of the way, or a flick, opens it; a tap opens it too
  let drag: { x0: number; t0: number; deg: number; moved: boolean } | null = null;
  c.addEventListener('pointerdown', e => {
    if (state !== 'closed' || (e.target as Element).closest('.cback')) return;
    stopAll();
    drag = { x0: e.clientX, t0: performance.now(), deg: 0, moved: false };
    c.setPointerCapture?.(e.pointerId);
  });
  c.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = drag.x0 - e.clientX;
    if (Math.abs(dx) > 6) drag.moved = true;
    drag.deg = -Math.min(105, Math.max(0, dx / c.clientWidth * 150));
    if (!calm()) c.style.transform = turn(drag.deg);
  });
  const release = (e: PointerEvent) => {
    if (!drag) return;
    const d = drag; drag = null;
    const speed = (d.x0 - e.clientX) / Math.max(1, performance.now() - d.t0);   // px per ms; a flick is above 0.5
    if (e.type === 'pointerup' && (!d.moved || d.deg < -35 || speed > 0.5)) { void openFrom(d.moved ? d.deg : 0); return; }
    void play(c, [{ transform: turn(d.deg) }, { transform: turn(0) }], 350).then(() => { c.style.transform = ''; });
  };
  c.addEventListener('pointerup', release);
  c.addEventListener('pointercancel', release);
  return c;
}

function fill(c: HTMLDivElement, b: BookInfo): void {
  const t = i18n.t.bind(i18n);
  c.setAttribute('aria-label', `${t('book.open')}: ${b.title}`);
  c.querySelector('.cback')!.textContent = `← ${t('common.back')}`;
  c.querySelector('.num')!.textContent = b.label;
  c.querySelector('.ttl')!.textContent = b.title;
  c.querySelector('.hint')!.textContent = t('book.swipe');
  const pic = c.querySelector<HTMLCanvasElement>('.coverpic')!;
  const img = new Image();
  img.onload = () => {
    const size = pic.clientWidth;
    const css = getComputedStyle(document.documentElement);
    if (size) paint(pic, img, { style: 'mosaic', bg: css.getPropertyValue('--cover').trim() || css.getPropertyValue('--main').trim(), grout: css.getPropertyValue('--stone').trim(), width: size, height: size, tile: 6 });
  };
  img.src = `${import.meta.env.BASE_URL}paintings/${b.picture}.jpg`;
}

/** Called by changeScreen when a lesson is opened. `set` shows the lesson (under the book). */
export async function openBook(lessonId: string, from: string, set: () => void): Promise<void> {
  const b = info(lessonId);
  if (!canAnimate() || !b || state !== 'idle') { stopAll(); if (cover) cover.hidden = true; state = 'idle'; set(); return; }
  cover ??= build();
  const c = cover;
  backTo = from;
  state = 'growing';
  c.style.transform = ''; c.style.opacity = '';
  fill(c, b);
  const full = fullBox();
  const src = tapped && Date.now() - tapped.at < 1500 && tapped.el.isConnected ? boxOf(tapped.el) : null;
  tapped = null;
  Object.assign(c.style, px(full));
  c.hidden = false;
  if (calm() || !src) await play(c, [{ opacity: 0 }, { opacity: 1 }], calm() ? 300 : GROW);
  else await play(c, [{ ...px(src), borderRadius: '12px', opacity: 0.6 }, { ...px(full), borderRadius: '4px 12px 12px 4px', opacity: 1 }], GROW);
  if (state !== 'growing') return;
  flushSync(set);                                     // the lesson waits under the cover
  stopAll(); Object.assign(c.style, px(full)); c.style.opacity = '';
  state = 'closed';
  c.focus({ preventScroll: true });
  if (!calm()) void play(c, [{ transform: turn(0) }, { transform: turn(-16), offset: 0.45 }, { transform: turn(0) }], 1100, 'ease-in-out');   // a nudge: it opens
}

async function openFrom(deg: number): Promise<void> {
  const c = cover;
  if (!c || state !== 'closed') return;
  state = 'opening';
  stopAll();
  const left = 1 - Math.abs(deg) / 105;
  if (calm()) await play(c, [{ opacity: 1 }, { opacity: 0 }], 300);
  else await play(c, [{ transform: turn(deg) }, { transform: turn(-105) }], Math.max(250, SWING * left), 'cubic-bezier(.45,.05,.35,1)');
  if (state !== 'opening') return;
  stopAll(); c.hidden = true; c.style.transform = ''; c.style.opacity = '';
  state = 'idle';
}

/**
 * The end of a lesson: the cover swings shut over it, then the book turns over and `back` (the back cover, already
 * in place but hidden) comes round. Resolves when the back is in view; then its numbers may count up.
 * Without the Web Animations API the back just shows; with "reduce motion" it fades in.
 */
export async function showBack(lessonId: string, back: HTMLElement): Promise<void> {
  const show = () => { back.style.visibility = 'visible'; back.style.opacity = ''; back.style.transform = ''; };
  if (!canAnimate()) { show(); return; }
  stopAll();
  if (cover) cover.hidden = true;
  state = 'turning';
  const b = info(lessonId);
  if (calm() || !b) {
    show();
    await play(back, [{ opacity: 0 }, { opacity: 1 }], 300);
    if (state === 'turning') { stopAll(); state = 'back'; }
    return;
  }
  cover ??= build();
  const c = cover;
  fill(c, b);
  c.classList.add('ending');                      // no swipe hint or Tillbaka on the way out
  Object.assign(c.style, px(fullBox()));
  c.style.transform = turn(-105); c.style.opacity = '';
  c.hidden = false;
  await play(c, [{ transform: turn(-105) }, { transform: turn(0) }], SWING, 'cubic-bezier(.45,.05,.35,1)');
  if (state !== 'turning') return;
  // turned over round its middle: the front goes edge-on, then the back comes round
  c.style.transformOrigin = 'center';
  await play(c, [{ transform: 'perspective(1400px) rotateY(0deg)' }, { transform: 'perspective(1400px) rotateY(90deg)' }], 380, 'ease-in');
  if (state !== 'turning') return;
  stopAll(); c.hidden = true; c.style.transform = ''; c.style.transformOrigin = ''; c.classList.remove('ending');
  show();
  await play(back, [{ transform: 'perspective(1400px) rotateY(-90deg)' }, { transform: 'perspective(1400px) rotateY(0deg)' }], 420, 'ease-out');
  if (state !== 'turning') return;
  stopAll();
  state = 'back';
}

/** The back cover left the page without "Stäng boken" (e.g. "Gör om lektionen"): the book is put away. */
export function backGone(): void {
  if (state !== 'turning' && state !== 'back') return;
  stopAll();
  if (cover) { cover.hidden = true; cover.classList.remove('ending'); cover.style.transform = ''; cover.style.transformOrigin = ''; }
  state = 'idle';
}

/** Leaving from the back cover: a still copy of it stays on top while the next screen comes in, then shrinks away. */
async function closeFromBack(set: () => void): Promise<void> {
  const back = document.querySelector<HTMLElement>('.book-back');
  stopAll();
  if (cover) cover.hidden = true;
  state = 'closing';
  let ghost: HTMLElement | null = null;
  if (back) {
    ghost = back.cloneNode(true) as HTMLElement;
    ghost.classList.add('ghost'); ghost.setAttribute('aria-hidden', 'true'); ghost.inert = true;
    Object.assign(ghost.style, px(boxOf(back)), { visibility: 'visible' });
    document.body.append(ghost);
  }
  forgetPainted();
  flushSync(set);
  await frame();
  if (ghost) {
    const card = document.querySelector('.nextlesson');
    if (calm() || !card) await play(ghost, [{ opacity: 1 }, { opacity: 0 }], calm() ? 300 : 400);
    else await play(ghost, [{ ...px(boxOf(ghost)), opacity: 1 }, { ...px(boxOf(card)), borderRadius: '12px', opacity: 0 }], GROW);
    ghost.remove();
  }
  if (state === 'closing') { stopAll(); state = 'idle'; }
}

/** Called by changeScreen when a lesson is left. `set` shows the next screen (under the book). */
export async function closeBook(set: () => void): Promise<void> {
  const c = cover;
  if (canAnimate() && (state === 'back' || state === 'turning')) { await closeFromBack(set); return; }
  if (!canAnimate() || !c) { set(); return; }
  if (state === 'growing' || state === 'opening' || state === 'closing') {   // in the middle of something: just go
    stopAll(); c.hidden = true; state = 'idle'; set(); return;
  }
  const wasClosed = state === 'closed';   // still closed ("← Tillbaka"): it turns back into the card at once
  state = 'closing';
  stopAll();
  const full = fullBox();
  Object.assign(c.style, px(full)); c.style.opacity = '';
  if (!wasClosed) {                       // the cover swings shut over the lesson
    c.style.transform = calm() ? '' : turn(-105);
    c.hidden = false;
    if (calm()) await play(c, [{ opacity: 0 }, { opacity: 1 }], 300);
    else await play(c, [{ transform: turn(-105) }, { transform: turn(0) }], SWING, 'cubic-bezier(.45,.05,.35,1)');
    if (state !== 'closing') return;
  }
  forgetPainted();                        // the main page's painting paints itself in again under the shrinking book
  flushSync(set);
  await frame();
  if (state !== 'closing') return;
  stopAll(); c.style.transform = '';
  const card = document.querySelector('.nextlesson');
  if (calm() || !card) await play(c, [{ opacity: 1 }, { opacity: 0 }], calm() ? 300 : 400);
  else await play(c, [{ ...px(full), opacity: 1 }, { ...px(boxOf(card)), borderRadius: '12px', opacity: 0 }], GROW);
  if (state !== 'closing') return;
  stopAll(); c.hidden = true; c.style.opacity = '';
  state = 'idle';
}
