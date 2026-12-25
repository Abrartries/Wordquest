// The "data manager": the only part of the app that saves or loads anything.
// Today it uses the browser. In Phase 6 an online version replaces it.
import type { GameState } from '../game/engine';
import type { SolvedCounts } from '../game/levels';

export interface Settings {
  theme: 'dark' | 'light';
  colourBlind: boolean;
  reduceMotion: boolean;
}

export interface Progress {
  totalPoints: number;
  gamesPlayed: number;
  gamesWon: number;
  winStreak: number;
  dailyStreak: number;
  solved: SolvedCounts;
  lifelines: { reveal: number; eliminate: number; clue: number };
}

export const DEFAULT_SETTINGS: Settings = { theme: 'dark', colourBlind: false, reduceMotion: false };

export function newPlayerProgress(): Progress {
  return {
    totalPoints: 0,
    gamesPlayed: 0,
    gamesWon: 0,
    winStreak: 0,
    dailyStreak: 0,
    solved: { beginner: 0, easy: 0, intermediate: 0, advanced: 0, expert: 0, master: 0 },
    lifelines: { reveal: 2, eliminate: 2, clue: 2 },
  };
}

const SETTINGS_KEY = 'wordquest.settings.v1';

export function loadSettings(): Settings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const saved = JSON.parse(raw) as Partial<Settings>;
    return {
      theme: saved.theme === 'light' ? 'light' : 'dark',
      colourBlind: saved.colourBlind === true,
      reduceMotion: saved.reduceMotion === true,
    };
  } catch {
    // Storage can be blocked or damaged. The game still works with the defaults.
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: Settings): void {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore: the setting lasts until the page is closed.
  }
}

export function winRateLabel(progress: Progress): string {
  if (progress.gamesPlayed === 0) return '–';
  return `${Math.round((progress.gamesWon / progress.gamesPlayed) * 100)}%`;
}

export interface SavedGame {
  game: GameState;
  /** Answers played lately, so they do not come up again soon. */
  recent: string[];
}

const GAME_KEY = 'wordquest.game.v1';
const isWordShaped = (value: unknown): value is string => typeof value === 'string' && /^[a-z]{5}$/.test(value);

/** Returns the unfinished (or last finished) game, or null if there is none or it is damaged. */
export function loadGame(): SavedGame | null {
  try {
    const saved = JSON.parse(window.localStorage.getItem(GAME_KEY) ?? 'null') as SavedGame | null;
    const game = saved?.game;
    if (!game || !isWordShaped(game.answer) || game.attempts !== 6) return null;
    if (!Array.isArray(game.guesses) || game.guesses.length > 6 || !game.guesses.every(isWordShaped)) return null;
    const recent = Array.isArray(saved.recent) ? saved.recent.filter(isWordShaped) : [];
    return { game: { answer: game.answer, attempts: 6, guesses: game.guesses }, recent };
  } catch {
    return null;
  }
}

export function saveGame(saved: SavedGame): void {
  try {
    window.localStorage.setItem(GAME_KEY, JSON.stringify(saved));
  } catch {
    // Ignore: the game lasts until the page is closed.
  }
}
