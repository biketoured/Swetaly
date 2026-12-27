// Clicks through a lesson for the screen tests (ui.test.tsx, lessons.test.tsx), always answering right.
import { screen, fireEvent, act } from '@testing-library/react';
import type { Content, Lesson } from './content/types';
import type { Store } from './storage/db';

export const byName = (n: RegExp) => screen.queryAllByRole('button').find(b => n.test(b.textContent ?? '') && !(b as HTMLButtonElement).disabled);
export const click = async (el: Element) => { await act(async () => { fireEvent.click(el); }); };
export const openOptions = () => screen.queryAllByRole('button').filter(b => b.classList.contains('opt') && !(b as HTMLButtonElement).disabled);
export const pass = (store: Store, lessonId: string, ts = Date.now() - 3600_000) =>
  store.append({ type: 'lesson-finish', lessonId, practice: false, firstTryRight: 10, firstTryChecked: 10, minutes: 8 }, ts);

/** The grammar question on the screen, found by its line and its Swedish; undefined when the screen shows something else. */
export function drillOnScreen(content: Content) {
  const gap = document.querySelector('.gapline');
  const line = gap?.textContent ?? '', sv = gap?.nextElementSibling?.textContent ?? '';
  return gap ? content.drills?.find(d => d.it.replace('___', '') === line && d.sv === sv) : undefined;
}

/** Answers the grammar question on the screen, right or wrong. */
export async function answer(d: NonNullable<Content['drills']>[number], right: boolean) {
  const input = screen.queryByLabelText('Ditt svar') as HTMLInputElement | null;
  if (input) {
    fireEvent.change(input, { target: { value: right ? d.answer.toLowerCase() : 'λάθος' } });
    await click(byName(/^Kontrollera$/)!);
  } else await click(openOptions().find(b => (b.textContent === d.answer) === right)!);
}

/** Clicks through a lesson, answering right, until stop() is true. With `content`, grammar questions are answered too. */
export async function drive(lesson: Lesson, stop: () => boolean, content?: Content) {
  const right = new Set(lesson.exercises.flatMap(e => e.options.filter(o => o.correct).map(o => o.it)));
  for (let guard = 0; guard < 400 && !stop(); guard++) {
    const open = openOptions(), input = screen.queryByLabelText('Ditt svar') as HTMLInputElement | null;
    const d = content && (open.length || (input && !input.disabled)) ? drillOnScreen(content) : undefined;
    if (d) { await answer(d, true); continue; }
    const opt = open.find(b => right.has(b.textContent ?? ''));
    if (opt) { await click(opt); continue; }
    if (input && !input.disabled) {
      const prompt = document.querySelector('.prompt')?.textContent ?? '';
      const ex = lesson.exercises.find(e => e.sv === prompt) ?? lesson.exercises.find(e => e.type === 'dictation');
      fireEvent.change(input, { target: { value: ex?.it ?? 'x' } });
      await click(byName(/^Kontrollera$/)!);
      continue;
    }
    const b = byName(/^(Börja|Fortsätt|Visa|Visa svaret|Bra|Jag sa det)$/);
    if (!b) throw new Error('stuck at: ' + document.body.textContent?.slice(0, 300));
    await click(b);
  }
}
