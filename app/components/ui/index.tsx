'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { Xmark } from 'iconoir-react';
import type { Tally } from '@/lib/chess/games';

export function PageHead({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3.5">
      <div className="min-w-0">
        <h1 className="title break-words">{title}</h1>
        {children && <p className="mt-1.5 max-w-[62ch] text-muted-foreground">{children}</p>}
      </div>
      {action}
    </div>
  );
}

export function Panel({ title, action, children }: { title?: ReactNode; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="panel">
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <h2 className="heading">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map((option) => (
        <button key={option.value} type="button" aria-pressed={option.value === value} onClick={() => onChange(option.value)}>
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Figure({ label, value, children }: { label: string; value: ReactNode; children?: ReactNode }) {
  return (
    <div>
      <span className="hint">{label}</span>
      <span className="figure">{value}</span>
      {children && <span className="hint">{children}</span>}
    </div>
  );
}

export function OutcomeBar({ tally }: { tally: Tally }) {
  const width = (part: number) => `${tally.total ? (part / tally.total) * 100 : 0}%`;
  return (
    <div className="bar" role="img" aria-label={`${tally.wins} victoires, ${tally.draws} nulles, ${tally.losses} défaites`}>
      <i style={{ width: width(tally.wins), background: 'var(--win)' }} />
      <i style={{ width: width(tally.draws), background: 'var(--draw)' }} />
      <i style={{ width: width(tally.losses), background: 'var(--loss)' }} />
    </div>
  );
}

export function OutcomeLegend() {
  return (
    <div className="legend">
      <span><i style={{ background: 'var(--win)' }} />Victoires</span>
      <span><i style={{ background: 'var(--draw)' }} />Nulles</span>
      <span><i style={{ background: 'var(--loss)' }} />Défaites</span>
    </div>
  );
}

export function BarRow({ label, width, value, color = 'var(--win)' }: { label: ReactNode; width: number; value: ReactNode; color?: string }) {
  return (
    <div className="bar-row">
      <span className="flex items-center gap-1.5">{label}</span>
      <div className="bar">
        <i style={{ width: `${Math.min(100, Math.max(0, width))}%`, background: color }} />
      </div>
      <b className="text-sm">{value}</b>
    </div>
  );
}

export function Loading({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-[50vh] place-content-center justify-items-center gap-4" role="status">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-muted border-t-primary" />
      <p className="text-muted-foreground">{children}</p>
    </div>
  );
}

export function Notice({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <section className="panel justify-items-start !px-6 !py-9">
      <h2 className="heading">{title}</h2>
      {children && <p className="text-muted-foreground">{children}</p>}
      {action}
    </section>
  );
}

export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-label={title}
      onClose={onClose}
      onClick={(event) => event.target === ref.current && ref.current?.close()}
    >
      <div className="grid gap-[18px] p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="heading">{title}</h2>
          <button type="button" className="btn btn-ghost !px-3" aria-label="Fermer" onClick={() => ref.current?.close()}>
            <Xmark className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
