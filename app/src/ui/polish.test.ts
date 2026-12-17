// Small polish (Edvard, 2026-12-17): the phone's status bar takes the theme's page colour, and screen changes know
// whether they go deeper (slide in from the right) or back (from the left).
import { statusBarColour } from './AppContext';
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
