import { Lock } from 'lucide-react';
import { Lifelines } from '../components/Lifelines';
import { Card, PageTitle } from '../components/ui';
import { ACHIEVEMENTS } from '../data/achievements';

export function Achievements() {
  return (
    <>
      <PageTitle title="Achievements and rewards" subtitle={`0 of ${ACHIEVEMENTS.length} badges earned`} />
      <Card>
        <h2 className="h3">Your lifelines</h2>
        <Lifelines />
        <p className="muted small">Earn more by completing levels and keeping a 7-day streak.</p>
      </Card>
      <ul className="badges">
        {ACHIEVEMENTS.map((a) => (
          <li key={a.id} className="badge">
            <span className="badge-icon" aria-hidden>
              <Lock size={22} />
            </span>
            <strong>{a.name}</strong>
            <span className="muted small">{a.description}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
