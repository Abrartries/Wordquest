// Connects the game rules to saving, and shares the result with every screen.
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { isWord } from '../data/words/allowed';
import { ANSWERS_5 } from '../data/words/answers5';
import { LEVEL_WORDS } from '../data/words/levelWords';
import { loadSave, storeSave } from '../data/storage';
import { getLevelStatuses, type LevelStatus } from '../game/levels';
import { continueTarget, openGame, playGuess, solvedCounts, type Mode, type Save } from '../game/progress';
import { useSettings } from './SettingsContext';

const wordsFor = (mode: Mode, letters: number) => (mode ? LEVEL_WORDS[mode.level][letters] : ANSWERS_5);

interface GameValue {
  save: Save;
  statuses: LevelStatus[];
  /** Where the "Continue playing" button goes. */
  target: Mode;
  open: (mode: Mode) => void;
  guess: (key: string, word: string) => { error: string } | { finished: boolean };
}

const GameContext = createContext<GameValue | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const { settings } = useSettings();
  const [save, setSave] = useState<Save>(loadSave);
  const unlockAll = import.meta.env.MODE === 'preview' && settings.testUnlockAll;

  useEffect(() => storeSave(save), [save]);

  const open = useCallback((mode: Mode) => setSave((old) => openGame(old, mode, wordsFor)), []);

  const guess: GameValue['guess'] = (key, word) => {
    const outcome = playGuess(save, key, word, isWord);
    if (!outcome.ok) return { error: outcome.error };
    setSave(outcome.save);
    return { finished: outcome.finished };
  };

  const value: GameValue = {
    save,
    statuses: getLevelStatuses(solvedCounts(save.progress), unlockAll),
    target: continueTarget(save, unlockAll),
    open,
    guess,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame(): GameValue {
  const value = useContext(GameContext);
  if (!value) throw new Error('useGame must be used inside GameProvider');
  return value;
}
