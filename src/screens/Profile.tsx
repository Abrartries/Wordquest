import { Award, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, Stat } from '../components/ui';
import { newPlayerProgress, winRateLabel } from '../data/storage';
import { getLevelStatuses } from '../game/levels';

export function Profile() {
  const progress = newPlayerProgress();
  const statuses = getLevelStatuses(progress.solved);
  return (
    <div className="narrow">
      <Card className="center">
        <div className="avatar" aria-hidden>
          <User size={40} />
        </div>
        <h1>Guest</h1>
        <p className="muted">Playing on this device</p>
        <Link to="/auth" className="button button-secondary">
          Log in or sign up
        </Link>
      </Card>
      <Card>
        <h2>Statistics</h2>
        <div className="stats stats-wrap">
          <Stat label="Total points" value={progress.totalPoints} />
          <Stat label="Games played" value={progress.gamesPlayed} />
          <Stat label="Win rate" value={winRateLabel(progress)} />
          <Stat label="Win streak" value={progress.winStreak} />
          <Stat label="Day streak" value={progress.dailyStreak} />
          <Stat label="Levels completed" value={statuses.filter((s) => s.completed).length} />
        </div>
      </Card>
      <Card>
        <h2>
          <Award size={22} aria-hidden /> Achievements
        </h2>
        <p className="muted">No badges earned yet.</p>
        <Link to="/achievements" className="button button-secondary">
          See all badges
        </Link>
      </Card>
    </div>
  );
}
