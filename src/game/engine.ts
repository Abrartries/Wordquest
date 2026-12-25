// The rules of the guessing game. No screens or saving here, so it is easy to test
// and the online server can use the very same code later.
export type LetterState = 'correct' | 'present' | 'absent';
export type GameStatus = 'playing' | 'won' | 'lost';

export interface GameState {
  answer: string;
  attempts: number;
  guesses: string[];
  /** Expert and Master: every guess must use the clues already found. */
  hard?: boolean;
}

/** Colours one guess. A letter is only coloured as many times as the answer contains it. */
export function scoreGuess(guess: string, answer: string): LetterState[] {
  const result: LetterState[] = Array(guess.length).fill('absent');
  const unmatched: Record<string, number> = {};

  // First pass: letters in the right place.
  [...answer].forEach((letter, i) => {
    if (guess[i] === letter) result[i] = 'correct';
    else unmatched[letter] = (unmatched[letter] ?? 0) + 1;
  });

  // Second pass: right letters in the wrong place, limited to the copies still unmatched.
  [...guess].forEach((letter, i) => {
    if (result[i] !== 'correct' && unmatched[letter] > 0) {
      result[i] = 'present';
      unmatched[letter] -= 1;
    }
  });
  return result;
}

const RANK: Record<LetterState, number> = { absent: 1, present: 2, correct: 3 };

/** The best colour seen for each letter, used to colour the keyboard. */
export function keyboardStates(guesses: string[], answer: string): Partial<Record<string, LetterState>> {
  const keys: Partial<Record<string, LetterState>> = {};
  for (const guess of guesses) {
    scoreGuess(guess, answer).forEach((state, i) => {
      const letter = guess[i];
      const previous = keys[letter];
      if (!previous || RANK[state] > RANK[previous]) keys[letter] = state;
    });
  }
  return keys;
}

/** Explains which clue a guess ignores, or returns null if it uses them all. */
export function missedClue(guess: string, { answer, guesses }: Pick<GameState, 'answer' | 'guesses'>): string | null {
  for (const previous of guesses) {
    const states = scoreGuess(previous, answer);
    const needed: Record<string, number> = {};
    for (let i = 0; i < previous.length; i++) {
      if (states[i] === 'absent') continue;
      const letter = previous[i];
      needed[letter] = (needed[letter] ?? 0) + 1;
      if (states[i] === 'correct' && guess[i] !== letter) return `Letter ${i + 1} must be ${letter.toUpperCase()}`;
    }
    for (const [letter, count] of Object.entries(needed)) {
      if ([...guess].filter((l) => l === letter).length < count) {
        return count === 1 ? `Your guess must use ${letter.toUpperCase()}` : `Use ${letter.toUpperCase()} ${count} times`;
      }
    }
  }
  return null;
}

export function gameStatus({ answer, attempts, guesses }: GameState): GameStatus {
  if (guesses.includes(answer)) return 'won';
  return guesses.length >= attempts ? 'lost' : 'playing';
}

export type GuessResult = { ok: true; game: GameState } | { ok: false; error: string };

export function submitGuess(game: GameState, raw: string, isWord: (word: string) => boolean): GuessResult {
  const guess = raw.toLowerCase();
  if (gameStatus(game) !== 'playing') return { ok: false, error: 'This game is over' };
  if (guess.length !== game.answer.length) return { ok: false, error: 'Not enough letters' };
  // A rejected word does not use up an attempt.
  if (guess !== game.answer && !isWord(guess)) return { ok: false, error: 'Not in the word list' };
  const missed = game.hard ? missedClue(guess, game) : null;
  if (missed) return { ok: false, error: missed };
  return { ok: true, game: { ...game, guesses: [...game.guesses, guess] } };
}

/** Picks a random answer, avoiding the ones played recently. */
export function pickAnswer(answers: string[], recent: string[], random: () => number = Math.random): string {
  const fresh = answers.filter((word) => !recent.includes(word));
  const pool = fresh.length > 0 ? fresh : answers;
  return pool[Math.floor(random() * pool.length)];
}
