'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Check, Crown, Star, Rocket } from 'iconoir-react';
import { PLANS, STRIPE_PRICE_IDS, PlanType } from '@/lib/plans';
import Navbar from '@/app/components/Navbar';

function PricingContent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState<string | null>(null);
  const [currentPlan, setCurrentPlan] = useState<PlanType>('free');
  const [isTrialing, setIsTrialing] = useState(false);
  const [trialDaysRemaining, setTrialDaysRemaining] = useState<number | null>(null);

  const canceled = searchParams?.get('canceled');

  useEffect(() => {
    if (session?.user) {
      fetchSubscription();
    }
  }, [session]);

  const fetchSubscription = async () => {
    try {
      const res = await fetch('/api/subscription');
      if (res.ok) {
        const data = await res.json();
        setCurrentPlan(data.plan);
        setIsTrialing(data.isTrialing);
        setTrialDaysRemaining(data.trialDaysRemaining);
      }
    } catch (error) {
      console.error('Error fetching subscription:', error);
    }
  };

  const handleSubscribe = async (plan: 'pro' | 'ultimate') => {
    if (status !== 'authenticated') {
      router.push('/auth/signin?callbackUrl=/pricing');
      return;
    }

    setLoading(plan);

    try {
      const priceId = plan === 'pro' ? STRIPE_PRICE_IDS.pro : STRIPE_PRICE_IDS.ultimate;

      const res = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priceId }),
      });

      const data = await res.json();

      if (res.ok && data.sessionUrl) {
        window.location.href = data.sessionUrl;
      } else {
        alert(data.error || 'Erreur lors de la création de la session de paiement');
      }
    } catch (error) {
      console.error('Error creating checkout session:', error);
      alert('Erreur lors de la création de la session de paiement');
    } finally {
      setLoading(null);
    }
  };

  const planIcons = {
    free: <Star className="w-8 h-8" />,
    pro: <Crown className="w-8 h-8" />,
    ultimate: <Rocket className="w-8 h-8" />,
  };

  const planColors = {
    free: 'border-foreground/20',
    pro: 'border-primary',
    ultimate: 'border-yellow-500',
  };

  return (
    <main className="container mx-auto px-4 py-12">
      {canceled && (
        <div className="mb-8 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl text-center">
          <p className="text-yellow-500">Paiement annulé. Vous pouvez réessayer quand vous le souhaitez.</p>
        </div>
      )}

      {isTrialing && trialDaysRemaining !== null && (
        <div className="mb-8 p-4 bg-primary/10 border border-primary/20 rounded-xl text-center">
          <p className="text-primary font-medium">
            Essai PRO gratuit - {trialDaysRemaining} jour{trialDaysRemaining > 1 ? 's' : ''} restant{trialDaysRemaining > 1 ? 's' : ''}
          </p>
          <p className="text-sm text-foreground/60 mt-1">
            Profitez de toutes les fonctionnalités PRO pendant votre période d'essai
          </p>
        </div>
      )}

      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Choisissez votre plan</h1>
        <p className="text-foreground/60 text-lg max-w-2xl mx-auto">
          Débloquez tout le potentiel de V-Chess pour accélérer votre progression aux échecs
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
        {(Object.entries(PLANS) as [PlanType, typeof PLANS.free][]).map(([key, plan]) => {
          const isCurrentPlan = currentPlan === key;
          const isPlanDisabled = currentPlan === 'ultimate' || (currentPlan === 'pro' && key === 'free');

          return (
            <div
              key={key}
              className={`relative bg-card/50 backdrop-blur-sm border-2 ${planColors[key]} rounded-2xl p-8 flex flex-col transition-all hover:shadow-lg hover:shadow-primary/5 ${
                key === 'pro' ? 'md:scale-105 md:shadow-xl md:shadow-primary/10' : ''
              }`}
            >
              {key === 'pro' && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-background px-4 py-1 rounded-full text-sm font-medium">
                  Populaire
                </div>
              )}

              {isCurrentPlan && (
                <div className="absolute -top-4 right-4 bg-foreground/20 text-foreground px-3 py-1 rounded-full text-xs font-medium">
                  Plan actuel
                </div>
              )}

              <div className={`w-16 h-16 rounded-xl ${key === 'ultimate' ? 'bg-yellow-500/20 text-yellow-500' : 'bg-primary/20 text-primary'} flex items-center justify-center mb-6`}>
                {planIcons[key]}
              </div>

              <h2 className="text-2xl font-bold mb-2">{plan.name}</h2>
              <p className="text-foreground/60 mb-6">{plan.description}</p>

              <div className="mb-6">
                <span className="text-4xl font-bold">{plan.price}€</span>
                {plan.price > 0 && <span className="text-foreground/60">/mois</span>}
              </div>

              <ul className="space-y-3 mb-8 flex-grow">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <Check className={`w-5 h-5 mt-0.5 flex-shrink-0 ${key === 'ultimate' ? 'text-yellow-500' : 'text-primary'}`} />
                    <span className="text-foreground/80">{feature}</span>
                  </li>
                ))}
              </ul>

              {key === 'free' ? (
                <button
                  disabled
                  className="w-full py-3 px-6 rounded-xl bg-foreground/10 text-foreground/60 cursor-not-allowed"
                >
                  {isCurrentPlan ? 'Plan actuel' : 'Plan de base'}
                </button>
              ) : (
                <button
                  onClick={() => handleSubscribe(key as 'pro' | 'ultimate')}
                  disabled={loading !== null || isCurrentPlan || isPlanDisabled}
                  className={`w-full py-3 px-6 rounded-xl font-medium transition-all ${
                    key === 'ultimate'
                      ? 'bg-yellow-500 text-background hover:bg-yellow-400'
                      : 'bg-primary text-background hover:opacity-90'
                  } ${(loading !== null || isCurrentPlan || isPlanDisabled) ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'}`}
                >
                  {loading === key ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Redirection...
                    </span>
                  ) : isCurrentPlan ? (
                    'Plan actuel'
                  ) : (
                    `Passer à ${plan.name}`
                  )}
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-16 text-center">
        <h2 className="text-2xl font-bold mb-4">Questions fréquentes</h2>
        <div className="max-w-2xl mx-auto space-y-6 text-left">
          <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6">
            <h3 className="font-semibold mb-2">Puis-je annuler à tout moment ?</h3>
            <p className="text-foreground/60">Oui, vous pouvez annuler votre abonnement à tout moment. Vous conserverez l'accès jusqu'à la fin de votre période de facturation.</p>
          </div>
          <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6">
            <h3 className="font-semibold mb-2">Comment fonctionne l'essai gratuit ?</h3>
            <p className="text-foreground/60">Les nouveaux utilisateurs bénéficient de 14 jours d'essai PRO gratuit sans carte bancaire requise. À la fin de l'essai, vous passez automatiquement au plan gratuit.</p>
          </div>
          <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6">
            <h3 className="font-semibold mb-2">Puis-je changer de plan ?</h3>
            <p className="text-foreground/60">Oui, vous pouvez upgrader ou downgrader votre plan à tout moment depuis votre espace compte.</p>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Suspense fallback={
        <div className="container mx-auto px-4 py-12 flex justify-center">
          <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        </div>
      }>
        <PricingContent />
      </Suspense>
    </div>
  );
}
