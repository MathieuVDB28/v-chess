'use client';

interface MoveSequenceProps {
  moves: string;
  highlightLast?: boolean;
  maxMoves?: number;
}

export default function MoveSequence({ moves, highlightLast = false, maxMoves }: MoveSequenceProps) {
  // Parse "1.e4 e5 2.Nf3 Nc6" into structured parts
  const parts = moves.split(/\s+/).filter(Boolean);

  let displayParts = parts;
  let truncated = false;
  if (maxMoves && parts.length > maxMoves) {
    displayParts = parts.slice(0, maxMoves);
    truncated = true;
  }

  return (
    <span className="font-mono text-sm inline-flex flex-wrap gap-x-1 gap-y-0.5">
      {displayParts.map((part, i) => {
        const isMoveNumber = /^\d+\./.test(part);
        const isLast = highlightLast && i === displayParts.length - 1;

        return (
          <span
            key={i}
            className={
              isMoveNumber
                ? 'text-foreground/40'
                : isLast
                  ? 'text-emerald-400 font-semibold'
                  : 'text-foreground/80'
            }
          >
            {part}
          </span>
        );
      })}
      {truncated && <span className="text-foreground/40">...</span>}
    </span>
  );
}
