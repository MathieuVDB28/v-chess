'use client';

import { AIQuotaStatus } from '@/types/ai';
import { Sparks, Crown } from 'iconoir-react';
import Link from 'next/link';

interface AnalysisQuotaBadgeProps {
  quota: AIQuotaStatus | null;
  showUpgrade?: boolean;
}

export default function AnalysisQuotaBadge({ quota, showUpgrade = true }: AnalysisQuotaBadgeProps) {
  if (!quota) return null;

  if (quota.isUnlimited) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/30">
        <Crown className="w-4 h-4 text-primary" />
        <span className="text-sm text-primary font-medium">Analyses illimitées</span>
      </div>
    );
  }

  const remaining = quota.remaining ?? 0;
  const isLow = remaining <= 2;
  const isEmpty = remaining === 0;

  return (
    <div className="flex items-center gap-3">
      <div
        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border
                   ${isEmpty
                     ? 'bg-red-500/10 border-red-500/30'
                     : isLow
                       ? 'bg-yellow-500/10 border-yellow-500/30'
                       : 'bg-foreground/5 border-foreground/10'
                   }`}
      >
        <Sparks className={`w-4 h-4 ${isEmpty ? 'text-red-400' : isLow ? 'text-yellow-400' : 'text-foreground/60'}`} />
        <span className={`text-sm font-medium ${isEmpty ? 'text-red-400' : isLow ? 'text-yellow-400' : 'text-foreground/70'}`}>
          {remaining}/{quota.limit} analyses restantes
        </span>
      </div>

      {showUpgrade && (isEmpty || isLow) && (
        <Link
          href="/pricing"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg
                   bg-primary text-background text-sm font-medium
                   hover:bg-primary/90 transition-colors"
        >
          <Crown className="w-4 h-4" />
          <span>Passer à PRO</span>
        </Link>
      )}
    </div>
  );
}
