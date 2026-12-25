import { CalendarDays, Flame, Swords, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DailyCountdown } from '../components/DailyCountdown';
import { useGame } from '../components/GameContext';
import { Card, ComingSoonButton, ProgressBar, Stat } from '../components/ui';
import { newPlayerProgress } from '../data/storage';
import { getLevelStatuses, PUZZLES_PER_LEVEL } from '../game/levels';

export function Dashboard() {
  const progress = newPlayerProgress();
  const { game, status } = useGame();
  const inProgress = status === 'playing' && game.guesses.length > 0;
  const current = getLevelStatuses(progress.solved).find((s) => s.current)!;

  return (
    <div className="grid">
      <Card className="span-all hero-card">
        <p className="eyebrow">Welcome, Guest!</p>
        <h1>Your quest awaits</h1>
        <div className="stats">
          <Stat label="Level" value={current.level.name} />
          <Stat label="Points" value={progress.totalPoints} />
          <Stat
            label="Day streak"
            value={
              <>
                <Flame size={20} aria-hidden /> {progress.dailyStreak}
              </>
            }
          />
        </div>
        <ProgressBar value={current.solved} max={PUZZLES_PER_LEVEL} label={`${current.level.name} progress`} />
        <p className="muted small">
          {current.solved} of {PUZZLES_PER_LEVEL} {current.level.name} puzzles solved
        </p>
        <Link to="/play" className="button button-primary">
          {inProgress ? 'Continue your game' : 'Play a 5-letter game'}
        </Link>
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
