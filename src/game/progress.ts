// What happens to a player's progress as they play. Pure rules: nothing is saved or drawn here.
import { gameStatus, pickAnswer, submitGuess, type GameState } from './engine';
import {
  getLevelStatuses,
  levelById,
  lettersForPuzzle,
  LEVELS,
  PUZZLES_PER_LEVEL,
  type LevelId,
  type SolvedCounts,
} from './levels';
import { LEVEL_BONUS, solveScore, totalOf, type ScoreLine } from './scoring';

export const MAX_LIFELINES = 9;
const PRACTICE_ATTEMPTS = 6;

/** A level puzzle, or null for a practice game. */
export type Mode = { level: LevelId; index: number } | null;

export interface Game extends GameState {
  mode: Mode;
  /** Replaying a solved puzzle: no points and no statistics. */
  replay: boolean;
  startedAt: number;
}

export interface Slot {
  solved: boolean;
  word: string | null;
  points: number;
  attempts: number | null;
}

export interface HistoryEntry {
  mode: Mode;
  word: string;
  won: boolean;
  attempts: number;
  /** Points added to the total (0 for practice games). */
  points: number;
  at: number;
}

export interface Progress {
  totalPoints: number;
  gamesPlayed: number;
  gamesWon: number;
  winStreak: number;
  dailyStreak: number;
  levels: Record<LevelId, { slots: Slot[]; bonusPaid: boolean }>;
  lifelines: { reveal: number; eliminate: number; clue: number };
  best: { gameScore: number; winStreak: number; fastestMs: number | null; dayPoints: number };
  today: { day: string; points: number };
  history: HistoryEntry[];
}

export interface Result {
  game: Game;
  won: boolean;
  lines: ScoreLine[];
  total: number;
  kind: 'level' | 'practice' | 'replay';
  completedLevel: LevelId | null;
  unlockedLevel: LevelId | null;
}

export interface Save {
  version: 2;
  progress: Progress;
  /** One game per puzzle, so leaving one and coming back never resets its guesses. */
  games: Record<string, Game>;
  recent: string[];
  lastKey: string | null;
  lastResult: Result | null;
}

export const gameKey = (mode: Mode): string => (mode ? `${mode.level}-${mode.index}` : 'practice');

const emptySlot = (): Slot => ({ solved: false, word: null, points: 0, attempts: null });

export function newProgress(): Progress {
  const levels = Object.fromEntries(
    LEVELS.map((l) => [l.id, { slots: Array.from({ length: PUZZLES_PER_LEVEL }, emptySlot), bonusPaid: false }]),
  ) as Progress['levels'];
  return {
    totalPoints: 0,
    gamesPlayed: 0,
    gamesWon: 0,
    winStreak: 0,
    dailyStreak: 0,
    levels,
    lifelines: { reveal: 2, eliminate: 2, clue: 2 },
    best: { gameScore: 0, winStreak: 0, fastestMs: null, dayPoints: 0 },
    today: { day: '', points: 0 },
    history: [],
  };
}

export function newSave(): Save {
  return { version: 2, progress: newProgress(), games: {}, recent: [], lastKey: null, lastResult: null };
}

export function solvedCounts(progress: Progress): SolvedCounts {
  return Object.fromEntries(LEVELS.map((l) => [l.id, progress.levels[l.id].slots.filter((s) => s.solved).length])) as SolvedCounts;
}

export function winRateLabel(progress: Progress): string {
  if (progress.gamesPlayed === 0) return '–';
  return `${Math.round((progress.gamesWon / progress.gamesPlayed) * 100)}%`;
}

/** Makes sure there is a game to play for this puzzle. An unfinished game is always kept. */
export function openGame(
  save: Save,
  mode: Mode,
  wordsFor: (mode: Mode, letters: number) => string[],
  now: number = Date.now(),
  random: () => number = Math.random,
): Save {
  const key = gameKey(mode);
  const existing = save.games[key];
  if (existing && gameStatus(existing) === 'playing') {
    return save.lastKey === key ? save : { ...save, lastKey: key };
  }
  const level = mode ? levelById(mode.level)! : null;
  const slot = mode ? save.progress.levels[mode.level].slots[mode.index] : null;
  const replay = slot?.solved === true;
  const letters = level && mode ? lettersForPuzzle(level, mode.index) : 5;
  const answer = replay ? slot!.word! : pickAnswer(wordsFor(mode, letters), save.recent, random);
  const game: Game = {
    mode,
    answer,
    attempts: level?.attempts ?? PRACTICE_ATTEMPTS,
    hard: level?.hard ?? false,
    guesses: [],
    replay,
    startedAt: now,
  };
  return {
    ...save,
    games: { ...save.games, [key]: game },
    recent: replay ? save.recent : [...save.recent, answer].slice(-300),
    lastKey: key,
  };
}

export type PlayOutcome = { ok: true; save: Save; finished: boolean } | { ok: false; error: string };

export function playGuess(
  save: Save,
  key: string,
  word: string,
  isWord: (word: string) => boolean,
  now: number = Date.now(),
): PlayOutcome {
  const game = save.games[key];
  if (!game) return { ok: false, error: 'This game is over' };
  const result = submitGuess(game, word, isWord);
  if (!result.ok) return result;
  const next = { ...game, ...result.game };
  const updated = { ...save, games: { ...save.games, [key]: next } };
  const finished = gameStatus(next) !== 'playing';
  return { ok: true, finished, save: finished ? finishGame(updated, next, now) : updated };
}

/** Records a finished game. Points are given once per puzzle. */
function finishGame(save: Save, game: Game, now: number): Save {
  const won = gameStatus(game) === 'won';
  const attempt = game.guesses.length;
  const result: Result = { game, won, lines: [], total: 0, kind: 'replay', completedLevel: null, unlockedLevel: null };

  const slot = game.mode ? save.progress.levels[game.mode.level].slots[game.mode.index] : null;
  if (game.replay || slot?.solved) return { ...save, lastResult: result };

  const progress: Progress = structuredClone(save.progress);
  result.kind = game.mode ? 'level' : 'practice';
  result.lines = won ? solveScore(attempt) : [];
  const solvePoints = totalOf(result.lines);

  progress.gamesPlayed += 1;
  progress.gamesWon += won ? 1 : 0;
  progress.winStreak = won ? progress.winStreak + 1 : 0;
  progress.best.winStreak = Math.max(progress.best.winStreak, progress.winStreak);
  if (won) {
    const taken = Math.max(0, now - game.startedAt);
    progress.best.fastestMs = Math.min(progress.best.fastestMs ?? taken, taken);
  }

  if (game.mode && won) {
    const { level: id, index } = game.mode;
    const lockedBefore = getLevelStatuses(solvedCounts(progress)).map((s) => s.locked);
    const level = progress.levels[id];
    level.slots[index] = { solved: true, word: game.answer, points: solvePoints, attempts: attempt };
    progress.best.gameScore = Math.max(progress.best.gameScore, solvePoints);

    if (!level.bonusPaid && level.slots.every((s) => s.solved)) {
      level.bonusPaid = true;
      result.completedLevel = id;
      result.lines = [...result.lines, { label: `${levelById(id)!.name} level completed`, points: LEVEL_BONUS }];
      for (const kind of ['reveal', 'eliminate', 'clue'] as const) {
        progress.lifelines[kind] = Math.min(MAX_LIFELINES, progress.lifelines[kind] + 1);
      }
    }

    const opened = getLevelStatuses(solvedCounts(progress)).find((s, i) => lockedBefore[i] && !s.locked);
    result.unlockedLevel = opened?.level.id ?? null;
  }

  result.total = totalOf(result.lines);
  const added = result.kind === 'level' ? result.total : 0;
  progress.totalPoints += added;

  const day = new Date(now).toISOString().slice(0, 10);
  progress.today = { day, points: (progress.today.day === day ? progress.today.points : 0) + added };
  progress.best.dayPoints = Math.max(progress.best.dayPoints, progress.today.points);
  progress.history = [{ mode: game.mode, word: game.answer, won, attempts: attempt, points: added, at: now }, ...progress.history].slice(0, 20);

  return { ...save, progress, lastResult: result };
}

/** The first unsolved puzzle in a level, or null if all are solved. */
export function nextUnsolved(progress: Progress, id: LevelId): number | null {
  const index = progress.levels[id].slots.findIndex((s) => !s.solved);
  return index < 0 ? null : index;
}

/** Where "Continue playing" should go. */
export function continueTarget(save: Save, unlockAll = false): Mode {
  const last = save.lastKey ? save.games[save.lastKey] : undefined;
  if (last && gameStatus(last) === 'playing' && last.guesses.length > 0) return last.mode;
  const statuses = getLevelStatuses(solvedCounts(save.progress), unlockAll);
  // After finishing a puzzle, stay in the level you were playing.
  const lastLevel = last?.mode?.level;
  const unlocked = statuses.filter((s) => !s.locked).reverse();
  const ordered = [...unlocked.filter((s) => s.level.id === lastLevel), ...unlocked];
  for (const { level } of ordered) {
    const index = nextUnsolved(save.progress, level.id);
    if (index !== null) return { level: level.id, index };
  }
  return null;
}

export const playPath = (mode: Mode): string => (mode ? `/play?level=${mode.level}&puzzle=${mode.index + 1}` : '/play');
