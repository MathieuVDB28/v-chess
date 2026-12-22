'use client';

import { CloudSync, WarningCircle } from 'iconoir-react';

interface SyncStatusBadgeProps {
  status: 'synced' | 'pending' | 'failed';
  className?: string;
}

export function SyncStatusBadge({ status, className = '' }: SyncStatusBadgeProps) {
  if (status === 'synced') return null; // Don't show anything for synced items

  const config = {
    pending: {
      icon: CloudSync,
      text: 'Synchronisation...',
      color: '',
      bg: 'badge-warn',
    },
    failed: {
      icon: WarningCircle,
      text: 'Échec de synchro',
      color: '',
      bg: 'badge-warn',
    },
  };

  const { icon: Icon, text, color, bg } = config[status];

  return (
    <div className={`badge ${bg} ${className}`}>
      <Icon className={`w-4 h-4 ${color}`} />
      <span className={`text-xs font-medium ${color}`}>{text}</span>
    </div>
  );
}
