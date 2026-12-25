// The "data manager": the only part of the app that saves or loads anything.
// Today it uses the browser. In Phase 6 an online version replaces it.
import { LEVELS, PUZZLES_PER_LEVEL } from '../game/levels';
import { newSave, type Game, type Save } from '../game/progress';

export interface Settings {
  theme: 'dark' | 'light';
  colourBlind: boolean;
  reduceMotion: boolean;
  /** Preview only: opens every level so they can be checked. */
  testUnlockAll: boolean;
}

export const DEFAULT_SETTINGS: Settings = { theme: 'dark', colourBlind: false, reduceMotion: false, testUnlockAll: false };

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
      testUnlockAll: saved.testUnlockAll === true,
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

const SAVE_KEY = 'wordquest.save.v2';
/** The Phase 3 format, which held only a practice game. */
const OLD_GAME_KEY = 'wordquest.game.v1';

function isGame(value: unknown): value is Game {
  const game = value as Game | null;
  const isWordShaped = (w: unknown) => typeof w === 'string' && /^[a-z]{3,8}$/.test(w);
  return (
    !!game &&
    isWordShaped(game.answer) &&
    typeof game.attempts === 'number' &&
    Array.isArray(game.guesses) &&
    game.guesses.length <= game.attempts &&
    game.guesses.every(isWordShaped)
  );
}

function isSave(value: unknown): value is Save {
  const save = value as Save | null;
  return (
    !!save &&
    save.version === 2 &&
    typeof save.progress?.totalPoints === 'number' &&
    LEVELS.every((l) => save.progress.levels?.[l.id]?.slots?.length === PUZZLES_PER_LEVEL) &&
    Object.values(save.games ?? {}).every(isGame) &&
    Array.isArray(save.recent)
  );
}

/** Loads the player's progress. Damaged or blocked storage gives a fresh start instead of a crash. */
export function loadSave(): Save {
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(SAVE_KEY) ?? 'null');
    if (isSave(stored)) return stored;
    const save = newSave();
    const old = JSON.parse(window.localStorage.getItem(OLD_GAME_KEY) ?? 'null') as { game?: unknown } | null;
    if (isGame(old?.game)) save.games.practice = { ...old.game, mode: null, replay: false, startedAt: Date.now() };
    return save;
  } catch {
    return newSave();
  }
}

export function storeSave(save: Save): void {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // Ignore: progress lasts until the page is closed.
  }
}
