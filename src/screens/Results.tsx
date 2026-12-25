import { PartyPopper } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Board, type BoardRow } from '../components/tiles';
import { Card, ComingSoonButton } from '../components/ui';

// A fixed example so the layout can be judged. Real results arrive in Phase 3.
const EXAMPLE: BoardRow[] = [
  { word: 'CRANE', states: ['absent', 'absent', 'correct', 'correct', 'absent'] },
  { word: 'SLANT', states: ['absent', 'correct', 'correct', 'correct', 'correct'] },
  { word: 'PLANT', states: ['correct', 'correct', 'correct', 'correct', 'correct'] },
];

export function Results() {
  return (
    <div className="narrow">
      <p className="notice">Example only. You have not played this game.</p>
      <Card className="center">
        <div className="celebrate" aria-hidden>
          <PartyPopper size={48} />
        </div>
        <h1>You got it!</h1>
        <p className="muted">
          The word was <strong>PLANT</strong>
        </p>
        <Board length={5} attempts={3} rows={EXAMPLE} />
        <table className="score">
          <caption>How the score adds up</caption>
          <tbody>
            <tr>
              <th scope="row">Solved on attempt 3</th>
              <td>60</td>
            </tr>
            <tr>
              <th scope="row">Word clue used</th>
              <td>−15</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Points earned</th>
              <td>45</td>
            </tr>
          </tfoot>
        </table>
        <div className="stack">
          <ComingSoonButton>Next puzzle</ComingSoonButton>
          <ComingSoonButton>Share result</ComingSoonButton>
          <Link to="/home" className="button button-primary">
            Back to home
          </Link>
        </div>
      </Card>
    </div>
  );
}
