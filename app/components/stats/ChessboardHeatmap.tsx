'use client';

import { useState, useMemo } from 'react';
import { Chessboard } from 'react-chessboard';
import type { HeatmapData, HeatmapView } from '@/types/stats';

interface ChessboardHeatmapProps {
  heatmapData: HeatmapData | null;
  loading: boolean;
}

const VIEW_OPTIONS: { value: HeatmapView; label: string }[] = [
  { value: 'occupation', label: 'Occupation' },
  { value: 'attacks', label: 'Attaques' },
  { value: 'captures', label: 'Captures' },
];

function valueToColor(value: number): string {
  if (value === 0) return 'transparent';
  // Green scale: #47C47E with varying opacity
  const opacity = Math.max(0.1, value * 0.8);
  return `rgba(71, 196, 126, ${opacity})`;
}

export default function ChessboardHeatmap({ heatmapData, loading }: ChessboardHeatmapProps) {
  const [view, setView] = useState<HeatmapView>('occupation');

  const customSquareStyles = useMemo(() => {
    if (!heatmapData) return {};

    const data = heatmapData[view];
    const styles: Record<string, React.CSSProperties> = {};

    for (const sq of data) {
      if (sq.value > 0) {
        styles[sq.square] = {
          backgroundColor: valueToColor(sq.value),
        };
      }
    }

    return styles;
  }, [heatmapData, view]);

  return (
    <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6">
      <h2 className="text-2xl font-bold text-foreground mb-4">Heatmap de l&apos;Echiquier</h2>

      {/* View Toggle */}
      <div className="flex gap-2 mb-4">
        {VIEW_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setView(opt.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              view === opt.value
                ? 'bg-primary text-background'
                : 'bg-background/50 text-foreground/60 hover:bg-background hover:text-foreground'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary mx-auto mb-3"></div>
            <p className="text-foreground/60 text-sm">Analyse des PGN en cours...</p>
          </div>
        </div>
      ) : (
        <div className="flex justify-center">
          <div className="w-[300px] md:w-[400px]">
            <Chessboard
              position="start"
              arePiecesDraggable={false}
              customSquareStyles={customSquareStyles}
              customBoardStyle={{
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)',
              }}
              customDarkSquareStyle={{ backgroundColor: '#779952' }}
              customLightSquareStyle={{ backgroundColor: '#edeed1' }}
            />
          </div>
        </div>
      )}

      <div className="mt-4 flex items-center justify-center gap-2">
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 rounded" style={{ backgroundColor: 'rgba(71, 196, 126, 0.1)' }} />
          <span className="text-xs text-foreground/40">Faible</span>
        </div>
        <div className="w-16 h-2 rounded-full bg-gradient-to-r from-[rgba(71,196,126,0.1)] to-[rgba(71,196,126,0.8)]" />
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 rounded" style={{ backgroundColor: 'rgba(71, 196, 126, 0.8)' }} />
          <span className="text-xs text-foreground/40">Fort</span>
        </div>
      </div>
    </div>
  );
}
