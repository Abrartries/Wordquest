import { BookOpen, Eraser, Lightbulb } from 'lucide-react';
import { newPlayerProgress } from '../data/storage';

const ITEMS = [
  { id: 'reveal', name: 'Reveal letter', short: 'Reveal', cost: 20, Icon: Lightbulb },
  { id: 'eliminate', name: 'Eliminate', short: 'Eliminate', cost: 10, Icon: Eraser },
  { id: 'clue', name: 'Word clue', short: 'Clue', cost: 15, Icon: BookOpen },
] as const;

/** Shows the lifeline stock. Using them arrives in Phase 5. */
export function Lifelines({ compact = false }: { compact?: boolean }) {
  const stock = newPlayerProgress().lifelines;
  if (compact) {
    return (
      <div className="lifeline-bar">
        {ITEMS.map(({ id, name, short, Icon }) => (
          <button type="button" key={id} disabled title={`${name}: coming soon`} aria-label={`${name}, ${stock[id]} left, coming soon`}>
            <Icon size={16} aria-hidden />
            {short} · {stock[id]}
          </button>
        ))}
        <span className="muted">Lifelines are coming soon</span>
      </div>
    );
  }
  return (
    <ul className="lifelines">
      {ITEMS.map(({ id, name, cost, Icon }) => (
        <li key={id} className="lifeline">
          <Icon size={20} aria-hidden />
          <span className="lifeline-name">{name}</span>
          <span className="muted small">
            {stock[id]} left · −{cost} pts
          </span>
        </li>
      ))}
    </ul>
  );
}
