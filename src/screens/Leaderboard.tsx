import { Trophy } from 'lucide-react';
import { useState } from 'react';
import { Card, EmptyState, PageTitle } from '../components/ui';

const BOARDS = [
  { id: 'global', label: 'Global', empty: 'All-time points from every player will show here.' },
  { id: 'weekly', label: 'Weekly', empty: 'Points won since Monday will show here.' },
  { id: 'friends', label: 'Friends', empty: 'You and your friends will be ranked here.' },
] as const;

export function Leaderboard() {
  const [active, setActive] = useState<(typeof BOARDS)[number]['id']>('global');
  const board = BOARDS.find((b) => b.id === active)!;
  return (
    <>
      <PageTitle title="Leaderboard" />
      <Card>
        <div className="tabs" role="tablist">
          {BOARDS.map((b) => (
            <button type="button" role="tab" key={b.id} aria-selected={active === b.id} onClick={() => setActive(b.id)}>
              {b.label}
            </button>
          ))}
        </div>
        <div className="rank-head" aria-hidden>
          <span>#</span>
          <span>Player</span>
          <span>Points</span>
          <span>Games</span>
          <span>Win %</span>
          <span>Levels</span>
        </div>
        <EmptyState icon={<Trophy size={40} />} title="No rankings yet" text={`${board.empty} Rankings start when player accounts open.`} />
      </Card>
    </>
  );
}
