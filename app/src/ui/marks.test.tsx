// The hand-drawn answer marks (Edvard, 2026-12-20): which letters are circled, and which mark each tier gets.
import { render } from '@testing-library/react';
import { differing } from './marks';
import { Feedback } from './answering';

test('differing: the letters to circle in the right answer', () => {
  expect(differing('Sono svedse.', 'Sono svedese.')).toEqual([9, 10]);      // the missing e
  expect(differing('nona', 'nonna')).toEqual([2, 4]);                        // a doubled letter: both n
  expect(differing('perche', 'perché')).toEqual([5, 6]);                     // the accent
  expect(differing('SONO SVEDESE', 'Sono svedese.')).toBeNull();             // only case and the full stop: nothing
  expect(differing('ho fame', 'sono svedese')).toBeNull();                   // too different: underline instead
  expect(differing('', 'ciao')).toBeNull();
});

test('the feedback box: a check for right, a cross for wrong, the answer circled or underlined', () => {
  const box = (el: React.ReactElement) => render(el).container;
  const ok = box(<Feedback grade="ok" result="exact" label="Rätt!" onNext={() => {}} />);
  expect(ok.querySelector('.label .hd-check')).not.toBeNull();
  expect(ok.textContent).not.toContain('✓');
  const slip = box(<Feedback grade="ok" result="typo" label="Rätt, med ett litet stavfel." answer="Sono svedese." given="Sono svedse." onNext={() => {}} />);
  expect(slip.querySelector('.answer .hd-circle')?.textContent).toBe('e');
  expect(slip.querySelector('.answer')?.textContent).toContain('Sono svedese.');   // the answer still reads whole
  const almost = box(<Feedback grade="almost" result="double" label="Nästan" answer="nonna" given="nona" onNext={() => {}} />);
  expect(almost.querySelector('.hd-circle')?.textContent).toBe('nn');
  expect(almost.querySelector('.label .hd-mark')).toBeNull();                       // "almost" has no check or cross
  const wrong = box(<Feedback grade="wrong" result="wrong" label="Inte riktigt" answer="Non sono tedesco." given="Sono no tedesco" onNext={() => {}} />);
  expect(wrong.querySelector('.label .hd-cross')).not.toBeNull();
  expect(wrong.querySelector('.answer .hd-under')?.textContent).toBe('Non sono tedesco.');
});
