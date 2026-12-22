'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Bell } from 'iconoir-react';
import { Panel } from '@/app/components/ui';

const SETTINGS = [
  {
    title: 'Objectifs',
    items: [
      ['goalReminders', 'Rappels de date cible', '7 jours, 3 jours et jour J'],
      ['goalBehindSchedule', 'Retard sur objectif', 'Progression insuffisante à mi-parcours'],
      ['goalAheadSchedule', 'Avance sur objectif', 'Progression excellente'],
      ['goalAchieved', 'Objectif atteint', "Quand tu touches l'Elo visé"],
      ['goalMissed', 'Objectif manqué', "Date dépassée sans atteindre l'Elo"],
      ['weeklyProgress', 'Bilan hebdomadaire', 'Chaque lundi'],
    ],
  },
  {
    title: 'Statistiques',
    items: [
      ['winStreak', 'Série de victoires', '5 victoires de suite'],
      ['loseStreak', 'Série de défaites', '5 défaites de suite'],
      ['bigRatingGain', "Gros gain d'Elo", '+50 points ou plus'],
      ['bigRatingLoss', "Grosse perte d'Elo", '−50 points ou plus'],
      ['newPersonalRecord', 'Nouveau record', 'Ton meilleur Elo'],
      ['ratingMilestone', 'Palier franchi', '1500, 1600, 1700…'],
      ['backToTop', 'Retour au sommet', 'Record retrouvé après une baisse'],
      ['winrateImprovement', 'Taux de victoire en hausse', '+5 % sur 20 parties'],
      ['inactivityReminder', "Rappel d'inactivité", '7 jours sans jouer'],
    ],
  },
] as const;

/**
 * Sans `showControls` : garde l'abonnement push actif en arrière-plan, sur toutes les pages.
 * Avec `showControls` : affiche le panneau de réglages (page Mon compte).
 */
export function PushNotificationManager({ showControls = false }: { showControls?: boolean }) {
  const session = useSession();
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPermission(Notification.permission);
      checkSubscription();

      // Debug: Check service worker status
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistrations().then(registrations => {
          console.log('🔧 Service worker registrations:', registrations.length);
          registrations.forEach((reg, i) => {
            console.log(`🔧 SW ${i}:`, reg.active?.scriptURL, 'State:', reg.active?.state);
          });
        });
      }
    }
  }, [session]);

  // Auto-resubscribe if subscription is lost
  useEffect(() => {
    if (showControls || !session?.data || permission !== 'granted' || !('serviceWorker' in navigator)) return;

    const checkAndResubscribe = async () => {
      try {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();
        const wasSubscribed = localStorage.getItem('push_subscription_enabled') === 'true';

        if (!subscription && wasSubscribed) {
          // User was subscribed before but subscription was lost - resubscribe automatically
          console.log('Subscription lost, resubscribing automatically...');

          const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!;
          const newSubscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
          });

          // Send subscription to server
          const response = await fetch('/api/push/subscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              subscription: {
                endpoint: newSubscription.endpoint,
                keys: {
                  p256dh: arrayBufferToBase64(newSubscription.getKey('p256dh')!),
                  auth: arrayBufferToBase64(newSubscription.getKey('auth')!),
                },
              },
            }),
          });

          if (response.ok) {
            setIsSubscribed(true);
            console.log('Auto-resubscribed successfully');
          }
        } else if (subscription) {
          // Sync state with actual subscription
          setIsSubscribed(true);
          if (!wasSubscribed) {
            localStorage.setItem('push_subscription_enabled', 'true');
          }
        } else if (!subscription && !wasSubscribed) {
          // No subscription and user never subscribed - ensure state is correct
          setIsSubscribed(false);
        }
      } catch (error) {
        console.error('Error checking subscription:', error);
      }
    };

    // Initial check
    checkAndResubscribe();

    // Check on page visibility change (when user returns to tab)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkAndResubscribe();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [session, permission, showControls]);

  async function checkSubscription() {
    if (!session?.data || !('serviceWorker' in navigator)) return;

    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      setIsSubscribed(!!subscription);
    } catch (error) {
      console.error('Error checking subscription:', error);
    }
  }

  async function requestPermission() {
    if (!('Notification' in window)) {
      alert('Ce navigateur ne supporte pas les notifications push');
      return;
    }

    setLoading(true);

    try {
      const perm = await Notification.requestPermission();
      setPermission(perm);

      if (perm === 'granted') {
        await subscribe();
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      alert('Erreur lors de la demande de permission');
    } finally {
      setLoading(false);
    }
  }

  async function subscribe() {
    if (!session?.data || !('serviceWorker' in navigator)) {
      console.error('Cannot subscribe: no session or service worker not supported');

      // Check if iOS
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
      const isStandalone = (window.navigator as any).standalone || window.matchMedia('(display-mode: standalone)').matches;

      if (isIOS && !isStandalone) {
        alert('Sur iOS, les notifications ne fonctionnent que si vous installez l\'application sur votre écran d\'accueil.\n\n1. Appuyez sur le bouton Partager (icône carrée avec flèche)\n2. Sélectionnez "Sur l\'écran d\'accueil"\n3. Relancez l\'app depuis l\'icône sur votre écran d\'accueil');
      } else if (isIOS) {
        alert('Les notifications push ne sont pas encore entièrement supportées sur votre version d\'iOS. Veuillez vérifier que vous avez iOS 16.4 ou supérieur.');
      }
      return;
    }

    setLoading(true);

    try {
      console.log('Starting subscription process...');

      // iOS detection
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
      const isStandalone = (window.navigator as any).standalone || window.matchMedia('(display-mode: standalone)').matches;
      console.log('Device info:', { isIOS, isStandalone });

      // Check for VAPID public key
      const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!vapidPublicKey) {
        console.error('VAPID public key not configured!');
        alert('Erreur de configuration: VAPID public key manquante. Contactez le support.');
        return;
      }
      console.log('VAPID public key found');

      // iOS needs more time to initialize service worker
      const timeout = isIOS ? 30000 : 10000;
      console.log(`Waiting for service worker (timeout: ${timeout}ms)...`);

      const registration = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Service worker timeout')), timeout)
        )
      ]) as ServiceWorkerRegistration;
      console.log('Service worker ready:', registration);
      console.log('Service worker state:', registration.active?.state);

      // Check if already subscribed
      let subscription = await registration.pushManager.getSubscription();
      console.log('Existing subscription:', subscription);

      if (!subscription) {
        console.log('Creating new push subscription...');
        // Subscribe to push notifications
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
        });
        console.log('Push subscription created:', subscription.endpoint);
      }

      // Send subscription to server
      console.log('Sending subscription to server...');
      const response = await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscription: {
            endpoint: subscription.endpoint,
            keys: {
              p256dh: arrayBufferToBase64(subscription.getKey('p256dh')!),
              auth: arrayBufferToBase64(subscription.getKey('auth')!),
            },
          },
        }),
      });

      console.log('Server response:', response.status, response.statusText);

      if (response.ok) {
        const data = await response.json();
        console.log('Subscription saved:', data);
        setIsSubscribed(true);
        localStorage.setItem('push_subscription_enabled', 'true');
        console.log('✅ Subscribed to push notifications');
      } else {
        const errorData = await response.json();
        console.error('Failed to save subscription:', errorData);
        throw new Error(`Server error: ${errorData.error || response.statusText}`);
      }
    } catch (error) {
      console.error('❌ Error subscribing to push notifications:', error);

      // iOS-specific error handling
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
      const isStandalone = (window.navigator as any).standalone || window.matchMedia('(display-mode: standalone)').matches;

      if (error instanceof Error) {
        if (error.message === 'Service worker timeout') {
          if (isIOS && !isStandalone) {
            alert('Sur iOS, les notifications ne fonctionnent que si vous installez l\'application sur votre écran d\'accueil.\n\n1. Appuyez sur le bouton Partager dans Safari\n2. Sélectionnez "Sur l\'écran d\'accueil"\n3. Relancez l\'app depuis l\'icône');
          } else if (isIOS && isStandalone) {
            alert('Les notifications push ne sont pas disponibles.\n\nAssurez-vous d\'avoir:\n- iOS 16.4 ou supérieur\n- Autorisé les notifications dans Réglages → Safari → Notifications');
          } else {
            alert('Le service worker n\'est pas disponible. Veuillez recharger la page et réessayer.');
          }
        } else {
          alert(`Erreur lors de l'inscription aux notifications: ${error.message}`);
        }
      } else {
        alert('Erreur lors de l\'inscription aux notifications');
      }
    } finally {
      setLoading(false);
    }
  }

  async function unsubscribe() {
    if (!('serviceWorker' in navigator)) return;

    setLoading(true);

    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();

      if (subscription) {
        await subscription.unsubscribe();

        // Remove subscription from server
        await fetch('/api/push/subscribe', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint: subscription.endpoint }),
        });

        setIsSubscribed(false);
        localStorage.removeItem('push_subscription_enabled');
        console.log('Unsubscribed from push notifications');
      }
    } catch (error) {
      console.error('Error unsubscribing from push notifications:', error);
      alert('Erreur lors de la désinscription');
    } finally {
      setLoading(false);
    }
  }

  async function loadSettings() {
    try {
      const response = await fetch('/api/push/settings');
      if (response.ok) {
        const data = await response.json();
        setSettings(data);
      }
    } catch (error) {
      console.error('Error loading notification settings:', error);
    }
  }

  async function updateSetting(key: string, value: boolean) {
    try {
      const response = await fetch('/api/push/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [key]: value }),
      });

      if (response.ok) {
        const data = await response.json();
        setSettings(data);
      }
    } catch (error) {
      console.error('Error updating notification setting:', error);
    }
  }

  useEffect(() => {
    if (showControls && isSubscribed && session?.data) {
      loadSettings();
    }
  }, [showControls, isSubscribed, session]);

  if (!showControls || !session?.data) return null;

  const active = permission === 'granted' && isSubscribed;

  return (
    <Panel
      title="Notifications"
      action={
        permission === 'denied' ? undefined : (
          <button
            type="button"
            className="btn"
            disabled={loading}
            onClick={active ? unsubscribe : permission === 'granted' ? subscribe : requestPermission}
          >
            <Bell className="h-5 w-5" />
            {active ? 'Tout couper' : 'Activer'}
          </button>
        )
      }
    >
      {permission === 'denied' ? (
        <p className="text-muted-foreground">
          Les notifications sont bloquées. Autorise-les dans les réglages de ton navigateur, puis reviens ici.
        </p>
      ) : !active ? (
        <p className="text-muted-foreground">Active-les pour être prévenu de tes records et de tes échéances.</p>
      ) : !settings ? (
        <p className="text-muted-foreground">Chargement des préférences…</p>
      ) : (
        SETTINGS.map(({ title, items }) => (
          <details key={title} open={title === 'Objectifs'}>
            <summary className="cursor-pointer py-2.5 font-semibold">{title}</summary>
            <div className="divided">
              {items.map(([key, label, description]) => (
                <div key={key} className="flex items-center justify-between gap-4 py-3">
                  <span>
                    <b>{label}</b>
                    <br />
                    <span className="hint">{description}</span>
                  </span>
                  <button
                    type="button"
                    role="switch"
                    className="switch"
                    aria-label={label}
                    aria-checked={!!settings[key]}
                    onClick={() => updateSetting(key, !settings[key])}
                  />
                </div>
              ))}
            </div>
          </details>
        ))
      )}
    </Panel>
  );
}

// Utility functions
function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}
