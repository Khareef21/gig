import React from 'react';

interface SwapHeadlineProps {
  lines: string[];
  swapKey: string | number;
  className?: string;
  accentLastLine?: boolean;
  accentColor?: string;
}

/**
 * Word-safe staggered letter-by-letter reveal headline inspired by editorial kinetic typography.
 */
export const SwapHeadline: React.FC<SwapHeadlineProps> = ({
  lines,
  swapKey,
  className = '',
  accentLastLine = false,
  accentColor,
}) => {
  let charCounter = 0;

  return (
    <span key={swapKey} className={`inline-block ${className}`}>
      {lines.map((line, lineIdx) => {
        const words = line.split(' ');
        const isAccent = accentLastLine && lineIdx === lines.length - 1;
        return (
          <span
            key={lineIdx}
            className="block"
            style={isAccent && accentColor ? { color: accentColor } : undefined}
          >
            {words.map((word, wIdx) => (
              <span key={wIdx} className="inline-block whitespace-nowrap">
                {word.split('').map((ch, cIdx) => {
                  const delay = Math.min(480, charCounter * 22);
                  charCounter += 1;
                  return (
                    <span
                      key={cIdx}
                      className="cine-char-in"
                      style={{ animationDelay: `${delay}ms` }}
                    >
                      {ch}
                    </span>
                  );
                })}
                {wIdx < words.length - 1 && <span className="inline-block">&nbsp;</span>}
              </span>
            ))}
          </span>
        );
      })}
    </span>
  );
};
