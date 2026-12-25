// Holds the current game, so it survives moving between screens and reloading.
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { ALLOWED_5 } from '../data/words/allowed5';
import { ANSWERS_5 } from '../data/words/answers5';
import { loadGame, saveGame, type SavedGame } from '../data/storage';
import { gameStatus, pickAnswer, submitGuess, type GameState, type GameStatus } from '../game/engine';

const ATTEMPTS = 6;

function freshGame(recent: string[]): SavedGame {
  const answer = pickAnswer(ANSWERS_5, recent);
  return { game: { answer, attempts: ATTEMPTS, guesses: [] }, recent: [...recent, answer].slice(-200) };
}

interface GameValue {
  game: GameState;
  status: GameStatus;
  /** Starts a new game, but only if the current one has ended. */
  startIfFinished: () => void;
  /** Returns an error message, or null if the guess was accepted. */
  guess: (word: string) => string | null;
}

const GameContext = createContext<GameValue | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<SavedGame>(() => loadGame() ?? freshGame([]));

  useEffect(() => saveGame(saved), [saved]);

  const startIfFinished = useCallback(() => {
    setSaved((old) => (gameStatus(old.game) === 'playing' ? old : freshGame(old.recent)));
  }, []);

  const guess = (word: string) => {
    const result = submitGuess(saved.game, word, (w) => ALLOWED_5.has(w));
    if (!result.ok) return result.error;
    setSaved({ ...saved, game: result.game });
    return null;
  };

  return (
    <GameContext.Provider value={{ game: saved.game, status: gameStatus(saved.game), startIfFinished, guess }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame(): GameValue {
  const value = useContext(GameContext);
  if (!value) throw new Error('useGame must be used inside GameProvider');
  return value;
}
