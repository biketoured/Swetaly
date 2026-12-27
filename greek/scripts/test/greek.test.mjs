// Tests for scripts/lib/greek.mjs and the word index: letters, accents, tokens, and how a line is linked to words.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { accentProblem, mixedLetters, vowels, wordKey } from '../lib/greek.mjs';
import { conjugate, linkLine, tokenize } from '../lib/content.mjs';
import { mini } from './mini.mjs';

test('accents: a word with several syllables needs one, a one-syllable word has none', () => {
  for (const ok of ['γεια', 'για', 'ποιος', 'μια', 'μία', 'δύο', 'δυο', 'ναι', 'όχι', 'καλημέρα', 'πλοίο', 'τσάι', 'καΐκι', 'μαϊμού', 'ή', 'πού', 'πώς', 'είναι', 'όνομά', 'γιατί', "σ'", "απ'"]) assert.equal(accentProblem(ok), null, ok);
  for (const [word, why] of [['καλημερα', /no accent/], ['ευχαριστω', /no accent/], ['ειναι', /no accent/], ['γιατι', /no accent/], ['ναί', /one syllable/], ['τό', /one syllable/], ['κάφές', /too many/]]) assert.match(accentProblem(word) ?? '', why, word);
  assert.equal(accentProblem('ΕΞΟΔΟΣ'), null, 'capitals are written without accents');
});

test('vowels: two letters can be one sound, unless the accent or the two dots say otherwise', () => {
  const v = w => vowels(w).map(x => x.text);
  assert.deepEqual(v('ευχαριστώ'), ['ευ', 'α', 'ι', 'ώ']);
  assert.deepEqual(v('είναι'), ['εί', 'αι']);
  assert.deepEqual(v('τσάι'), ['ά', 'ι']);
  assert.deepEqual(v('καΐκι'), ['α', 'ΐ', 'ι']);
});

test('a Latin letter inside a Greek word is found, though it looks the same', () => {
  assert.equal(mixedLetters('Tο'), true);        // Latin T
  assert.equal(mixedLetters('Το'), false);
  assert.equal(mixedLetters('Santorini'), false);
});

test('present tense: the four regular classes', () => {
  assert.deepEqual(conjugate('μένω', 'a'), ['μένω', 'μένεις', 'μένει', 'μένουμε', 'μένετε', 'μένουν']);
  assert.deepEqual(conjugate('μιλάω', 'b1'), ['μιλάω', 'μιλάς', 'μιλάει', 'μιλάμε', 'μιλάτε', 'μιλάνε']);
  assert.deepEqual(conjugate('μπορώ', 'b2'), ['μπορώ', 'μπορείς', 'μπορεί', 'μπορούμε', 'μπορείτε', 'μπορούν']);
  assert.deepEqual(conjugate('έρχομαι', 'omai'), ['έρχομαι', 'έρχεσαι', 'έρχεται', 'ερχόμαστε', 'έρχεστε', 'έρχονται']);
  assert.deepEqual(conjugate('μένω', 'b2'), [], 'a class that does not fit the word gives nothing');
});

test('tokenize: Greek punctuation goes, apostrophes stay, a word in capitals keeps its letters', () => {
  assert.deepEqual(tokenize('Πώς σε λένε; «Ναι» · όχι…'), ['πώς', 'σε', 'λένε', 'ναι', 'όχι']);
  assert.deepEqual(tokenize('Απ’ εδώ, 5 ευρώ!'), ["απ'", 'εδώ', '5', 'ευρώ']);
  assert.deepEqual(tokenize('ΚΑΦΕΣ'), ['καφες'], 'the last Σ becomes ς');
  assert.equal(wordKey('όνομά'), 'όνομα', 'the second accent before μου is dropped');
});

test('linkLine: phrases, a noun or name with its article, names, numbers and unknown words', () => {
  const { index } = mini();
  const items = linkLine('Με λένε Ελένη. Το πλοίο; 5 ξυζ, η Ελένη με τον Αλέξανδρο', index);
  assert.deepEqual(items.map(i => i.text), ['με λένε', 'ελένη', 'το πλοίο', '5', 'ξυζ', 'η ελένη', 'με', 'τον αλέξανδρο']);
  assert.deepEqual(items[0].ids, ['w-me-lene']);
  assert.equal(items[1].name, 'eleni');
  assert.deepEqual([items[2].ids, items[2].article], [['w-ploio'], true]);
  assert.equal(items[3].number, true);
  assert.equal(items[4].unknown, true);
  assert.equal(items[5].name, 'eleni');
  assert.deepEqual(items[6].ids, ['w-me'], 'με alone is "with", not the start of the phrase');
  assert.equal(items[7].name, 'alexandros');
});

test('linkLine: the object form takes its own article; a wrong pair is two words', () => {
  const { index } = mini();
  const texts = t => linkLine(t, index).map(i => i.text);
  assert.deepEqual(texts('τον καφέ'), ['τον καφέ']);
  assert.deepEqual(texts('τη θάλασσα'), ['τη θάλασσα']);
  assert.deepEqual(texts('τον καφές'), ['τον', 'καφές']);
  assert.deepEqual(texts('τους φίλους'), ['τους φίλους']);
});

test('linkLine: a sign in capitals and a second accent find their word, each with its place in the line', () => {
  const { index } = mini();
  assert.deepEqual(linkLine('ΤΟ ΠΛΟΙΟ', index)[0].ids, ['w-ploio']);
  const line = 'Πού είναι το όνομά μου;', items = linkLine(line, index);
  assert.deepEqual(items.map(i => i.ids?.[0]), ['w-pou', 'w-eimai', 'w-to-onoma', 'w-mou']);
  assert.equal(line.slice(items[2].toks[1].start, items[2].toks[1].end), 'όνομά');
});

test('linkLine: a word the lesson lists under names wins over the dictionary', () => {
  const { index } = mini();
  assert.equal(linkLine('Η γάτα', index, ['γάτα']).at(-1).ids?.[0] ?? null, 'w-gata', 'with its article it is still the cat');
  assert.equal(linkLine('Γάτα!', index, ['γάτα'])[0].name, 'γάτα');
});
