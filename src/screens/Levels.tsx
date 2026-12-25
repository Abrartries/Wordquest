import { Check, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useGame } from '../components/GameContext';
import { Lifelines } from '../components/Lifelines';
import { Card, PageTitle, ProgressBar } from '../components/ui';
import { lettersForPuzzle, lettersLabel, PUZZLES_PER_LEVEL, SOLVES_TO_UNLOCK_NEXT } from '../game/levels';
import { nextUnsolved, playPath } from '../game/progress';

export function Levels() {
  const { statuses, save } = useGame();
  const { progress } = save;
  return (
    <>
      <PageTitle title="Your quest map" subtitle={`Solve ${SOLVES_TO_UNLOCK_NEXT} puzzles to unlock the next level. Solve all ${PUZZLES_PER_LEVEL} for a bonus.`} />
      <Card>
        <h2 className="h3">Your lifelines</h2>
        <Lifelines />
      </Card>
      <ol className="level-list">
        {statuses.map(({ level, solved, locked, completed, current, lockReason }, i) => {
          const next = nextUnsolved(progress, level.id);
          return (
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
                <div className="puzzles">
                  {progress.levels[level.id].slots.map((slot, index) => (
                    <Link
                      key={index}
                      to={playPath({ level: level.id, index })}
                      className={slot.solved ? 'puzzle is-solved' : index === next ? 'puzzle is-next' : 'puzzle'}
                      aria-label={
                        slot.solved
                          ? `${level.name} puzzle ${index + 1}, solved for ${slot.points} points. Replay`
                          : `${level.name} puzzle ${index + 1}, ${lettersForPuzzle(level, index)} letters`
                      }
                    >
                      {slot.solved ? <Check size={18} aria-hidden /> : index + 1}
                      <small>{slot.solved ? `${slot.points}` : `${lettersForPuzzle(level, index)} ltrs`}</small>
                    </Link>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}
