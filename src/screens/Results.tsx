import { Frown, PartyPopper, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Confetti } from '../components/Confetti';
import { useGame } from '../components/GameContext';
import { Board } from '../components/tiles';
import { Card, ComingSoonButton } from '../components/ui';
import { scoreGuess } from '../game/engine';

export function Results() {
  const { game, status } = useGame();

  if (status === 'playing') {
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

  const won = status === 'won';
  const { answer, guesses, attempts } = game;
  return (
    <div className="narrow">
      {won && <Confetti />}
      <Card className="center">
        <div className={won ? 'celebrate' : 'celebrate muted'} aria-hidden>
          {won ? <PartyPopper size={48} /> : <Frown size={48} />}
        </div>
        <h1>{won ? 'You got it!' : 'Out of tries'}</h1>
        <p className="muted">
          The word was <strong className="answer">{answer.toUpperCase()}</strong>
        </p>
        <p>{won ? `Solved on attempt ${guesses.length} of ${attempts}` : 'Have another go. A new word is waiting.'}</p>
        <Board length={answer.length} attempts={guesses.length} rows={guesses.map((word) => ({ word, states: scoreGuess(word, answer) }))} />
        <p className="muted small">Points are coming soon.</p>
        <div className="stack">
          <Link to="/play" className="button button-primary">
            Play again
          </Link>
          <ComingSoonButton>Share result</ComingSoonButton>
          <Link to="/home" className="button button-secondary">
            Back to home
          </Link>
        </div>
      </Card>
    </div>
  );
}
