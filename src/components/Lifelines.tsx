import { BookOpen, Eraser, Lightbulb } from 'lucide-react';
import { newPlayerProgress } from '../data/storage';

const ITEMS = [
  { id: 'reveal', name: 'Reveal letter', cost: 20, Icon: Lightbulb },
  { id: 'eliminate', name: 'Eliminate', cost: 10, Icon: Eraser },
  { id: 'clue', name: 'Word clue', cost: 15, Icon: BookOpen },
] as const;

/** Shows the lifeline stock. Using them arrives in Phase 5. */
export function Lifelines() {
  const stock = newPlayerProgress().lifelines;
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
