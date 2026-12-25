import { describe, expect, it } from 'vitest';
import { ALLOWED_5 } from '../src/data/words/allowed5';
import { ANSWERS_5 } from '../src/data/words/answers5';
import { gameStatus, keyboardStates, pickAnswer, scoreGuess, submitGuess, type GameState } from '../src/game/engine';

// Short codes: G = green (correct), Y = yellow (present), - = grey (absent).
const colours = (guess: string, answer: string) =>
  scoreGuess(guess, answer)
    .map((s) => ({ correct: 'G', present: 'Y', absent: '-' })[s])
    .join('');

const isWord = (word: string) => ALLOWED_5.has(word);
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
    expect(ANSWERS_5.filter((w) => !/^[a-z]{5}$/.test(w) || !ALLOWED_5.has(w))).toEqual([]);
  });

  it('does not repeat a recent answer', () => {
    expect(pickAnswer(['apple', 'plant'], ['apple'], () => 0)).toBe('plant');
    expect(pickAnswer(['apple'], ['apple'], () => 0)).toBe('apple');
  });
});
