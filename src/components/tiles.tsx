// Letter tiles, the guessing board and the on-screen keyboard.
import { Delete } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { LetterState } from '../game/engine';

export type TileState = 'empty' | LetterState;

const STATE_NAMES: Record<LetterState, string> = {
  correct: 'right letter, right place',
  present: 'right letter, wrong place',
  absent: 'not in the word',
};

/** How long each tile waits before turning, and how long the turn takes (milliseconds). */
export const FLIP_STEP = 250;
export const FLIP_TIME = 500;

interface TileProps {
  letter?: string;
  state?: TileState;
  /** Turn the tile over to show its colour. */
  reveal?: boolean;
  delay?: number;
}

export function Tile({ letter = '', state = 'empty', reveal = false, delay = 0 }: TileProps) {
  const classes = ['tile', `tile-${state}`, reveal && 'tile-reveal', state === 'empty' && letter && 'tile-filled'];
  let label = 'empty tile';
  if (letter) label = state === 'empty' ? letter.toUpperCase() : `${letter.toUpperCase()}, ${STATE_NAMES[state]}`;
  return (
    <span className={classes.filter(Boolean).join(' ')} style={{ animationDelay: `${delay}ms` }} role="img" aria-label={label}>
      {letter.toUpperCase()}
    </span>
  );
}

export interface BoardRow {
  word: string;
  states?: LetterState[];
}

interface BoardProps {
  length: number;
  attempts: number;
  rows?: BoardRow[];
  /** The row whose tiles are turning over right now. */
  revealRow?: number | null;
  /** A row to shake after a rejected word; change shakeKey to shake again. */
  shakeRow?: number | null;
  shakeKey?: number;
}

export function Board({ length, attempts, rows = [], revealRow = null, shakeRow = null, shakeKey = 0 }: BoardProps) {
  return (
    <div
      className="board"
      style={{ '--len': length, '--attempts': attempts } as CSSProperties}
      aria-label={`${attempts} attempts, ${length} letters`}
    >
      {Array.from({ length: attempts }, (_, r) => {
        const shaking = r === shakeRow && shakeKey > 0;
        return (
          <div className={shaking ? 'board-row shake' : 'board-row'} key={shaking ? `${r}-${shakeKey}` : r}>
            {Array.from({ length }, (_, c) => (
              <Tile
                key={c}
                letter={rows[r]?.word[c]}
                state={rows[r]?.states?.[c]}
                reveal={r === revealRow}
                delay={r === revealRow ? c * FLIP_STEP : 0}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}

const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

interface KeyboardProps {
  /** Receives a letter, "enter" or "backspace". */
  onKey: (key: string) => void;
  states: Partial<Record<string, LetterState>>;
}

export function Keyboard({ onKey, states }: KeyboardProps) {
  // Stops a mouse click from leaving the key "selected", which would confuse the Enter key.
  const keepFocus = (e: { preventDefault: () => void }) => e.preventDefault();
  return (
    <div className="keyboard" aria-label="Keyboard" role="group">
      {KEY_ROWS.map((row, i) => (
        <div className="key-row" key={row}>
          {i === 2 && (
            <button type="button" className="key key-wide" onMouseDown={keepFocus} onClick={() => onKey('enter')}>
              Enter
            </button>
          )}
          {[...row].map((k) => {
            const state = states[k];
            return (
              <button
                type="button"
                className={state ? `key key-${state}` : 'key'}
                key={k}
                aria-label={state ? `${k.toUpperCase()}, ${STATE_NAMES[state]}` : k.toUpperCase()}
                onMouseDown={keepFocus}
                onClick={() => onKey(k)}
              >
                {k.toUpperCase()}
              </button>
            );
          })}
          {i === 2 && (
            <button
              type="button"
              className="key key-wide"
              aria-label="Delete"
              onMouseDown={keepFocus}
              onClick={() => onKey('backspace')}
            >
              <Delete size={20} aria-hidden />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
