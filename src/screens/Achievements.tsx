import { Award, Lock } from 'lucide-react';
import { useGame } from '../components/GameContext';
import { Lifelines } from '../components/Lifelines';
import { Card, PageTitle } from '../components/ui';
import { ACHIEVEMENTS } from '../data/achievements';
import type { LevelId } from '../game/levels';

export function Achievements() {
  const { levels } = useGame().save.progress;
  // Level badges work now. The others are switched on in Phase 9.
  const earned = (id: string) => id.startsWith('level-') && levels[id.slice(6) as LevelId].bonusPaid;
  return (
    <>
      <PageTitle title="Achievements and rewards" subtitle={`${ACHIEVEMENTS.filter((a) => earned(a.id)).length} of ${ACHIEVEMENTS.length} badges earned`} />
      <Card>
        <h2 className="h3">Your lifelines</h2>
        <Lifelines />
        <p className="muted small">Complete a level (all 10 puzzles) to get one more of each, plus 50 points.</p>
      </Card>
      <ul className="badges">
        {ACHIEVEMENTS.map((a) => (
          <li key={a.id} className={earned(a.id) ? 'badge is-earned' : 'badge'}>
            <span className="badge-icon" aria-hidden>
              {earned(a.id) ? <Award size={24} /> : <Lock size={22} />}
            </span>
            <strong>{a.name}</strong>
            <span className="muted small">{a.description}</span>
            {earned(a.id) && <span className="chip">Earned</span>}
            {!a.id.startsWith('level-') && <span className="muted small">(coming soon)</span>}
          </li>
        ))}
      </ul>
    </>
  );
}
