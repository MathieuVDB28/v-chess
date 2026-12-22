'use client';

import { useEffect, useState } from 'react';
import { signIn, getSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import AuthLayout from '@/app/components/AuthLayout';

export default function SignIn() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [created, setCreated] = useState(false);

    useEffect(() => {
        setCreated(new URLSearchParams(window.location.search).has('success'));
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            const result = await signIn('credentials', {
                redirect: false,
                email,
                password,
            });

            if (result?.error) {
                setError(result.error);
            } else {
                const session = await getSession();
                if (session?.user?.chesscom_username) {
                    router.push(`/chesscom/user/${session.user.chesscom_username}`);
                    router.refresh();
                } else {
                    setError('Impossible de récupérer le nom d\'utilisateur Chess.com');
                }
            }
        } catch (error) {
            setError('Une erreur s\'est produite lors de la connexion');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AuthLayout title="Connexion" intro="Retrouve tes stats et tes objectifs.">
            {created && !error && <p role="status" className="panel-tint">Compte créé. Tu peux te connecter.</p>}
            {error && <p role="alert" className="text-destructive">{error}</p>}

            <form className="grid gap-4" onSubmit={handleSubmit}>
                <label className="field" htmlFor="email">
                    Email
                    <input id="email" className="input" type="email" autoComplete="email" placeholder="ton@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </label>
                <label className="field" htmlFor="password">
                    Mot de passe
                    <input id="password" className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </label>
                <button className="btn btn-primary" disabled={isLoading}>{isLoading ? 'Connexion…' : 'Se connecter'}</button>
            </form>

            <p>Pas encore de compte ? <Link className="link" href="/auth/signup">Créer un compte</Link></p>
        </AuthLayout>
    );
}
