import { ArrowLeft } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useGame } from '../components/GameContext';
import { Lifelines } from '../components/Lifelines';
import { useSettings } from '../components/SettingsContext';
import { Board, FLIP_STEP, FLIP_TIME, Keyboard, type BoardRow } from '../components/tiles';
import { gameStatus, keyboardStates, scoreGuess } from '../game/engine';

export function Game() {
  const { game, status, startIfFinished, guess } = useGame();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const { answer, attempts, guesses } = game;
  const length = answer.length;

  const [typed, setTyped] = useState('');
  const [message, setMessage] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [revealRow, setRevealRow] = useState<number | null>(null);
  const timer = useRef<number | undefined>(undefined);

  // Arriving here after a finished game starts a new one.
  useEffect(() => {
    startIfFinished();
    return () => window.clearTimeout(timer.current);
  }, [startIfFinished]);

  const revealing = revealRow !== null;
  const reduceMotion = settings.reduceMotion || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  function press(key: string) {
    if (status !== 'playing' || revealing) return;
    if (key === 'enter') {
      const error = guess(typed);
      if (error) {
        setMessage(error);
        setShakeKey((n) => n + 1);
        return;
      }
      const finished = gameStatus({ ...game, guesses: [...guesses, typed] }) !== 'playing';
      setTyped('');
      setMessage('');
      setShakeKey(0);
      setRevealRow(guesses.length);
      const flipping = reduceMotion ? 0 : (length - 1) * FLIP_STEP + FLIP_TIME;
      timer.current = window.setTimeout(() => {
        setRevealRow(null);
        // Leave the last row on screen for a moment before showing the results.
        if (finished) timer.current = window.setTimeout(() => navigate('/results'), 900);
      }, flipping);
    } else if (key === 'backspace') {
      setTyped((t) => t.slice(0, -1));
      setMessage('');
    } else {
      setTyped((t) => (t.length < length ? t + key : t));
      setMessage('');
    }
  }

  // The computer keyboard works the same way as the on-screen one.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      // Let Enter and Space work normally on a button or link chosen with the Tab key.
      const onControl = e.target instanceof Element && e.target.closest('a, button');
      if (onControl && (e.key === 'Enter' || e.key === ' ')) return;
      const key = e.key.toLowerCase();
      if (key === 'enter' || key === 'backspace' || /^[a-z]$/.test(key)) {
        e.preventDefault();
        press(key);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const rows: BoardRow[] = guesses.map((word) => ({ word, states: scoreGuess(word, answer) }));
  if (status === 'playing' && !revealing) rows.push({ word: typed });

  // Keys change colour only after the tiles have turned, so nothing is given away early.
  const shown = revealing ? guesses.slice(0, revealRow) : guesses;

  const last = !revealing && guesses.length > 0 ? rows[guesses.length - 1] : null;
  const announcement = last
    ? `Guess ${guesses.length} of ${attempts}: ${scoreGuess(last.word, answer)
        .map((s, i) => `${last.word[i].toUpperCase()} ${s}`)
        .join(', ')}`
    : '';

  return (
    <div className="game">
      <div className="game-head">
        <Link to="/home" className="icon-button" aria-label="Back to home">
          <ArrowLeft size={22} aria-hidden />
        </Link>
        <div>
          <h1 className="h2">Practice game</h1>
          <p className="muted small">
            {length} letters · {attempts} attempts
          </p>
        </div>
        <span className="chip">{attempts - guesses.length} left</span>
      </div>
      <div className="board-wrap">
        <p className={message ? 'toast is-visible' : 'toast'} role="alert">
          {message}
        </p>
        <Board
          length={length}
          attempts={attempts}
          rows={rows}
          revealRow={revealRow}
          shakeRow={guesses.length}
          shakeKey={shakeKey}
        />
      </div>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      <Lifelines compact />
      <Keyboard onKey={press} states={keyboardStates(shown, answer)} />
    </div>
  );
}
