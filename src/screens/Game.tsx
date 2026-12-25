import { ArrowLeft } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useGame } from '../components/GameContext';
import { Lifelines } from '../components/Lifelines';
import { useSettings } from '../components/SettingsContext';
import { Board, FLIP_STEP, FLIP_TIME, Keyboard, type BoardRow } from '../components/tiles';
import { gameStatus, keyboardStates, scoreGuess } from '../game/engine';
import { levelById, PUZZLES_PER_LEVEL } from '../game/levels';
import { gameKey, type Game as GameData, type Mode } from '../game/progress';
import { solveScore, totalOf } from '../game/scoring';

/** Reads which puzzle to play from the address, and turns away locked ones. */
export function Game() {
  const [params] = useSearchParams();
  const { statuses, save, open } = useGame();
  const levelId = params.get('level');
  let mode: Mode = null;
  let allowed = true;

  if (levelId !== null) {
    const status = statuses.find((s) => s.level.id === levelId);
    const index = Number(params.get('puzzle') ?? '1') - 1;
    allowed = !!status && !status.locked && Number.isInteger(index) && index >= 0 && index < PUZZLES_PER_LEVEL;
    if (allowed) mode = { level: status!.level.id, index };
  }

  const key = gameKey(mode);
  const level = mode?.level;
  const index = mode?.index;
  // Arriving here makes a new game if there is none, or the last one has ended.
  useLayoutEffect(() => {
    if (allowed) open(level === undefined ? null : { level, index: index! });
  }, [allowed, level, index, open]);

  if (!allowed) return <Navigate to="/levels" replace />;
  const game = save.games[key];
  return game ? <Play gameId={key} game={game} /> : null;
}

function Play({ gameId, game }: { gameId: string; game: GameData }) {
  const { guess } = useGame();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const { answer, attempts, guesses, mode, replay, hard } = game;
  const length = answer.length;
  const status = gameStatus(game);
  const level = mode ? levelById(mode.level)! : null;

  const [typed, setTyped] = useState('');
  const [message, setMessage] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [revealRow, setRevealRow] = useState<number | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const revealing = revealRow !== null;
  const reduceMotion = settings.reduceMotion || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  function press(key: string) {
    if (status !== 'playing' || revealing) return;
    if (key === 'enter') {
      const outcome = guess(gameId, typed);
      if ('error' in outcome) {
        setMessage(outcome.error);
        setShakeKey((n) => n + 1);
        return;
      }
      setTyped('');
      setMessage('');
      setShakeKey(0);
      setRevealRow(guesses.length);
      const flipping = reduceMotion ? 0 : (length - 1) * FLIP_STEP + FLIP_TIME;
      timer.current = window.setTimeout(() => {
        setRevealRow(null);
        // Leave the last row on screen for a moment before showing the results.
        if (outcome.finished) timer.current = window.setTimeout(() => navigate('/results'), 900);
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
  // A layout effect updates the listener at once, so no key press sees out-of-date state.
  useLayoutEffect(() => {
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

  let stake = 'Practice, points not saved';
  if (replay) stake = 'Replay, no points';
  else if (mode && guesses.length < attempts) stake = `worth ${totalOf(solveScore(guesses.length + 1))} points`;

  return (
    <div className="game" style={{ '--len': length, '--attempts': attempts } as CSSProperties}>
      <div className="game-head">
        <Link to={mode ? '/levels' : '/home'} className="icon-button" aria-label={mode ? 'Back to levels' : 'Back to home'}>
          <ArrowLeft size={22} aria-hidden />
        </Link>
        <div>
          <h1 className="h2">{level ? `${level.name} ${mode!.index + 1}` : 'Practice game'}</h1>
          <p className="muted small">
            {length} letters{hard ? ' · use your clues' : ''} · {stake}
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
