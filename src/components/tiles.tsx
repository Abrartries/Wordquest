// Letter tiles, the guessing board and the on-screen keyboard.
import { Delete } from 'lucide-react';
import type { CSSProperties } from 'react';

export type TileState = 'empty' | 'correct' | 'present' | 'absent';

const STATE_NAMES: Record<TileState, string> = {
  empty: 'empty',
  correct: 'right letter, right place',
  present: 'right letter, wrong place',
  absent: 'not in the word',
};

export function Tile({ letter = '', state = 'empty', delay = 0 }: { letter?: string; state?: TileState; delay?: number }) {
  return (
    <span
      className={`tile tile-${state}`}
      style={{ animationDelay: `${delay}ms` }}
      role="img"
      aria-label={letter ? `${letter}, ${STATE_NAMES[state]}` : 'empty tile'}
    >
      {letter}
    </span>
  );
}

export interface BoardRow {
  word: string;
  states: TileState[];
}

export function Board({ length, attempts, rows = [] }: { length: number; attempts: number; rows?: BoardRow[] }) {
  return (
    <div className="board" style={{ '--len': length } as CSSProperties} aria-label={`${attempts} attempts, ${length} letters`}>
      {Array.from({ length: attempts }, (_, r) => (
        <div className="board-row" key={r}>
          {Array.from({ length }, (_, c) => (
            <Tile key={c} letter={rows[r]?.word[c]} state={rows[r]?.states[c]} delay={c * 90} />
          ))}
        </div>
      ))}
    </div>
  );
}

const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

/** Phase 2 shows the keyboard only. Typing and guessing arrive in Phase 3. */
export function Keyboard() {
  return (
    <div className="keyboard" aria-label="Keyboard">
      {KEY_ROWS.map((row, i) => (
        <div className="key-row" key={row}>
          {i === 2 && (
            <button type="button" className="key key-wide" disabled>
              Enter
            </button>
          )}
          {[...row].map((k) => (
            <button type="button" className="key" key={k} disabled>
              {k}
            </button>
          ))}
          {i === 2 && (
            <button type="button" className="key key-wide" disabled aria-label="Delete">
              <Delete size={18} aria-hidden />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
