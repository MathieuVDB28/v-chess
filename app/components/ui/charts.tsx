import type { ReactNode } from 'react';

// Réglages Recharts communs à tous les graphiques
export const grid = { stroke: 'hsl(var(--border))', vertical: false } as const;

export const axis = {
  stroke: 'hsl(var(--border))',
  tick: { fill: 'hsl(var(--muted-foreground))', fontSize: 13 },
  tickLine: false,
  axisLine: false,
} as const;

export const margin = { top: 12, right: 12, bottom: 0, left: -8 };

export const shortDate = (time: number) =>
  new Date(time).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });

/** Infobulle : `render` reçoit la donnée du point survolé. */
export function tooltip<T>(render: (point: T) => ReactNode) {
  return function ChartTooltip({ active, payload }: any) {
    if (!active || !payload?.length) return null;
    return <div className="chart-tip">{render(payload[0].payload as T)}</div>;
  };
}

/** Axe du temps avec des dates régulièrement espacées. */
export function timeAxis(dates: number[], count = 5) {
  const min = Math.min(...dates);
  const max = Math.max(...dates);
  const ticks = Array.from({ length: count }, (_, index) => min + ((max - min) * index) / (count - 1));
  return { type: 'number', scale: 'time', domain: [min, max], ticks, tickFormatter: shortDate, minTickGap: 24, ...axis } as const;
}

/** Axe Elo avec des graduations rondes. */
export function ratingAxis(ratings: number[]) {
  const min = Math.min(...ratings) - 8;
  const max = Math.max(...ratings) + 8;
  const step = [10, 20, 50, 100, 200, 500].find((size) => (max - min) / size <= 5) ?? 1000;
  const start = Math.floor(min / step) * step;
  const ticks = Array.from({ length: Math.ceil((max - start) / step) + 1 }, (_, index) => start + index * step);
  return { domain: [start, ticks[ticks.length - 1]], ticks, ...axis } as const;
}
