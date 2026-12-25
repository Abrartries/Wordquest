import type { CSSProperties } from 'react';

const COLOURS = ['#ffc83d', '#ff6b9d', '#38d9c9', '#7ddc6f', '#b794ff'];

/** A short shower of paper pieces for a win. Hidden when motion is reduced. */
export function Confetti() {
  return (
    <div className="confetti" aria-hidden>
      {Array.from({ length: 70 }, (_, i) => (
        <span
          key={i}
          style={
            {
              left: `${(i * 37) % 100}%`,
              background: COLOURS[i % COLOURS.length],
              animationDelay: `${(i % 12) * 0.11}s`,
              '--drift': `${((i * 53) % 120) - 60}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
