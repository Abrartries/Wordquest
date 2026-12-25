import { Check, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Lifelines } from '../components/Lifelines';
import { Card, ComingSoonButton, PageTitle, ProgressBar } from '../components/ui';
import { newPlayerProgress } from '../data/storage';
import { getLevelStatuses, lettersLabel, PUZZLES_PER_LEVEL, SOLVES_TO_UNLOCK_NEXT } from '../game/levels';

export function Levels() {
  const statuses = getLevelStatuses(newPlayerProgress().solved);
  return (
    <>
      <PageTitle title="Your quest map" subtitle={`Solve ${SOLVES_TO_UNLOCK_NEXT} puzzles to unlock the next level.`} />
      <p className="notice">
        Level puzzles are coming soon. You can <Link to="/play">play a 5-letter practice game</Link> now.
      </p>
      <Card>
        <h2 className="h3">Your lifelines</h2>
        <Lifelines />
      </Card>
      <ol className="level-list">
        {statuses.map(({ level, solved, locked, completed, current, lockReason }, i) => (
          <li key={level.id} className={`level level-${i + 1} ${locked ? 'is-locked' : ''} ${current ? 'is-current' : ''}`}>
            <div className="level-badge" aria-hidden>
              {locked ? <Lock size={22} /> : completed ? <Check size={24} /> : i + 1}
            </div>
            <div className="level-body">
              <h2 className="h3">
                {level.name}
                {current && <span className="chip">You are here</span>}
                {completed && <span className="chip">Completed</span>}
              </h2>
              <p className="muted small">
                {lettersLabel(level)} · {level.attempts} attempts · {level.description}
              </p>
              {locked ? (
                <p className="lock-reason">{lockReason}</p>
              ) : (
                <>
                  <ProgressBar value={solved} max={PUZZLES_PER_LEVEL} label={`${level.name} progress`} />
                  <p className="muted small">
                    {solved} of {PUZZLES_PER_LEVEL} solved
                  </p>
                </>
              )}
            </div>
            {!locked && (
              <div className="level-play">
                <ComingSoonButton>{completed ? 'Replay' : 'Play'}</ComingSoonButton>
              </div>
            )}
          </li>
        ))}
      </ol>
    </>
  );
}
