import { CalendarDays, Flame, Swords, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DailyCountdown } from '../components/DailyCountdown';
import { useGame } from '../components/GameContext';
import { Card, ComingSoonButton, ProgressBar, Stat } from '../components/ui';
import { levelById, PUZZLES_PER_LEVEL } from '../game/levels';
import { playPath } from '../game/progress';

export function Dashboard() {
  const { save, statuses, target } = useGame();
  const { progress } = save;
  const current = statuses.find((s) => s.current)!;

  return (
    <div className="grid">
      <Card className="span-all hero-card">
        <p className="eyebrow">Welcome, Guest!</p>
        <h1>{progress.gamesPlayed > 0 ? 'Keep climbing' : 'Your quest awaits'}</h1>
        <div className="stats">
          <Stat label="Level" value={current.level.name} />
          <Stat label="Points" value={progress.totalPoints} />
          <Stat
            label="Win streak"
            value={
              <>
                <Flame size={20} aria-hidden /> {progress.winStreak}
              </>
            }
          />
        </div>
        <ProgressBar value={current.solved} max={PUZZLES_PER_LEVEL} label={`${current.level.name} progress`} />
        <p className="muted small">
          {current.solved} of {PUZZLES_PER_LEVEL} {current.level.name} puzzles solved
        </p>
        <Link to={playPath(target)} className="button button-primary">
          Continue playing
        </Link>
        <p className="muted small center next-up">
          Next: {target ? `${levelById(target.level)!.name} puzzle ${target.index + 1}` : 'Practice game'}
        </p>
        {target && (
          <Link to="/play" className="button button-secondary">
            Practice game
          </Link>
        )}
      </Card>

      <Card>
        <h2>
          <CalendarDays size={22} aria-hidden /> Daily challenge
        </h2>
        <p className="muted">One 5-letter word for everyone, every day.</p>
        <p>
          Next word in <DailyCountdown />
        </p>
        <ComingSoonButton>Play today's word</ComingSoonButton>
      </Card>

      <Card>
        <h2>
          <Swords size={22} aria-hidden /> Challenge a friend
        </h2>
        <p className="muted">Same word, two players. Who solves it in fewer tries?</p>
        <Link to="/friends" className="button button-secondary">
          Open challenges
        </Link>
      </Card>

      <Card className="span-all">
        <h2>
          <Trophy size={22} aria-hidden /> Leaderboard
        </h2>
        <p className="muted">No rankings yet. They start when player accounts open.</p>
        <Link to="/leaderboard" className="button button-secondary">
          View leaderboard
        </Link>
      </Card>
    </div>
  );
}
