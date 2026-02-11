'use client';

interface WinrateBarProps {
  wins: number;
  draws: number;
  losses: number;
  showLabels?: boolean;
  height?: string;
}

export default function WinrateBar({ wins, draws, losses, showLabels = true, height = 'h-3' }: WinrateBarProps) {
  const total = wins + draws + losses;
  if (total === 0) return null;

  const winPct = (wins / total) * 100;
  const drawPct = (draws / total) * 100;
  const lossPct = (losses / total) * 100;

  return (
    <div>
      <div className={`w-full ${height} rounded-full overflow-hidden flex bg-foreground/10`}>
        {winPct > 0 && (
          <div
            className="bg-green-500 transition-all"
            style={{ width: `${winPct}%` }}
            title={`${wins} victoires (${winPct.toFixed(1)}%)`}
          />
        )}
        {drawPct > 0 && (
          <div
            className="bg-foreground/30 transition-all"
            style={{ width: `${drawPct}%` }}
            title={`${draws} nulles (${drawPct.toFixed(1)}%)`}
          />
        )}
        {lossPct > 0 && (
          <div
            className="bg-red-500 transition-all"
            style={{ width: `${lossPct}%` }}
            title={`${losses} défaites (${lossPct.toFixed(1)}%)`}
          />
        )}
      </div>
      {showLabels && (
        <div className="flex justify-between text-xs text-foreground/50 mt-1">
          <span className="text-green-400">{winPct.toFixed(0)}%</span>
          {drawPct > 0 && <span>{drawPct.toFixed(0)}%</span>}
          <span className="text-red-400">{lossPct.toFixed(0)}%</span>
        </div>
      )}
    </div>
  );
}
