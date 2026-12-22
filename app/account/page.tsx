'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import SubscriptionCard from '@/components/SubscriptionCard';
import { PushNotificationManager } from '@/components/PushNotificationManager';
import { Loading, PageHead, Panel } from '@/app/components/ui';
import { FEATURES } from '@/lib/features';
import type { PlanType } from '@/lib/plans';

type Message = { ok: boolean; text: string } | null;

function Feedback({ message }: { message: Message }) {
  if (!message) return null;
  return <p role="status" className={message.ok ? 'text-primary' : 'text-destructive'}>{message.text}</p>;
}

async function send(url: string, method: string, body: unknown) {
  const response = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? 'Une erreur est survenue');
  return data;
}

const errorText = (error: unknown) => (error instanceof Error ? error.message : 'Une erreur est survenue');

function ProfileForm() {
  const { update } = useSession();
  const [profile, setProfile] = useState({ email: '', chesscom_username: '', lichess_username: '' });
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<Message>(null);

  useEffect(() => {
    fetch('/api/account')
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data) => {
        setProfile(data);
        setReady(true);
      })
      .catch(() => setMessage({ ok: false, text: "Ton profil n'a pas pu être chargé. Recharge la page." }));
  }, []);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      setProfile(await send('/api/account', 'PATCH', profile));
      await update({}); // la session reprend le nouvel email et le nouveau pseudo
      setMessage({ ok: true, text: 'Profil enregistré.' });
    } catch (error) {
      setMessage({ ok: false, text: errorText(error) });
    } finally {
      setSaving(false);
    }
  };

  const bind = (key: keyof typeof profile) => ({
    id: key,
    className: 'input',
    value: profile[key],
    disabled: !ready,
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => setProfile({ ...profile, [key]: event.target.value }),
  });

  return (
    <Panel title="Profil">
      <form className="grid gap-4" onSubmit={submit}>
        <label className="field" htmlFor="email">Email<input {...bind('email')} type="email" autoComplete="email" required /></label>
        <label className="field" htmlFor="chesscom_username">Pseudo Chess.com<input {...bind('chesscom_username')} autoCapitalize="none" required /></label>
        <label className="field" htmlFor="lichess_username">Pseudo Lichess<input {...bind('lichess_username')} autoCapitalize="none" placeholder="Optionnel" /></label>
        <Feedback message={message} />
        <button className="btn btn-primary" disabled={!ready || saving}>{saving ? 'Enregistrement…' : 'Enregistrer'}</button>
      </form>
    </Panel>
  );
}

function PasswordForm() {
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<Message>(null);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.get('next') !== data.get('confirm')) {
      setMessage({ ok: false, text: 'Les deux nouveaux mots de passe sont différents.' });
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      await send('/api/account/password', 'POST', { current: data.get('current'), next: data.get('next') });
      form.reset();
      setMessage({ ok: true, text: 'Mot de passe changé.' });
    } catch (error) {
      setMessage({ ok: false, text: errorText(error) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Panel title="Mot de passe">
      <form className="grid gap-4" onSubmit={submit}>
        <label className="field" htmlFor="current">Mot de passe actuel<input id="current" name="current" className="input" type="password" autoComplete="current-password" required /></label>
        <label className="field" htmlFor="next">
          Nouveau mot de passe
          <input id="next" name="next" className="input" type="password" autoComplete="new-password" minLength={8} required />
          <small>8 caractères minimum</small>
        </label>
        <label className="field" htmlFor="confirm">Confirmer le nouveau<input id="confirm" name="confirm" className="input" type="password" autoComplete="new-password" minLength={8} required /></label>
        <Feedback message={message} />
        <button className="btn btn-primary" disabled={saving}>{saving ? 'Changement…' : 'Changer le mot de passe'}</button>
      </form>
    </Panel>
  );
}

interface SubscriptionInfo {
  plan: PlanType;
  status: string;
  isTrialing: boolean;
  trialDaysRemaining: number | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  hasStripeSubscription: boolean;
}

function Subscription() {
  const paid = useSearchParams()?.get('success') === 'true';
  const [subscription, setSubscription] = useState<SubscriptionInfo | null>(null);

  useEffect(() => {
    fetch('/api/subscription')
      .then((response) => (response.ok ? response.json() : null))
      .then(setSubscription)
      .catch((error) => console.error('Error fetching subscription:', error));
  }, []);

  return (
    <>
      {paid && <p role="status" className="panel-tint">Paiement réussi, ton abonnement est actif.</p>}
      {subscription && <SubscriptionCard {...subscription} />}
    </>
  );
}

export default function AccountPage() {
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/auth/signin');
  }, [status, router]);

  // `update()` repasse brièvement la session en chargement : on ne démonte que si la personne est déconnectée
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (status === 'authenticated') setSeen(true);
  }, [status]);

  if (status === 'unauthenticated' || (!seen && status !== 'authenticated')) return <Loading>Chargement du compte…</Loading>;

  return (
    <div className="page">
      <PageHead title="Mon compte">Tes pseudos, ton mot de passe et tes notifications.</PageHead>
      <div className="grid gap-[18px] md:grid-cols-2">
        <ProfileForm />
        <PasswordForm />
      </div>
      {FEATURES.billing && (
        <Suspense fallback={null}>
          <Subscription />
        </Suspense>
      )}
      <PushNotificationManager showControls />
      <button type="button" className="btn btn-danger justify-self-start" onClick={() => signOut({ callbackUrl: '/' })}>
        Se déconnecter
      </button>
    </div>
  );
}
