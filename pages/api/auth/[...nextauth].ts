import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import bcrypt from "bcryptjs";
import prisma from "../../../lib/prisma";
import { getEffectivePlan } from "../../../lib/subscription/getSubscription";
import { FEATURES } from "../../../lib/features";

// Les tables d'abonnement ne sont lues que si la facturation est activée
const findUserByEmail = async (email: string) => {
    if (FEATURES.billing) {
        return prisma.user.findUnique({ where: { email }, include: { subscription: true } });
    }
    const user = await prisma.user.findUnique({ where: { email } });
    return user && { ...user, subscription: null };
};

export const authOptions: NextAuthOptions = {
    adapter: PrismaAdapter(prisma),
    providers: [
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "email", placeholder: "email@example.com" },
                password: { label: "Mot de passe", type: "password" }
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    throw new Error("Email et mot de passe requis");
                }

                // Recherche de l'utilisateur par email
                const user = await findUserByEmail(credentials.email).catch((error) => {
                    // Le message de Prisma part dans les logs, jamais à l'écran
                    console.error("Erreur lors de la connexion:", error);
                    throw new Error("La connexion est momentanément indisponible. Réessaie dans quelques minutes.");
                });

                // Vérifier si l'utilisateur existe
                if (!user || !user.password) {
                    throw new Error("Aucun utilisateur trouvé avec cet email");
                }

                // Vérifier si le mot de passe est correct
                const isPasswordValid = await bcrypt.compare(
                    credentials.password,
                    user.password
                );

                if (!isPasswordValid) {
                    throw new Error("Mot de passe incorrect");
                }

                // Calculer le plan effectif
                const effectivePlan = getEffectivePlan(user.subscription);

                // Si tout est correct, retourner l'utilisateur (sans le mot de passe)
                return {
                    id: user.id,
                    email: user.email,
                    image: user.image || undefined,
                    chesscom_username: user.chesscom_username,
                    lichess_username: user.lichess_username,
                    plan: effectivePlan,
                    subscriptionStatus: user.subscription?.status || 'none',
                    trialEnd: user.subscription?.trialEnd?.toISOString() || null,
                };
            },
        }),
    ],
    pages: {
        signIn: "/auth/signin",
        signOut: "/auth/signout",
        error: "/auth/error",
        // newUser: "/auth/new-user"
    },
    session: {
        strategy: "jwt", // Utiliser JWT pour la session
        maxAge: 30 * 24 * 60 * 60, // 30 jours
    },
    callbacks: {
        async jwt({ token, user, trigger }) {
            if (user) {
                token.id = user.id;
                token.chesscom_username = user.chesscom_username;
                token.lichess_username = user.lichess_username ?? "";
                token.plan = user.plan;
                token.subscriptionStatus = user.subscriptionStatus;
                token.trialEnd = user.trialEnd;
            }
            // Après une modification du profil : on relit la base, jamais les données envoyées par le client
            // Les sessions ouvertes avant l'arrivée de Lichess récupèrent aussi leur pseudo ici
            if (token.id && (trigger === "update" || token.lichess_username === undefined)) {
                const fresh = await prisma.user.findUnique({
                    where: { id: token.id as string },
                    select: { email: true, chesscom_username: true, lichess_username: true },
                }).catch((error) => {
                    console.error("Erreur lors de la lecture du profil:", error);
                    return null; // la session reste valable, on réessaiera au prochain appel
                });
                if (fresh) {
                    token.email = fresh.email;
                    token.chesscom_username = fresh.chesscom_username;
                    token.lichess_username = fresh.lichess_username ?? "";
                }
            }
            return token;
        },
        async session({ session, token }) {
            if (session.user) {
                session.user.id = token.id as string;
                session.user.chesscom_username = token.chesscom_username as string;
                session.user.lichess_username = token.lichess_username;
                session.user.plan = token.plan as string;
                session.user.subscriptionStatus = token.subscriptionStatus as string;
                session.user.trialEnd = token.trialEnd as string | null;
            }
            return session;
        },
    },
    debug: process.env.NODE_ENV === "development",
    secret: process.env.NEXTAUTH_SECRET,
};

export default NextAuth(authOptions);