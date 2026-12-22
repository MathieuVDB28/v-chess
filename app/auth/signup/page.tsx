"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import AuthLayout from '@/app/components/AuthLayout';

export default function SignUpPage() {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        chesscom_username: '',
        lichess_username: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [termsAccepted, setTermsAccepted] = useState(false);
    const router = useRouter();

    const handleChange = (e:any) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleCheckboxChange = (e:any) => {
        setTermsAccepted(e.target.checked);
    };

    const handleSubmit = async (e:any) => {
        e.preventDefault();

        // Validation côté client
        if (!formData.email || !formData.password) {
            setError('Tous les champs sont obligatoires');
            return;
        }

        if (!termsAccepted) {
            setError('Vous devez accepter les conditions générales');
            return;
        }

        if (formData.password.length < 8) {
            setError('Le mot de passe doit contenir au moins 8 caractères');
            return;
        }

        try {
            setLoading(true);
            setError('');

            // Appel à l'API d'inscription
            const response = await fetch('/api/auth/signup', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: formData.email,
                    password: formData.password,
                    chesscom_username: formData.chesscom_username || "", // Valeur par défaut vide
                    lichess_username: formData.lichess_username || ""    // Valeur par défaut vide
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Une erreur est survenue');
            }

            // Redirection vers la page de connexion après inscription réussie
            router.push('/auth/signin?success=Account has been created');

        } catch (error:any) {
            setError(error?.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout title="Créer un compte" intro="Il suffit de ton pseudo Chess.com pour commencer.">
            {error && <p role="alert" className="text-destructive">{error}</p>}

            <form className="grid gap-4" onSubmit={handleSubmit}>
                <label className="field" htmlFor="email">
                    Email
                    <input id="email" name="email" className="input" type="email" autoComplete="email" placeholder="ton@email.com" value={formData.email} onChange={handleChange} required />
                </label>
                <label className="field" htmlFor="chesscom_username">
                    Pseudo Chess.com
                    <input id="chesscom_username" name="chesscom_username" className="input" autoCapitalize="none" placeholder="ton_pseudo" value={formData.chesscom_username} onChange={handleChange} required />
                </label>
                <label className="field" htmlFor="lichess_username">
                    Pseudo Lichess (optionnel)
                    <input id="lichess_username" name="lichess_username" className="input" autoCapitalize="none" placeholder="ton_pseudo" value={formData.lichess_username} onChange={handleChange} />
                </label>
                <label className="field" htmlFor="password">
                    Mot de passe
                    <input id="password" name="password" className="input" type="password" autoComplete="new-password" minLength={8} value={formData.password} onChange={handleChange} required />
                    <small>8 caractères minimum</small>
                </label>
                <label className="flex items-center gap-2.5 text-sm" htmlFor="terms">
                    <input id="terms" type="checkbox" className="h-[22px] w-[22px] flex-none accent-[hsl(var(--primary))]" checked={termsAccepted} onChange={handleCheckboxChange} required />
                    <span>J&apos;accepte les <Link className="link" href="#">conditions générales</Link> et la <Link className="link" href="#">politique de confidentialité</Link></span>
                </label>
                <button className="btn btn-primary" disabled={loading}>{loading ? 'Création…' : 'Créer mon compte'}</button>
            </form>

            <p>Déjà un compte ? <Link className="link" href="/auth/signin">Se connecter</Link></p>
        </AuthLayout>
    );
}
