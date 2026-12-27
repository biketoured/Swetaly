// The answer checker on Greek: what is right, forgiven, almost and wrong.
import { checkTyped, containsForm, editDistance, formSet, gradeOf, isLatinOnly, norm, soundKey } from './answer';

const forms = formSet(['έχω', 'έχεις', 'έχει', 'είμαι', 'είσαι', 'είναι', 'μένω', 'μένεις', 'μένει', 'καφές', 'καφέ', 'φίλος', 'φίλο', 'φίλη', 'πόλη', 'πολύ', 'Σουηδός']);
const check = (typed: string, it: string, extra: object = {}) => checkTyped(typed, { it, ...extra }, forms);

test('normalising ignores case, punctuation, final sigma, loose accents and the Greek question mark', () => {
  expect(norm('  Πώς σε λένε;  ')).toBe('πώσ σε λένε');
  expect(norm("Απ’ το σπίτι·")).toBe("απ' το σπίτι");
  expect(norm('´Ελα')).toBe('έλα');
  expect(norm('e\u0301')).toBe('é');
  expect(check('πώς σε λένε', 'Πώς σε λένε;').result).toBe('exact');
  expect(check('ΟΧΙ', 'Όχι!').result).toBe('accent-mild');            // capitals are written without the accent
  expect(check('   ', 'Γεια!').grade).toBe('empty');
});

test('Latin letters only: nothing is graded, the learner is told to switch keyboard', () => {
  expect(check('kalimera', 'Καλημέρα!')).toEqual({ result: 'latin', grade: 'empty' });
  expect([isLatinOnly('kalimera'), isLatinOnly('καλημέρα'), isLatinOnly('το taxi'), isLatinOnly('123')]).toEqual([true, false, false, false]);
});

test('"also accepted" and the item\'s own common errors come first', () => {
  const extra = {
    accept: ['Εσένα, πώς σε λένε;'],
    common_errors: [{ it: 'Πώς με λένε;', result: 'hard', feedback: 'με = mig' }],
  };
  expect(check('εσένα πώς σε λένε', 'Πώς σε λένε;', extra).result).toBe('accepted-variant');
  const ce = check('Πως με λενε', 'Πώς σε λένε;', extra);              // found without its accents too
  expect([ce.result, ce.grade, ce.error?.feedback]).toEqual(['hard', 'almost', 'με = mig']);
});

test('accents: a missing or misplaced one is a forgiven slip, unless it makes another word', () => {
  expect(check('Ευχαριστω', 'Ευχαριστώ!')).toEqual({ result: 'accent-mild', grade: 'ok' });
  expect(check('Ευχάριστω', 'Ευχαριστώ!')).toEqual({ result: 'accent-mild', grade: 'ok' });
  expect(check('Που είναι;', 'Πού είναι;')).toEqual({ result: 'accent-meaning', grade: 'almost' });
  expect(check('Πότε!', 'Ποτέ!')).toEqual({ result: 'accent-meaning', grade: 'almost' });
  expect(check('Ποτε;', 'Πότε;').result).toBe('accent-mild');          // no accent at all is only a missing accent
});

test('spelled by ear is "almost": η ι υ ει οι, ο ω, ε αι and double consonants', () => {
  for (const [typed, it] of [['καλιμέρα', 'Καλημέρα!'], ['ίμε', 'Είμαι.'], ['ευχαριστό', 'Ευχαριστώ.'], ['θάλασα', 'θάλασσα'], ['κε', 'και'], ['το πλίο', 'το πλοίο']]) {
    expect([typed, check(typed, it).result]).toEqual([typed, 'sound']);
  }
  expect(soundKey(norm('τσάι'))).not.toBe(soundKey(norm('τσε')));      // two sounds, not one
  expect(check('τσε', 'τσάι').grade).toBe('wrong');
});

test('a one-key typo is forgiven; another form of the word, a missing -ς and a short word are not', () => {
  expect(check('Καλημέτα!', 'Καλημέρα!').result).toBe('typo');
  expect(check('Ευχαρισώτ', 'Ευχαριστώ').result).toBe('typo');         // two letters swapped
  expect(check('Έχει έναν φίλο.', 'Έχεις έναν φίλο;').result).toBe('wrong');
  expect(check('Ο φίλο', 'Ο φίλος').result).toBe('wrong');
  expect(check('Σουηδό', 'Σουηδός').result).toBe('wrong');             // not a form it knows, but -ς is grammar
  expect(check('νακ', 'ναι').result).toBe('wrong');
  expect(check('Είσαι εδώ.', 'Είναι εδώ.').result).toBe('wrong');
  expect(editDistance('ευχαριστω', 'ευχαρισωτ')).toBe(1);
});

test('every result has its grade', () => {
  expect(['exact', 'accepted-variant', 'accent-mild', 'typo'].map(gradeOf)).toEqual(['ok', 'ok', 'ok', 'ok']);
  expect(['accent-meaning', 'sound', 'hard', 'hint'].map(gradeOf)).toEqual(['almost', 'almost', 'almost', 'almost']);
  expect(['empty', 'latin', 'wrong'].map(gradeOf)).toEqual(['empty', 'empty', 'wrong']);
});

test('containsForm finds a word form in a typed sentence, ignoring accents, spelling by ear and elision', () => {
  expect(containsForm('Θέλω εναν καφε', ['καφές', 'καφέ'])).toBe(true);
  expect(containsForm('Έχω έναν φίλο', ['έχεις'])).toBe(false);
  expect(containsForm("Απ' το σπιτι", ['σπίτι'])).toBe(true);
  expect(containsForm('Με λενε Ελένη', ['με λένε'])).toBe(true);
  expect(containsForm('Σε λένε Ελένη', ['με λένε'])).toBe(false);
  expect(containsForm('καλιμέρα', ['καλημέρα'])).toBe(true);
  expect(containsForm('φίλοσοφος', ['φίλος'])).toBe(false);
});
