import { describe, expect, it } from 'vitest';
import { LEVEL_WORDS } from '../src/data/words/levelWords';
import { getLevelStatuses, type LevelId } from '../src/game/levels';
import {
  continueTarget,
  gameKey,
  newSave,
  openGame,
  playGuess,
  solvedCounts,
  type Mode,
  type Save,
} from '../src/game/progress';
import { solveScore, totalOf } from '../src/game/scoring';

const words = (mode: Mode, letters: number) => (mode ? LEVEL_WORDS[mode.level][letters] : ['plant', 'crane', 'slant']);
const anyWord = () => true;

/** Plays one game, using up `wrong` guesses first. With more than the attempts allowed, it is lost. */
function play(save: Save, mode: Mode, wrong = 0): Save {
  save = openGame(save, mode, words, 1000);
  const key = gameKey(mode);
  const { answer, attempts, hard } = save.games[key];
  // A wrong word of the right length. Clue rules are tested separately.
  if (hard) save = { ...save, games: { ...save.games, [key]: { ...save.games[key], hard: false } } };
  const miss = 'q'.repeat(answer.length);
  const guesses = [...Array(Math.min(wrong, attempts)).fill(miss), ...(wrong < attempts ? [answer] : [])];
  for (const guess of guesses) {
    const outcome = playGuess(save, key, guess, anyWord, 5000);
    if (!outcome.ok) throw new Error(outcome.error);
    save = outcome.save;
  }
  return save;
}

const solve = (save: Save, level: LevelId, from: number, to: number) => {
  for (let index = from; index < to; index++) save = play(save, { level, index });
  return save;
};

describe('scoring', () => {
  it.each([
    [1, 120],
    [2, 100],
    [3, 80],
    [4, 60],
    [5, 45],
    [6, 30],
  ])('solving on attempt %i with no lifelines earns %i', (attempt, points) => {
    expect(totalOf(solveScore(attempt))).toBe(points);
    const save = play(newSave(), { level: 'beginner', index: 0 }, attempt - 1);
    expect(save.progress.totalPoints).toBe(points);
    expect(save.lastResult!.total).toBe(points);
  });

  it('gives nothing for a loss and ends the winning streak', () => {
    let save = solve(newSave(), 'beginner', 0, 2);
    expect(save.progress.winStreak).toBe(2);
    save = play(save, { level: 'beginner', index: 2 }, 6);
    expect(save.progress).toMatchObject({ totalPoints: 240, winStreak: 0, gamesPlayed: 3, gamesWon: 2 });
    expect(save.progress.best.winStreak).toBe(2);
    expect(save.progress.best.gameScore).toBe(120);
  });

  it('does not add practice scores to the total', () => {
    const save = play(newSave(), null);
    expect(save.progress.totalPoints).toBe(0);
    expect(save.lastResult).toMatchObject({ kind: 'practice', total: 120 });
    expect(save.progress.gamesPlayed).toBe(1);
  });

  it('gives no second reward for a solved puzzle', () => {
    const once = play(newSave(), { level: 'beginner', index: 0 });
    const twice = play(once, { level: 'beginner', index: 0 });
    expect(twice.progress).toEqual(once.progress);
    expect(twice.lastResult).toMatchObject({ kind: 'replay', total: 0 });
    expect(twice.games['beginner-0'].answer).toBe(once.games['beginner-0'].answer);
  });

  it('gives a new word after a failed puzzle', () => {
    const lost = play(newSave(), { level: 'beginner', index: 0 }, 6);
    const again = openGame(lost, { level: 'beginner', index: 0 }, words);
    expect(again.games['beginner-0'].answer).not.toBe(lost.games['beginner-0'].answer);
    expect(again.games['beginner-0'].guesses).toEqual([]);
  });
});

describe('levels and rewards', () => {
  it('unlocks Easy on the seventh solve, and says so once', () => {
    let save = solve(newSave(), 'beginner', 0, 6);
    expect(getLevelStatuses(solvedCounts(save.progress))[1].locked).toBe(true);
    save = solve(save, 'beginner', 6, 7);
    expect(save.lastResult!.unlockedLevel).toBe('easy');
    expect(getLevelStatuses(solvedCounts(save.progress))[1].locked).toBe(false);
    save = solve(save, 'beginner', 7, 8);
    expect(save.lastResult!.unlockedLevel).toBeNull();
  });

  it('pays the level bonus and lifelines once, on the tenth solve', () => {
    let save = solve(newSave(), 'beginner', 0, 9);
    expect(save.progress.levels.beginner.bonusPaid).toBe(false);
    save = solve(save, 'beginner', 9, 10);
    expect(save.lastResult).toMatchObject({ completedLevel: 'beginner', total: 170 });
    expect(save.progress.totalPoints).toBe(10 * 120 + 50);
    expect(save.progress.lifelines).toEqual({ reveal: 3, eliminate: 3, clue: 3 });
    save = solve(save, 'beginner', 0, 10);
    expect(save.progress.totalPoints).toBe(1250);
    expect(save.progress.lifelines.reveal).toBe(3);
  });

  it('never holds more than 9 of a lifeline', () => {
    let save = newSave();
    save.progress.lifelines.clue = 9;
    save = solve(save, 'beginner', 0, 10);
    expect(save.progress.lifelines.clue).toBe(9);
  });

  it('uses five attempts and the clue rule on Master', () => {
    const save = openGame(newSave(), { level: 'master', index: 9 }, words);
    expect(save.games['master-9']).toMatchObject({ attempts: 5, hard: true });
    expect(save.games['master-9'].answer).toHaveLength(8);
  });

  it('continues with the next unsolved puzzle, or an unfinished one', () => {
    expect(continueTarget(newSave())).toEqual({ level: 'beginner', index: 0 });
    let save = solve(newSave(), 'beginner', 0, 7);
    // Still in Beginner, since that is what was being played.
    expect(continueTarget(save)).toEqual({ level: 'beginner', index: 7 });
    save = openGame(save, { level: 'easy', index: 3 }, words);
    const outcome = playGuess(save, 'easy-3', 'qqqq', anyWord);
    if (!outcome.ok) throw new Error(outcome.error);
    expect(continueTarget(outcome.save)).toEqual({ level: 'easy', index: 3 });
  });
});
