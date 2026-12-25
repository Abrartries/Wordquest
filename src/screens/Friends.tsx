import { History, Users } from 'lucide-react';
import { Card, ComingSoonButton, EmptyState, PageTitle } from '../components/ui';

export function Friends() {
  return (
    <>
      <PageTitle title="Friends and challenges" subtitle="You and a friend get the same word. You can play at different times." />
      <div className="grid">
        <Card>
          <h2>Create a challenge</h2>
          <p className="muted">Pick a level, then share the code or link.</p>
          <ComingSoonButton>Create challenge</ComingSoonButton>
        </Card>
        <Card>
          <h2>Join a challenge</h2>
          <fieldset className="form" disabled>
            <label>
              Challenge code
              <input type="text" placeholder="For example: K7PQ2M" maxLength={6} />
            </label>
          </fieldset>
          <ComingSoonButton>Join</ComingSoonButton>
        </Card>
        <Card>
          <EmptyState icon={<Users size={36} />} title="No friends yet" text="Friends you add will appear here." />
        </Card>
        <Card>
          <EmptyState icon={<History size={36} />} title="No challenges yet" text="Your challenge results and their status will appear here." />
        </Card>
      </div>
    </>
  );
}
