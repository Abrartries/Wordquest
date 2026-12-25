// The six difficulty levels and the rules for locking and unlocking them.
export type LevelId = 'beginner' | 'easy' | 'intermediate' | 'advanced' | 'expert' | 'master';

export interface Level {
  id: LevelId;
  name: string;
  minLetters: number;
  maxLetters: number;
  attempts: number;
  description: string;
  /** Guesses must use the clues already found. */
  hard: boolean;
}

export const PUZZLES_PER_LEVEL = 10;
export const SOLVES_TO_UNLOCK_NEXT = 7;

export const LEVELS: Level[] = [
  { id: 'beginner', name: 'Beginner', minLetters: 3, maxLetters: 4, attempts: 6, description: 'Short, everyday words', hard: false },
  { id: 'easy', name: 'Easy', minLetters: 4, maxLetters: 5, attempts: 6, description: 'Common words', hard: false },
  { id: 'intermediate', name: 'Intermediate', minLetters: 5, maxLetters: 6, attempts: 6, description: 'Some repeated letters', hard: false },
  { id: 'advanced', name: 'Advanced', minLetters: 6, maxLetters: 7, attempts: 6, description: 'Less common words, more repeats', hard: false },
  { id: 'expert', name: 'Expert', minLetters: 7, maxLetters: 8, attempts: 6, description: 'You must use the clues you find', hard: true },
  { id: 'master', name: 'Master', minLetters: 5, maxLetters: 8, attempts: 5, description: 'Tricky words, fewer attempts, must use clues', hard: true },
];

export type SolvedCounts = Record<LevelId, number>;

export const levelById = (id: string | null): Level | undefined => LEVELS.find((l) => l.id === id);

/** The first puzzles of a level are shorter and the last ones longer. */
export function lettersForPuzzle(level: Level, index: number): number {
  const lengths = level.maxLetters - level.minLetters + 1;
  return level.minLetters + Math.floor((index * lengths) / PUZZLES_PER_LEVEL);
}

export interface LevelStatus {
  level: Level;
  solved: number;
  locked: boolean;
  completed: boolean;
  current: boolean;
  /** Explains why a locked level is locked. */
  lockReason: string | null;
}

export function getLevelStatuses(solved: SolvedCounts, unlockAll = false): LevelStatus[] {
  const statuses = LEVELS.map((level, index): LevelStatus => {
    const previous = LEVELS[index - 1];
    // Every earlier level must have reached the unlock target.
    const locked = !unlockAll && LEVELS.slice(0, index).some((l) => solved[l.id] < SOLVES_TO_UNLOCK_NEXT);
    let lockReason: string | null = null;
    if (locked && previous) {
      const missing = SOLVES_TO_UNLOCK_NEXT - solved[previous.id];
      lockReason =
        missing > 0
          ? `Solve ${missing} more ${previous.name} ${missing === 1 ? 'puzzle' : 'puzzles'} to unlock ${level.name}.`
          : `Unlock ${previous.name} first.`;
    }
    return {
      level,
      solved: solved[level.id],
      locked,
      completed: solved[level.id] >= PUZZLES_PER_LEVEL,
      current: false,
      lockReason,
    };
  });
  // The current level is the hardest one you have unlocked.
  const current = [...statuses].reverse().find((s) => !s.locked);
  if (current) current.current = true;
  return statuses;
}

export function lettersLabel(level: Level): string {
  return `${level.minLetters}–${level.maxLetters} letters`;
}
