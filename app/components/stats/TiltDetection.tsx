'use client';

import dayjs from 'dayjs';
import type { TiltData } from '@/types/stats';

interface TiltDetectionProps {
  data: TiltData;
}

function getTiltColor(score: number): string {
  if (score < 30) return '#47C47E';
  if (score < 60) return '#f59e0b';
  return '#ef4444';
}

function getTiltLabel(score: number): string {
  if (score < 30) return 'Calme';
  if (score < 60) return 'Modere';
  return 'Elevé';
}

export default function TiltDetection({ data }: TiltDetectionProps) {
  const color = getTiltColor(data.tiltScore);
  const label = getTiltLabel(data.tiltScore);

  return (
    <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6">
      <h2 className="text-2xl font-bold text-foreground mb-4">Detection du Tilt</h2>
      <p className="text-sm text-foreground/60 mb-6">
        Le tilt est une serie de 3+ defaites rapides (moins de 30 min entre chaque). Un score eleve indique une tendance a enchainer les defaites.
      </p>

      {/* Tilt Score Gauge */}
      <div className="flex flex-col items-center mb-8">
        <div className="relative w-32 h-32">
          <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
            <circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              stroke="#ffffff10"
              strokeWidth="10"
            />
            <circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              stroke={color}
              strokeWidth="10"
              strokeDasharray={`${(data.tiltScore / 100) * 314} 314`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold" style={{ color }}>
              {data.tiltScore}
            </span>
            <span className="text-xs text-foreground/60">/100</span>
          </div>
        </div>
        <span
          className="mt-2 px-3 py-1 rounded-full text-xs font-medium"
          style={{ backgroundColor: `${color}20`, color }}
        >
          Tilt {label}
        </span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-background/30 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-foreground">{data.episodes.length}</div>
          <div className="text-xs text-foreground/60">Episodes de tilt</div>
        </div>
        <div className="bg-background/30 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-foreground">{data.avgLossesPerTilt}</div>
          <div className="text-xs text-foreground/60">Defaites moy. / tilt</div>
        </div>
      </div>

      {/* Tilt Episodes */}
      {data.episodes.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-foreground/80 mb-2">Derniers episodes</h3>
          {data.episodes.slice(-5).reverse().map((ep, i) => (
            <div
              key={i}
              className="flex items-center justify-between bg-background/30 rounded-lg p-3"
            >
              <div>
                <div className="text-sm text-foreground">
                  {dayjs(ep.startDate).format('DD/MM/YY HH:mm')}
                </div>
                <div className="text-xs text-foreground/60">
                  {ep.durationMinutes} min
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold text-red-400">
                  {ep.lossCount} defaites
                </div>
                <div className="text-xs text-red-400/60">-{ep.ratingLost} pts</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tip */}
      {data.tiltScore > 30 && (
        <div className="mt-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
          <p className="text-sm text-yellow-400">
            Conseil : Prenez une pause apres 2 defaites consecutives pour eviter le tilt.
          </p>
        </div>
      )}
    </div>
  );
}
