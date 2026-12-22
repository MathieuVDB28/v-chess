'use client';

import { useEffect, useState } from 'react';
import { Download } from 'iconoir-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    // Check if user has already dismissed the prompt recently
    const dismissed = localStorage.getItem('pwa-install-dismissed');
    if (dismissed) {
      const dismissedTime = parseInt(dismissed);
      const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      if (dismissedTime > sevenDaysAgo) {
        return; // Don't show prompt if dismissed within last 7 days
      }
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);

      // Show prompt after 30 seconds
      setTimeout(() => setShowPrompt(true), 30000);
    };

    window.addEventListener('beforeinstallprompt', handler);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === 'accepted') {
      setDeferredPrompt(null);
      setShowPrompt(false);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('pwa-install-dismissed', Date.now().toString());
  };

  if (!showPrompt || !deferredPrompt) return null;

  return (
    <div className="panel-tint fixed inset-x-4 bottom-[92px] z-40 shadow-2xl min-[921px]:bottom-6 min-[921px]:left-auto min-[921px]:right-6 min-[921px]:max-w-md">
      <Download className="h-5 w-5 flex-none" aria-hidden="true" />
      <span className="flex-[1_1_200px]">
        <b>Installe v-chess</b> pour l&apos;avoir hors ligne et recevoir les notifications.
      </span>
      <button type="button" className="btn btn-primary" onClick={handleInstall}>Installer</button>
      <button type="button" className="btn btn-ghost" onClick={handleDismiss}>Plus tard</button>
    </div>
  );
}
