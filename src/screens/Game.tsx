import { ArrowLeft } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Lifelines } from '../components/Lifelines';
import { Board, Keyboard } from '../components/tiles';
import { newPlayerProgress } from '../data/storage';
import { getLevelStatuses } from '../game/levels';

export function Game() {
  const [params] = useSearchParams();
  const statuses = getLevelStatuses(newPlayerProgress().solved);
  // A locked or unknown level falls back to the first one.
  const status = statuses.find((s) => s.level.id === params.get('level') && !s.locked) ?? statuses[0];
  const { level } = status;

  return (
    <div className="game">
      <div className="game-head">
        <Link to="/levels" className="icon-button" aria-label="Back to levels">
          <ArrowLeft size={22} aria-hidden />
        </Link>
        <div>
          <h1 className="h2">{level.name}</h1>
          <p className="muted small">
            {level.minLetters} letters · {level.attempts} attempts
          </p>
        </div>
        <span className="chip">0 pts</span>
      </div>
      <p className="notice">
        Guessing is not switched on yet. This is how the game screen will look.{' '}
        <Link to="/results">See an example results screen</Link>.
      </p>
      <Board length={level.minLetters} attempts={level.attempts} />
      <Lifelines />
      <Keyboard />
    </div>
  );
}
