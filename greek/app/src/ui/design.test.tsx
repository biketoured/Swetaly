// The design page (#/design): every screen renders in its own frame, controls change the
// whole page live, nothing touches the learner's real storage, and leaving the page restores the app's look.
import { render, screen, fireEvent, act, waitFor, within } from '@testing-library/react';
import { content } from '../testContent';
import { replay } from '../engine/state';
import { openLessons } from '../engine/queues';
import { Root } from './Root';
import { draftText, frameList, sampleEvents } from './DesignPage';
import { designMode } from './designMode';

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('fetch', async () => ({ ok: true, json: async () => content }));
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); location.hash = '#/'; });

const frame = (title: RegExp) => screen.getByText(title, { selector: 'figcaption' }).closest('figure')!;

test('the sample learner has passed three lessons, so the fourth is open; one frame per screen', () => {
  const evs = sampleEvents(content, Date.UTC(2026, 11, 11));
  const state = replay(evs, content);
  expect(content.lessons.slice(0, 3).every(l => state.lessons.get(l.id)?.passed)).toBe(true);
  expect(openLessons(content, state).has(content.lessons[3].id)).toBe(true);
  const titles = frameList(content, evs).map(f => f.title);
  for (const t of ['Startsidan', 'Arkiv', 'Dojo', 'Ordlista', 'Ordsida', 'Ordträning (dojo)', 'Inställningar', 'Svar: de fyra färgnivåerna']) expect(titles).toContain(t);
  expect(titles.some(t => t.startsWith('Lektion: efterrätt'))).toBe(true);
});

test('#/design shows every screen in a frame, without opening the real database', async () => {
  const open = vi.spyOn(indexedDB, 'open');
  location.hash = '#/design';
  render(<Root />);
  await waitFor(() => expect(document.querySelectorAll('.dframe').length).toBeGreaterThan(10), { timeout: 5000 });
  const frames = [...document.querySelectorAll('.dframe')];
  await waitFor(() => expect(frames.every(f => f.querySelector('main') && !within(f as HTMLElement).queryByText('Laddar …'))).toBe(true), { timeout: 5000 });
  expect(designMode.on).toBe(true);
  // lesson frames open at their step
  expect(frame(/^Lektion: efterrätt/).querySelector('.dessert')).not.toBeNull();
  expect(frame(/^Övning: flerval/).querySelectorAll('button.opt').length).toBeGreaterThan(1);
  expect(frame(/^Svar: de fyra/).querySelectorAll('.fb').length).toBe(4);
  expect(frame(/^Svar: de fyra/).querySelector('.fb.ok.slip')).not.toBeNull();
  // navigation inside a frame stays in the frame
  await act(async () => { fireEvent.click(within(frame(/^Ordlista$/)).getByRole('button', { name: /Tillbaka/ })); });
  expect(location.hash).toBe('#/design');
  expect(open).not.toHaveBeenCalled();
});

test('a colour change applies to the whole page, is copied as text, and is gone after leaving the page', async () => {
  location.hash = '#/design';
  const r = render(<Root />);
  await waitFor(() => expect(document.querySelectorAll('.dframe').length).toBeGreaterThan(10), { timeout: 5000 });
  const root = document.documentElement;
  fireEvent.change(within(document.querySelector('.panel') as HTMLElement).getByLabelText('Huvudfärg'), { target: { value: '#123456' } });
  expect(root.style.getPropertyValue('--main')).toBe('#123456');
  fireEvent.change(within(document.querySelector('.panel') as HTMLElement).getByLabelText(/^Textstorlek/), { target: { value: '1.2' } });
  expect(root.style.fontSize).toBe('120%');
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Kopiera ändringar' })); });
  const copied = (screen.getByLabelText('Ändringarna') as HTMLTextAreaElement).value;
  expect(copied).toContain('--main: #123456;');
  expect(copied).toContain('Textstorlek: 120 %');
  expect(JSON.parse(localStorage.getItem('hippo-greek-design-draft')!).vars['--main']).toBe('#123456');
  // leaving: back to the app, its own look
  await act(async () => { location.hash = '#/'; window.dispatchEvent(new HashChangeEvent('hashchange')); });
  await waitFor(() => expect(document.querySelector('.design')).toBeNull());
  expect(root.style.getPropertyValue('--main')).toBe('');
  expect(designMode.on).toBe(false);
  r.unmount();
});

test('a theme choice shows the page in that theme, drops colour changes, and the app gets its own theme back', async () => {
  const root = document.documentElement;
  root.dataset.theme = 'aigaio-night'; // the learner's own choice
  location.hash = '#/design/olympos-night'; // a direct link opens a theme, also one with a hyphen
  const r = render(<Root />);
  await waitFor(() => expect(document.querySelectorAll('.dframe').length).toBeGreaterThan(10), { timeout: 5000 });
  expect(root.dataset.theme).toBe('olympos-night');
  const panel = within(document.querySelector('.panel') as HTMLElement);
  fireEvent.change(panel.getByLabelText('Huvudfärg'), { target: { value: '#123456' } });
  fireEvent.change(panel.getByLabelText('Färgtema'), { target: { value: 'olympos' } });
  expect(root.dataset.theme).toBe('olympos');
  expect(root.style.getPropertyValue('--main')).toBe('');
  fireEvent.change(panel.getByLabelText('Accent'), { target: { value: '#abcdef' } });
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Kopiera ändringar' })); });
  expect((screen.getByLabelText('Ändringarna') as HTMLTextAreaElement).value).toBe('Tema: Όλυμπος\nhtml[data-theme="olympos"] {\n  --accent: #abcdef;\n}');
  await act(async () => { location.hash = '#/'; window.dispatchEvent(new HashChangeEvent('hashchange')); });
  await waitFor(() => expect(document.querySelector('.design')).toBeNull());
  expect(root.dataset.theme).not.toBe('olympos');
  r.unmount();
});

test('draftText lists only the changes', () => {
  expect(draftText({ vars: {}, fontScale: 1, itStyle: 'italic', width: 390, theme: 'aigaio' })).toBe('Inga ändringar.');
  expect(draftText({ vars: { '--radius': '4px' }, fontScale: 1, itStyle: 'blue', width: 360, theme: 'aigaio' })).toBe(':root {\n  --radius: 4px;\n}\nGrekiska ord: blue');
});

