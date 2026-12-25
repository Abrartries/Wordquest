import { Frown, PartyPopper, Play, Unlock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Confetti } from '../components/Confetti';
import { useGame } from '../components/GameContext';
import { Board } from '../components/tiles';
import { Card, ComingSoonButton } from '../components/ui';
import { scoreGuess } from '../game/engine';
import { levelById } from '../game/levels';
import { nextUnsolved, playPath } from '../game/progress';

export function Results() {
  const { save } = useGame();
  const result = save.lastResult;

  if (!result) {
    return (
      <div className="narrow">
        <Card className="center">
          <div className="empty-icon" aria-hidden>
            <Play size={40} />
          </div>
          <h1 className="h2">No finished game yet</h1>
          <p className="muted">Finish a game to see your result here.</p>
          <Link to="/play" className="button button-primary">
            Play now
          </Link>
        </Card>
      </div>
    );
  }

  const { game, won, kind, lines, total, completedLevel, unlockedLevel } = result;
  const { answer, guesses, attempts, mode } = game;
  const level = mode ? levelById(mode.level)! : null;

  // What the main button does next.
  let next = { to: '/play', label: 'Play again' };
  if (mode) {
    const unsolved = nextUnsolved(save.progress, mode.level);
    if (!won && kind === 'level') next = { to: playPath(mode), label: 'Try again with a new word' };
    else if (unsolved !== null) next = { to: playPath({ level: mode.level, index: unsolved }), label: 'Next puzzle' };
    else next = { to: '/levels', label: 'Back to quest map' };
  }

  return (
    <div className="narrow">
      {won && <Confetti />}
      <Card className="center">
        <div className={won ? 'celebrate' : 'celebrate muted'} aria-hidden>
          {won ? <PartyPopper size={48} /> : <Frown size={48} />}
        </div>
        <h1>{won ? 'You got it!' : 'Out of tries'}</h1>
        <p className="muted">
          {level && `${level.name} puzzle ${mode!.index + 1}. `}The word was <strong className="answer">{answer.toUpperCase()}</strong>
        </p>
        <p>{won ? `Solved on attempt ${guesses.length} of ${attempts}` : 'No points this time. Have another go.'}</p>

        {unlockedLevel && (
          <p className="reward">
            <Unlock size={18} aria-hidden /> {levelById(unlockedLevel)!.name} level unlocked!
          </p>
        )}
        {completedLevel && <p className="reward">New badge, and one more of each lifeline!</p>}

        <Board length={answer.length} attempts={guesses.length} rows={guesses.map((word) => ({ word, states: scoreGuess(word, answer) }))} />

        {kind === 'replay' ? (
          <p className="notice">This was a replay, so it earns no points.</p>
        ) : (
          won && (
            <table className="score">
              <caption>How the score adds up</caption>
              <tbody>
                {lines.map((line) => (
                  <tr key={line.label}>
                    <th scope="row">{line.label}</th>
                    <td>{line.points}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row">{kind === 'practice' ? 'Practice score' : 'Points earned'}</th>
                  <td>{total}</td>
                </tr>
              </tfoot>
            </table>
          )
        )}
        {kind === 'practice' && won && <p className="muted small">Practice scores are not added to your total.</p>}
        {kind === 'level' && <p className="muted small">Your total: {save.progress.totalPoints} points</p>}

        <div className="stack">
          <Link to={next.to} className="button button-primary">
            {next.label}
          </Link>
          {mode && next.to !== '/levels' && (
            <Link to="/levels" className="button button-secondary">
              Quest map
            </Link>
          )}
          <ComingSoonButton>Share result</ComingSoonButton>
          <Link to="/home" className="button button-secondary">
            Back to home
          </Link>
        </div>
      </Card>
    </div>
  );
}
