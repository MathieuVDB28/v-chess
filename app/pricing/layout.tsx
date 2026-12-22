import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { FEATURES } from '@/lib/features';

export default function PricingLayout({ children }: { children: ReactNode }) {
  if (!FEATURES.billing) {
    redirect('/');
  }

  return <>{children}</>;
}
