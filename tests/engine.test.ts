import { describe, expect, it } from 'vitest';
import { isWord } from '../src/data/words/allowed';
import { ANSWERS_5 } from '../src/data/words/answers5';
import { LEVEL_WORDS } from '../src/data/words/levelWords';
import { lettersForPuzzle, LEVELS } from '../src/game/levels';
import { gameStatus, keyboardStates, pickAnswer, scoreGuess, submitGuess, type GameState } from '../src/game/engine';

// Short codes: G = green (correct), Y = yellow (present), - = grey (absent).
const colours = (guess: string, answer: string) =>
  scoreGuess(guess, answer)
    .map((s) => ({ correct: 'G', present: 'Y', absent: '-' })[s])
    .join('');

const newGame = (answer = 'plant'): GameState => ({ answer, attempts: 6, guesses: [] });

function play(game: GameState, ...words: string[]): GameState {
  for (const word of words) {
    const result = submitGuess(game, word, isWord);
    if (!result.ok) throw new Error(`${word}: ${result.error}`);
    game = result.game;
  }
  return game;
}

describe('colouring a guess', () => {
  it.each([
    ['plant', 'plant', 'GGGGG'], // exactly right
    ['jumbo', 'plant', '-----'], // nothing in common
    ['crane', 'plant', '--GG-'],
    ['nasty', 'plant', 'YY-Y-'],
    // Repeated letters
    ['puppy', 'apple', 'Y-G--'], // only two of the three Ps are coloured
    ['geese', 'those', '---GG'], // the green E uses up the only E
    ['eerie', 'there', 'Y-Y-G'], // one green E, one yellow E, the third grey
    ['lolly', 'alloy', 'YYG-G'],
    ['speed', 'abide', '--Y-Y'], // two Es guessed, one in the answer
    ['abide', 'speed', '---YY'],
    ['llama', 'hello', 'YY---'], // two Ls in both
    ['sassy', 'glass', 'YY-G-'],
  ])('%s against %s is %s', (guess, answer, expected) => {
    expect(colours(guess, answer)).toBe(expected);
  });

  it('keeps the best colour for each keyboard letter', () => {
    const keys = keyboardStates(['puppy', 'apple'], 'apple');
    expect(keys.p).toBe('correct');
    expect(keys.u).toBe('absent');
    expect(keyboardStates(['puppy'], 'apple').p).toBe('correct');
    expect(keyboardStates(['apple', 'puppy'], 'apple').p).toBe('correct'); // never downgraded
  });
});

describe('playing a game', () => {
  it('is won by guessing the word', () => {
    const game = play(newGame(), 'crane', 'plant');
    expect(gameStatus(game)).toBe('won');
  });

  it('is lost after six wrong guesses, and takes no more', () => {
    const wrong = ['crane', 'jumbo', 'slant', 'chant', 'grant'];
    const five = play(newGame(), ...wrong);
    expect(gameStatus(five)).toBe('playing');
    const six = play(five, 'giant');
    expect(gameStatus(six)).toBe('lost');
    expect(submitGuess(six, 'plant', isWord)).toEqual({ ok: false, error: 'This game is over' });
  });

  it('can be won on the last attempt', () => {
    expect(gameStatus(play(newGame(), 'crane', 'jumbo', 'slant', 'chant', 'grant', 'plant'))).toBe('won');
  });

  it('refuses words that are too short or not real, without using an attempt', () => {
    expect(submitGuess(newGame(), 'pla', isWord)).toEqual({ ok: false, error: 'Not enough letters' });
    expect(submitGuess(newGame(), 'plnat', isWord)).toEqual({ ok: false, error: 'Not in the word list' });
    expect(submitGuess(newGame(), 'zzzzz', isWord)).toEqual({ ok: false, error: 'Not in the word list' });
  });

  it('accepts capital letters', () => {
    expect(gameStatus(play(newGame(), 'PLANT'))).toBe('won');
  });
});

describe('words', () => {
  it('has many answers, all five letters, all different and all accepted as guesses', () => {
    expect(ANSWERS_5.length).toBeGreaterThan(1000);
    expect(new Set(ANSWERS_5).size).toBe(ANSWERS_5.length);
    expect(ANSWERS_5.filter((w) => !/^[a-z]{5}$/.test(w) || !isWord(w))).toEqual([]);
  });

  it('has enough accepted words for every level, of the right length', () => {
    const seen: string[] = [];
    for (const level of LEVELS) {
      for (let i = 0; i < 10; i++) {
        const length = lettersForPuzzle(level, i);
        expect(LEVEL_WORDS[level.id][length]?.length, `${level.id} ${length}`).toBeGreaterThanOrEqual(20);
      }
      for (const [length, words] of Object.entries(LEVEL_WORDS[level.id])) {
        expect(words.filter((w) => w.length !== Number(length) || !isWord(w))).toEqual([]);
        seen.push(...words);
      }
    }
    expect(seen.filter((w, i) => seen.indexOf(w) !== i)).toEqual([]); // no word in two levels
  });

  it('does not repeat a recent answer', () => {
    expect(pickAnswer(['apple', 'plant'], ['apple'], () => 0)).toBe('plant');
    expect(pickAnswer(['apple'], ['apple'], () => 0)).toBe('apple');
  });
});

describe('using your clues (Expert and Master)', () => {
  const hard = (answer: string, ...guesses: string[]): GameState => ({ answer, attempts: 6, hard: true, guesses });

  it('keeps green letters in place', () => {
    expect(submitGuess(hard('plant', 'crane'), 'jumbo', isWord)).toEqual({ ok: false, error: 'Letter 3 must be A' });
    expect(submitGuess(hard('plant', 'crane'), 'slant', isWord).ok).toBe(true);
  });

  it('requires yellow letters to be used', () => {
    expect(submitGuess(hard('plant', 'nasty'), 'jumbo', isWord)).toEqual({ ok: false, error: 'Your guess must use N' });
  });

  it('requires repeated letters as often as they were found', () => {
    expect(submitGuess(hard('apple', 'puppy'), 'plane', isWord)).toEqual({ ok: false, error: 'Letter 3 must be P' });
    expect(submitGuess(hard('hello', 'llama'), 'world', isWord)).toEqual({ ok: false, error: 'Use L 2 times' });
  });

  it('does not apply to other levels', () => {
    expect(submitGuess({ ...hard('plant', 'crane'), hard: false }, 'jumbo', isWord).ok).toBe(true);
  });
});
