// Ported from scripts/test/learner.test.mjs (same cases), plus containsForm.
import { checkTyped, norm, editDistance, containsForm } from './answer';

const forms = new Set(['ho', 'hai', 'ha', 'non', 'fame', 'nonna', 'nona', 'italiano', 'italiana']);

test('normalising ignores case, punctuation and curly apostrophes', () => {
  expect(norm('  Un po’ di latte, per favore! ')).toBe("un po' di latte per favore");
  expect(checkTyped('un americano per lei va bene subito', { it: 'Un americano per Lei? Va bene. Subito!' }).result).toBe('exact');
  expect(checkTyped('   ', { it: 'Ciao!' }).grade).toBe('empty');
});

test('"also accepted" and the item\'s own common errors come first', () => {
  const item = {
    it: 'Lei è italiano?', accept: ['È italiano?'],
    common_errors: [{ it: 'Lei e italiano?', result: 'accent-meaning', feedback: 'è = är' }, { it: 'Sei italiano?', result: 'hard' }],
  };
  expect(checkTyped('è italiano', item).result).toBe('accepted-variant');
  const ce = checkTyped('Lei e italiano?', item);
  expect([ce.result, ce.grade, ce.error?.feedback]).toEqual(['accent-meaning', 'almost', 'è = är']);
  expect(checkTyped('Sei italiano?', item).grade).toBe('almost');
});

test('accents follow architecture §5 (never wrong; e/è is Hard, perche is Good)', () => {
  expect(checkTyped('Chi e?', { it: 'Chi è?' })).toEqual({ result: 'accent-meaning', grade: 'almost' });
  expect(checkTyped('Perche?', { it: 'Perché?' })).toEqual({ result: 'accent-mild', grade: 'ok' });
  expect(checkTyped('Perchè?', { it: 'Perché?' })).toEqual({ result: 'accent-mild', grade: 'ok' });
});

test('single vs double consonant is "almost", a one-key typo is forgiven, a real other form is wrong', () => {
  expect(checkTyped('La nona!', { it: 'La nonna!' }, forms).result).toBe('double');
  expect(checkTyped('Buongiorpo, signora!', { it: 'Buongiorno, signora!' }, forms).result).toBe('typo');
  expect(checkTyped('Buongiorno, signroa!', { it: 'Buongiorno, signora!' }, forms).result).toBe('typo');
  expect(checkTyped('No, non ha fame.', { it: 'No, non ho fame.' }, forms).result).toBe('wrong');
  expect(checkTyped('Mio nonno è italiana.', { it: 'Mio nonno è italiano.' }, forms).result).toBe('wrong');
  expect(checkTyped('Ciao, Lucaa! Come stai?', { it: 'Ciao, Luca! Come stai?' }, forms).result).toBe('typo');
  expect(checkTyped('Cho è?', { it: 'Chi è?' }, forms).result).toBe('wrong');
  expect(editDistance('signora', 'signroa')).toBe(1);
});

test('containsForm finds a word form in a typed sentence, ignoring accents, doubles and elision', () => {
  expect(containsForm('No, non ho fame', ['fame'])).toBe(true);
  expect(containsForm('No, non ha fame', ['ho'])).toBe(false);
  expect(containsForm("Dov'e l'acqua?", ['acqua'])).toBe(true);
  expect(containsForm('Un caffe per favore', ['per favore'])).toBe(true);
  expect(containsForm('Un caffe per piacere', ['per favore'])).toBe(false);
  expect(containsForm("c'e un problema", ["c'è"])).toBe(true);
  expect(containsForm('famelico', ['fame'])).toBe(false);
});
