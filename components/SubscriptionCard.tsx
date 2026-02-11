'use client';

import { useState } from 'react';
import { Crown, Star, Rocket, Settings } from 'iconoir-react';
import { PlanType, PLANS } from '@/lib/plans';

interface SubscriptionCardProps {
  plan: PlanType;
  status: string;
  isTrialing: boolean;
  trialDaysRemaining: number | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  hasStripeSubscription: boolean;
}

export default function SubscriptionCard({
  plan,
  status,
  isTrialing,
  trialDaysRemaining,
  currentPeriodEnd,
  cancelAtPeriodEnd,
  hasStripeSubscription,
}: SubscriptionCardProps) {
  const [loading, setLoading] = useState(false);

  const planInfo = PLANS[plan];

  const planIcons = {
    free: <Star className="w-6 h-6" />,
    pro: <Crown className="w-6 h-6" />,
    ultimate: <Rocket className="w-6 h-6" />,
  };

  const planColors = {
    free: 'bg-foreground/20 text-foreground',
    pro: 'bg-primary/20 text-primary',
    ultimate: 'bg-yellow-500/20 text-yellow-500',
  };

  const handleManageSubscription = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/stripe/create-portal-session', {
        method: 'POST',
      });
      const data = await res.json();

      if (res.ok && data.portalUrl) {
        window.location.href = data.portalUrl;
      } else {
        alert(data.error || 'Erreur lors de l\'ouverture du portail');
      }
    } catch (error) {
      console.error('Error creating portal session:', error);
      alert('Erreur lors de l\'ouverture du portail');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  return (
    <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Abonnement</h3>
        <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${planColors[plan]}`}>
          {planIcons[plan]}
          <span className="font-medium">{planInfo.name}</span>
        </div>
      </div>

      {isTrialing && trialDaysRemaining !== null && (
        <div className="mb-4 p-3 bg-primary/10 border border-primary/20 rounded-lg">
          <p className="text-primary font-medium text-sm">
            Essai PRO gratuit - {trialDaysRemaining} jour{trialDaysRemaining > 1 ? 's' : ''} restant{trialDaysRemaining > 1 ? 's' : ''}
          </p>
        </div>
      )}

      {cancelAtPeriodEnd && currentPeriodEnd && (
        <div className="mb-4 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
          <p className="text-yellow-500 font-medium text-sm">
            Votre abonnement se terminera le {formatDate(currentPeriodEnd)}
          </p>
        </div>
      )}

      {status === 'past_due' && (
        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
          <p className="text-red-500 font-medium text-sm">
            Paiement en attente - Veuillez mettre à jour vos informations de paiement
          </p>
        </div>
      )}

      <div className="space-y-2 text-sm text-foreground/60 mb-6">
        <p>
          <span className="font-medium text-foreground">Prix :</span>{' '}
          {planInfo.price === 0 ? 'Gratuit' : `${planInfo.price}€/mois`}
        </p>
        {currentPeriodEnd && !cancelAtPeriodEnd && status === 'active' && (
          <p>
            <span className="font-medium text-foreground">Prochain paiement :</span>{' '}
            {formatDate(currentPeriodEnd)}
          </p>
        )}
      </div>

      <div className="flex gap-3">
        {hasStripeSubscription ? (
          <button
            onClick={handleManageSubscription}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 py-2 px-4 bg-foreground/10 hover:bg-foreground/20 rounded-lg transition-colors disabled:opacity-50"
          >
            <Settings className="w-4 h-4" />
            {loading ? 'Chargement...' : 'Gérer l\'abonnement'}
          </button>
        ) : (
          <a
            href="/pricing"
            className="flex-1 flex items-center justify-center gap-2 py-2 px-4 bg-primary text-background rounded-lg hover:opacity-90 transition-opacity"
          >
            <Crown className="w-4 h-4" />
            Passer à PRO
          </a>
        )}
      </div>
    </div>
  );
}
