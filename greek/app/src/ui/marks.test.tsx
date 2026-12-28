// The hand-drawn answer marks (Edvard, 2026-12-20): which letters are circled, and which mark each tier gets.
import { render } from '@testing-library/react';
import { differing } from './marks';
import { Feedback } from './answering';

test('differing: the letters to circle in the right answer', () => {
  expect(differing('Είμαι Σουηδς.', 'Είμαι Σουηδός.')).toEqual([[11, 12]]);   // the missing ό
  expect(differing('θάλασα', 'θάλασσα')).toEqual([[4, 6]]);                    // a doubled letter: both σ
  expect(differing('ειμαι', 'είμαι')).toEqual([[1, 2]]);                       // the accent
  expect(differing('κσλημετα', 'Καλημέρα!')).toEqual([[1, 2], [6, 7]]);       // two wrong letters, one circle each; the accent isn't circled as well
  expect(differing('πως σε λενε', 'Πώς σε λένε;')).toEqual([[1, 2], [8, 9]]); // no letter wrong: both accents
  expect(differing("πω'ς σε λένε", 'Πώς σε λένε;')).toEqual([[1, 2]]);
  expect(differing('ευχαρισωτ', 'ευχαριστω')).toEqual([[7, 9]]);              // two letters swapped
  expect(differing('γειασου', 'Γεια σου!')).toEqual([[3, 6]]);                // the missing space
  expect(differing('καλξημέρα', 'Καλημέρα!')).toEqual([[2, 4]]);              // one letter too many, between λ and η
  expect(differing('είμαι σουηδός', 'Είμαι Σουηδός.')).toBeNull();           // only case and the full stop: nothing
  expect(differing('θέλω νερό', 'είμαι σουηδός')).toBeNull();                // too different: underline instead
  expect(differing('', 'γεια')).toBeNull();
});

test('the feedback box: a check for right, a cross for wrong, the answer circled or underlined', () => {
  const box = (el: React.ReactElement) => render(el).container;
  const ok = box(<Feedback grade="ok" result="exact" label="Rätt!" onNext={() => {}} />);
  expect(ok.querySelector('.label .hd-check')).not.toBeNull();
  expect(ok.textContent).not.toContain('✓');
  const slip = box(<Feedback grade="ok" result="typo" label="Rätt, med ett litet stavfel." answer="Είμαι Σουηδός." given="Είμαι Σουηδς." onNext={() => {}} />);
  expect(slip.querySelector('.answer .hd-circle')?.textContent).toBe('ό');
  expect(slip.querySelector('.answer')?.textContent).toContain('Είμαι Σουηδός.');   // the answer still reads whole
  const almost = box(<Feedback grade="almost" result="sound" label="Nästan" answer="θάλασσα" given="θάλασα" onNext={() => {}} />);
  expect(almost.querySelector('.hd-circle')?.textContent).toBe('σσ');
  expect(almost.querySelector('.label .hd-mark')).toBeNull();                       // "almost" has no check or cross
  const wrong = box(<Feedback grade="wrong" result="wrong" label="Inte riktigt" answer="Δεν είμαι Έλληνας." given="Είμαι όχι Έλληνας" onNext={() => {}} />);
  expect(wrong.querySelector('.label .hd-cross')).not.toBeNull();
  expect(wrong.querySelector('.answer .hd-under')?.textContent).toBe('Δεν είμαι Έλληνας.');
});
