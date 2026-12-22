'use client';

import { useMemo, useState } from 'react';
import { Panel, Segmented } from '@/app/components/ui';
import type { HeatmapData, HeatmapView } from '@/types/stats';

const VIEW_OPTIONS: { value: HeatmapView; label: string }[] = [
  { value: 'occupation', label: 'Occupation' },
  { value: 'attacks', label: 'Attaques' },
  { value: 'captures', label: 'Captures' },
];

// Du point de vue des blancs : a8 en haut à gauche, h1 en bas à droite
const SQUARES = Array.from({ length: 64 }, (_, index) => `${'abcdefgh'[index % 8]}${8 - Math.floor(index / 8)}`);

export default function ChessboardHeatmap({ heatmapData, loading }: { heatmapData: HeatmapData | null; loading: boolean }) {
  const [view, setView] = useState<HeatmapView>('occupation');
  const values = useMemo(
    () => new Map((heatmapData?.[view] ?? []).map(({ square, value }) => [square, value])),
    [heatmapData, view]
  );

  return (
    <Panel title="Échiquier">
      <Segmented label="Donnée affichée" options={VIEW_OPTIONS} value={view} onChange={setView} />
      {loading ? (
        <p className="py-16 text-center text-muted-foreground" role="status">Analyse des parties…</p>
      ) : !heatmapData ? (
        <p className="text-muted-foreground">Aucune partie à analyser dans cette cadence.</p>
      ) : (
        <>
          <div className="mx-auto grid w-full max-w-[340px] grid-cols-8 gap-[3px]" role="img" aria-label="Fréquence d'utilisation de chaque case">
            {SQUARES.map((square) => {
              const value = values.get(square) ?? 0;
              return (
                <span
                  key={square}
                  title={`${square} : ${Math.round(value * 100)} %`}
                  className="grid aspect-square place-items-center overflow-hidden rounded-[22%] bg-muted"
                >
                  <span className="h-full w-full" style={{ background: 'var(--win)', opacity: value * 0.95 }} />
                </span>
              );
            })}
          </div>
          <div className="hint flex justify-between"><span>Peu</span><span>Souvent</span></div>
        </>
      )}
    </Panel>
  );
}
