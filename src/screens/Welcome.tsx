import { Link } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { Tile, type TileState } from '../components/tiles';

const HERO: { letter: string; state: TileState }[][] = [
  [
    { letter: 'W', state: 'correct' },
    { letter: 'O', state: 'absent' },
    { letter: 'R', state: 'present' },
    { letter: 'D', state: 'correct' },
  ],
  [
    { letter: 'Q', state: 'present' },
    { letter: 'U', state: 'correct' },
    { letter: 'E', state: 'absent' },
    { letter: 'S', state: 'correct' },
    { letter: 'T', state: 'present' },
  ],
];

const RULES: { letter: string; state: TileState; text: string }[] = [
  { letter: 'A', state: 'correct', text: 'Right letter, right place' },
  { letter: 'B', state: 'present', text: 'Right letter, wrong place' },
  { letter: 'C', state: 'absent', text: 'Letter is not in the word' },
];

export function Welcome() {
  return (
    <main className="page welcome">
      <Logo />
      <div className="hero-tiles" aria-hidden>
        {HERO.map((row, r) => (
          <div className="hero-row" key={r}>
            {row.map((t, i) => (
              <Tile key={i} {...t} reveal delay={(r * 4 + i) * 110} />
            ))}
          </div>
        ))}
      </div>
      <h1>Guess the word. Climb the quest.</h1>
      <p className="muted lead">
        Six levels, a new word every day and challenges with friends. Free to play in your browser.
      </p>
      <div className="stack">
        <Link to="/home" className="button button-primary">
          Play now
        </Link>
        <Link to="/auth" className="button button-secondary">
          Log in or sign up
        </Link>
      </div>
      <section className="card how">
        <h2>How to play</h2>
        <p>Guess the hidden word. After each guess the tiles change colour:</p>
        <ul>
          {RULES.map((rule) => (
            <li key={rule.letter}>
              <Tile letter={rule.letter} state={rule.state} />
              <span>{rule.text}</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
