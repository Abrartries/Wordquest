import { Award, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useGame } from '../components/GameContext';
import { Card, Stat } from '../components/ui';
import { levelById } from '../game/levels';
import { winRateLabel } from '../game/progress';
import { LEVEL_BONUS } from '../game/scoring';

function duration(ms: number | null): string {
  if (ms === null) return '–';
  const seconds = Math.round(ms / 1000);
  return seconds < 60 ? `${seconds}s` : `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
}

export function Profile() {
  const { save, statuses } = useGame();
  const { progress } = save;
  const badges = statuses.filter((s) => progress.levels[s.level.id].bonusPaid);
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
        <h2>Personal bests</h2>
        <div className="stats stats-wrap">
          <Stat label="Best puzzle" value={progress.best.gameScore} />
          <Stat label="Longest streak" value={progress.best.winStreak} />
          <Stat label="Fastest solve" value={duration(progress.best.fastestMs)} />
          <Stat label="Best day (points)" value={progress.best.dayPoints} />
        </div>
      </Card>
      <Card>
        <h2>Levels</h2>
        <table className="score">
          <thead>
            <tr>
              <th scope="col">Level</th>
              <th scope="col">Solved</th>
              <th scope="col">Points</th>
            </tr>
          </thead>
          <tbody>
            {statuses.map(({ level, solved }) => (
              <tr key={level.id}>
                <th scope="row">{level.name}</th>
                <td>{solved} / 10</td>
                <td>{progress.levels[level.id].slots.reduce((sum, s) => sum + s.points, 0) + (progress.levels[level.id].bonusPaid ? LEVEL_BONUS : 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <Card>
        <h2>Recent games</h2>
        {progress.history.length === 0 ? (
          <p className="muted">No games yet.</p>
        ) : (
          <table className="score">
            <thead>
              <tr>
                <th scope="col">Word</th>
                <th scope="col">Result</th>
                <th scope="col">Points</th>
              </tr>
            </thead>
            <tbody>
              {progress.history.slice(0, 8).map((game) => (
                <tr key={game.at}>
                  <th scope="row">
                    {game.word.toUpperCase()}
                    <span className="muted small block">
                      {game.mode ? `${levelById(game.mode.level)!.name} ${game.mode.index + 1}` : 'Practice'}
                    </span>
                  </th>
                  <td>{game.won ? `Won in ${game.attempts}` : 'Lost'}</td>
                  <td>{game.mode ? game.points : '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
      <Card>
        <h2>
          <Award size={22} aria-hidden /> Achievements
        </h2>
        <p className="muted">
          {badges.length === 0 ? 'No badges earned yet.' : `${badges.length} level ${badges.length === 1 ? 'badge' : 'badges'} earned.`}
        </p>
        <Link to="/achievements" className="button button-secondary">
          See all badges
        </Link>
      </Card>
    </div>
  );
}
