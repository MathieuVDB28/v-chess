import NextAuth from "next-auth";

declare module "next-auth" {
    interface User {
        id: string;
        email: string;
        image?: string;
        chesscom_username?: string;
        lichess_username?: string;
        plan?: string;
        subscriptionStatus?: string;
        trialEnd?: string | null;
    }

    interface Session {
        user: User;
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        id: string;
        chesscom_username?: string;
        lichess_username?: string;
        plan?: string;
        subscriptionStatus?: string;
        trialEnd?: string | null;
    }
}