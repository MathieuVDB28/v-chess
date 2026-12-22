import Link from 'next/link';
import { FEATURES } from '@/lib/features';

export default function Footer() {
  return (
    <footer className="flex flex-wrap justify-between gap-3 border-t border-border px-[max(5vw,16px)] py-6">
      <span className="text-muted-foreground">
        Fait par{' '}
        <a className="link" href="https://github.com/MathieuVDB28" target="_blank" rel="noopener noreferrer">MathieuVDB</a>
      </span>
      <span className="flex gap-4">
        {FEATURES.billing && <Link className="link" href="/pricing">Tarifs</Link>}
        <Link className="link" href="/contact">Contact</Link>
      </span>
    </footer>
  );
}
