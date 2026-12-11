// The design page (#/design, Edvard 2026-12-11) shows every screen at once in phone-sized frames. Two app
// behaviours must change there: screens must not scroll the whole page, and must not all start talking at once.
// Outside the design page `designMode.on` is false and nothing changes.
export const designMode = { on: false };

/** Scrolls to the top after a step: the window in the app, only the screen's own frame on the design page. */
export function scrollTop(): void {
  if (!designMode.on) { window.scrollTo?.(0, 0); return; }
  const el = document.activeElement?.closest('.dframe-scroll');
  el?.scrollTo?.(0, 0);
}
