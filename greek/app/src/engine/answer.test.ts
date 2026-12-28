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

test('accents: a missing one is always a forgiven slip, a misplaced one unless it makes another word', () => {
  for (const [typed, it] of [['Πως σε λενε', 'Πώς σε λένε;'], ['Που ειναι;', 'Πού είναι;'], ['καφε η γαλα', 'Καφέ ή γάλα;'], ['αλλα', 'αλλά'], ['το τσαι', 'το τσάι'], ['Μαιου', 'Μαΐου']]) {
    expect([typed, check(typed, it)]).toEqual([typed, { result: 'accent-mild', grade: 'ok' }]);
  }
  expect(check('Ευχαριστω', 'Ευχαριστώ!')).toEqual({ result: 'accent-mild', grade: 'ok' });
  expect(check('Ευχάριστω', 'Ευχαριστώ!')).toEqual({ result: 'accent-mild', grade: 'ok' });
  expect(check('Καφέ, πού είναι ζεστός', 'Καφέ, που είναι ζεστός')).toEqual({ result: 'accent-meaning', grade: 'almost' });
  expect(check('Πότε!', 'Ποτέ!')).toEqual({ result: 'accent-meaning', grade: 'almost' });
  expect(check('Ποτε;', 'Πότε;').result).toBe('accent-mild');          // no accent at all is only a missing accent
});

test('an apostrophe typed as the accent counts as the accent, wherever it stands and however many (Edvard, 2026-12-28)', () => {
  for (const [typed, it] of [["καλημε'ρα", 'Καλημέρα!'], ["καλημ'ερα", 'Καλημέρα!'], ["Πω'ς σε λε'νε", 'Πώς σε λένε;'], ["που' εισαι", 'Πού είσαι;'], ['σ ευχαριστω', "Σ' ευχαριστώ!"]]) {
    expect([typed, check(typed, it)]).toEqual([typed, { result: 'accent-mild', grade: 'ok' }]);
  }
  expect(containsForm("Πω'ς σε λε'νε", ['λένε'])).toBe(true);
});

test('letters (Edvard, 2026-12-28): one wrong is right with a slip, two are "almost", three are wrong, over the whole answer', () => {
  const all = (it: string, list: string[]) => list.map(typed => check(typed, it).result);
  expect(all('Καλημέρα!', ['καλημετα', 'καλιμέρα', 'καληέρα', 'καλημέραα'])).toEqual(['typo', 'typo', 'typo', 'typo']);
  expect(all('Καλημέρα!', ['κσλημετα', 'καλιμετα', 'καλμετα'])).toEqual(['typos', 'typos', 'typos']);
  expect(all('Καλημέρα!', ['κσλιμετα', 'καλησπερα'])).toEqual(['wrong', 'typos']);
  expect(all('Είμαι από τη Σουηδία.', ['ειμαι απο τη Σουηδοα', 'ειμια απο τη Σουηδοα', 'ειμια απι τη Σουηδοα', 'ειμαι Σουηδια'])).toEqual(['typo', 'typos', 'wrong', 'wrong']);
  expect(gradeOf('typos')).toBe('almost');
  expect(all('Γεια σου!', ['γειασου', 'γει α σου'])).toEqual(['typo', 'typo']);          // a space counts as a letter
  expect(check('πεδί', 'παιδί').result).toBe('typo');                  // αι is one wrong letter
});

test('spelled by ear is never worse than "almost", also with many letters, in a short word or as another form', () => {
  for (const [typed, it] of [['καλιμαίρα', 'Καλημέρα!'], ['ίμε', 'Είμαι.'], ['κε', 'και'], ['πόλη', 'πολύ'], ['ι θάλασα', 'η θάλασσα']]) {
    expect([typed, check(typed, it).result]).toEqual([typed, 'sound']);
  }
  expect(soundKey(norm('τσάι'))).not.toBe(soundKey(norm('τσε')));      // two sounds, not one
});

test('a one-key typo is forgiven; another form of the word, a missing -ς and a short word are not', () => {
  expect(check('Καλημέτα!', 'Καλημέρα!').result).toBe('typo');
  expect(check('Ευχαρισώτ', 'Ευχαριστώ').result).toBe('typo');         // two letters swapped
  expect(check('Έχει έναν φίλο.', 'Έχεις έναν φίλο;').result).toBe('wrong');
  expect(check('Ο φίλο', 'Ο φίλος').result).toBe('wrong');
  expect(check('Σουηδό', 'Σουηδός').result).toBe('wrong');             // not a form it knows, but -ς is grammar
  expect(check('νακ', 'ναι').result).toBe('wrong');
  expect(check('και', 'Ναι!').result).toBe('wrong');
  expect(check('Σουιδό', 'Σουηδός').result).toBe('wrong');             // two letters, and one of them is the ending
  expect(check('Έχει έναν φίκο.', 'Έχεις έναν φίλο;').result).toBe('wrong');
  expect(check('Είσαι εδώ.', 'Είναι εδώ.').result).toBe('wrong');
  expect(editDistance('ευχαριστω', 'ευχαρισωτ')).toBe(1);
});

test('every result has its grade', () => {
  expect(['exact', 'accepted-variant', 'accent-mild', 'typo'].map(gradeOf)).toEqual(['ok', 'ok', 'ok', 'ok']);
  expect(['accent-meaning', 'sound', 'typos', 'hard', 'hint'].map(gradeOf)).toEqual(['almost', 'almost', 'almost', 'almost', 'almost']);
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
