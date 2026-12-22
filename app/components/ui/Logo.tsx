import Link from 'next/link';

export function Rook({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="currentColor" aria-hidden="true">
      <path d="M8 8h5l3 5 3-5h5v8l-3 3 1 5H10l1-5-3-3zM8 26h16v2.5H8z" />
    </svg>
  );
}

export default function Logo({ onJade = false }: { onJade?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5 text-xl font-bold tracking-tight">
      <Rook className={`h-[34px] w-[34px] rounded-[10px] ${onJade ? 'bg-white text-[#00704a]' : 'bg-[#00915e] text-white'}`} />
      v-chess
    </Link>
  );
}
