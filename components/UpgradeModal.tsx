'use client';

import { useRouter } from 'next/navigation';
import { Crown, Xmark, Check } from 'iconoir-react';
import { PLANS } from '@/lib/plans';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  limitType: 'goals' | 'aiAnalyses' | 'pdfReports';
  currentUsage: number;
  limit: number;
}

export default function UpgradeModal({
  isOpen,
  onClose,
  limitType,
  currentUsage,
  limit,
}: UpgradeModalProps) {
  const router = useRouter();

  if (!isOpen) return null;

  const limitMessages = {
    goals: {
      title: 'Limite d\'objectifs atteinte',
      description: `Vous avez atteint la limite de ${limit} objectifs actifs sur le plan gratuit.`,
    },
    aiAnalyses: {
      title: 'Limite d\'analyses IA atteinte',
      description: `Vous avez utilisé vos ${limit} analyses IA du mois sur le plan gratuit.`,
    },
    pdfReports: {
      title: 'Limite de rapports PDF atteinte',
      description: `Vous avez utilisé votre rapport PDF du trimestre sur le plan gratuit.`,
    },
  };

  const message = limitMessages[limitType];
  const proFeatures = PLANS.pro.features.slice(0, 4);

  const handleUpgrade = () => {
    router.push('/pricing');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-primary/20 rounded-2xl p-8 max-w-md w-full relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 hover:bg-foreground/10 rounded-lg transition-colors"
        >
          <Xmark className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
            <Crown className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-bold">{message.title}</h2>
            <p className="text-foreground/60 text-sm">{message.description}</p>
          </div>
        </div>

        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-foreground/60">Utilisation actuelle</span>
            <span className="font-medium">{currentUsage} / {limit}</span>
          </div>
          <div className="h-2 bg-foreground/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-red-500 rounded-full"
              style={{ width: '100%' }}
            />
          </div>
        </div>

        <div className="bg-primary/5 border border-primary/10 rounded-xl p-4 mb-6">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <Crown className="w-5 h-5 text-primary" />
            Passez à PRO pour débloquer
          </h3>
          <ul className="space-y-2">
            {proFeatures.map((feature, index) => (
              <li key={index} className="flex items-center gap-2 text-sm">
                <Check className="w-4 h-4 text-primary flex-shrink-0" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 px-4 bg-foreground/10 hover:bg-foreground/20 rounded-xl transition-colors"
          >
            Plus tard
          </button>
          <button
            onClick={handleUpgrade}
            className="flex-1 py-3 px-4 bg-primary text-background rounded-xl hover:opacity-90 transition-opacity font-medium"
          >
            Passer à PRO
          </button>
        </div>
      </div>
    </div>
  );
}
