'use client';

import Navbar from '@/app/components/Navbar';
import Footer from '@/app/components/Footer';
import { PageHead } from '@/app/components/ui';

const EMAIL = 'contact@v-chess.com';

export default function ContactPage() {
  // Pas de service d'envoi côté serveur : on prépare le mail dans la messagerie de la personne
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const body = `${data.get('message')}\n\n${data.get('name')}`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(String(data.get('subject')))}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="page flex-1 !max-w-[720px]">
        <PageHead title="Contact">Un bug, une idée, une question ? Réponse sous 24 à 48 heures.</PageHead>
        <section className="panel">
          <form className="grid gap-4" onSubmit={submit}>
            <label className="field" htmlFor="name">Nom<input id="name" name="name" className="input" autoComplete="name" required /></label>
            <label className="field" htmlFor="subject">Sujet<input id="subject" name="subject" className="input" required /></label>
            <label className="field" htmlFor="message">Message<textarea id="message" name="message" className="input" required /></label>
            <button className="btn btn-primary">Préparer le mail</button>
            <p className="hint">Ta messagerie s&apos;ouvre avec le message déjà rempli, il ne reste qu&apos;à l&apos;envoyer.</p>
          </form>
        </section>
        <p className="text-muted-foreground">Ou directement par email : <a className="link" href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
      </main>
      <Footer />
    </div>
  );
}
