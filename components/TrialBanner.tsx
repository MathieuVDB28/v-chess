'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Crown, Xmark } from 'iconoir-react';

export default function TrialBanner() {
  const { data: session } = useSession();
  const router = useRouter();
  const [isVisible, setIsVisible] = useState(false);
  const [trialDaysRemaining, setTrialDaysRemaining] = useState<number | null>(null);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    if (session?.user) {
      fetchSubscription();
    }
  }, [session]);

  useEffect(() => {
    // Check if banner was dismissed in this session
    const dismissed = sessionStorage.getItem('trialBannerDismissed');
    if (dismissed) {
      setIsDismissed(true);
    }
  }, []);

  const fetchSubscription = async () => {
    try {
      const res = await fetch('/api/subscription');
      if (res.ok) {
        const data = await res.json();
        if (data.isTrialing && data.trialDaysRemaining !== null) {
          setTrialDaysRemaining(data.trialDaysRemaining);
          setIsVisible(true);
        }
      }
    } catch (error) {
      console.error('Error fetching subscription:', error);
    }
  };

  const handleDismiss = () => {
    setIsDismissed(true);
    sessionStorage.setItem('trialBannerDismissed', 'true');
  };

  if (!isVisible || isDismissed || trialDaysRemaining === null) {
    return null;
  }

  const isUrgent = trialDaysRemaining <= 3;

  return (
    <div className={`${isUrgent ? 'bg-yellow-500/10 border-yellow-500/20' : 'bg-primary/10 border-primary/20'} border-b`}>
      <div className="container mx-auto px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Crown className={`w-5 h-5 ${isUrgent ? 'text-yellow-500' : 'text-primary'}`} />
          <p className={`text-sm ${isUrgent ? 'text-yellow-500' : 'text-primary'} font-medium`}>
            {isUrgent ? (
              <>Plus que {trialDaysRemaining} jour{trialDaysRemaining > 1 ? 's' : ''} d'essai PRO !</>
            ) : (
              <>Essai PRO gratuit - {trialDaysRemaining} jour{trialDaysRemaining > 1 ? 's' : ''} restant{trialDaysRemaining > 1 ? 's' : ''}</>
            )}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push('/pricing')}
            className={`text-sm px-3 py-1 rounded-lg ${
              isUrgent
                ? 'bg-yellow-500 text-background hover:bg-yellow-400'
                : 'bg-primary text-background hover:opacity-90'
            } transition-all`}
          >
            S'abonner
          </button>
          <button
            onClick={handleDismiss}
            className="p-1 hover:bg-foreground/10 rounded-lg transition-colors"
          >
            <Xmark className="w-4 h-4 text-foreground/60" />
          </button>
        </div>
      </div>
    </div>
  );
}
