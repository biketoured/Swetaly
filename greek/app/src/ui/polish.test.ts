// Small polish (Edvard, 2026-12-17): the phone's status bar takes the theme's page colour, and screen changes know
// whether they go deeper (slide in from the right) or back (from the left).
import { statusBarColour, applySettings, DEFAULT_SETTINGS, MAX_ROOT_PX } from './AppContext';
import { depth } from './App';

test('the status bar takes the page colour', () => {
  const meta = document.createElement('meta'); meta.name = 'theme-color'; meta.content = '#f7efe0'; document.head.append(meta);
  document.documentElement.style.setProperty('--bg', '#1b1712');
  statusBarColour();
  expect(meta.content).toBe('#1b1712');
  document.documentElement.style.removeProperty('--bg'); meta.remove();
});

test('depth: the main page, its lists, and what lies under them', () => {
  expect(depth('#/')).toBe(0);
  expect(['#/arkiv', '#/ordlista', '#/dojos', '#/settings'].map(depth)).toEqual([1, 1, 1, 1]);
  expect(['#/arkiv/L001', '#/word/w-ciao', '#/dojo', '#/grammar', '#/uttal'].map(depth)).toEqual([2, 2, 2, 2, 2]);
  expect(depth('#/uttal/U01')).toBe(3);
  expect(depth('#/ordlista')).toBeLessThan(depth('#/word/w-ciao'));
});

test('the painting is painted a slice per frame, at a pace, and stops when the page is left (Edvard, 2026-12-19)', async () => {
  const { paintIn } = await import('./painting');
  const frames: ((t: number) => void)[] = [];
  const raf = vi.spyOn(window, 'requestAnimationFrame').mockImplementation(cb => { frames.push(cb); return frames.length; });
  const caf = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
  /** a stand-in job: 100 steps, each saying how far it has come */
  function* job(log: number[]) { for (let i = 1; i <= 100; i++) { log.push(i); yield i / 100; } return 42; }
  const run = (at: number) => frames.shift()!(at);
  try {
    const log: number[] = []; let result = 0;
    paintIn(job(log), 1000, n => { result = n; });
    run(0);                                          // the first frame: one step
    expect(log.length).toBe(1);
    run(100);                                        // 10% of the time: ease-out, so about 19% of the work
    expect(log.length).toBe(19);
    run(500);
    expect(log.length).toBe(75);
    expect(result).toBe(0);
    run(1000);                                       // the time is up: the rest, and the result
    expect(result).toBe(42);
    expect(frames.length).toBe(0);                   // and no more frames asked for

    const left: number[] = [];
    const stop = paintIn(job(left), 0, () => {});
    stop();                                          // the page was left before the first frame
    expect(caf).toHaveBeenCalled();
  } finally { raf.mockRestore(); caf.mockRestore(); }
});

test('the text size is capped at the largest own setting, whatever the browser adds (audit 2026-12-20)', () => {
  expect(MAX_ROOT_PX).toBeCloseTo(20.8);
  applySettings({ ...DEFAULT_SETTINGS, fontScale: 1.3 });
  expect(document.documentElement.style.fontSize.replace(/\s/g, '')).toBe('min(130%,20.8px)');
  applySettings(DEFAULT_SETTINGS);
});
