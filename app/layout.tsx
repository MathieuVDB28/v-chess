import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/react"
import { Onest } from "next/font/google";
import "./globals.css";
import AuthProvider from '@/components/providers/AuthProvider';
import { ClientComponents } from '@/components/ClientComponents';

const onest = Onest({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "v-chess",
  description: "Suis ta progression aux échecs, compare-toi à tes rivaux et fixe-toi des objectifs.",
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'v-chess',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#131917' },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
    return (
        <html lang="fr">
            <head>
                <link rel="icon" href="/favicon.ico" />
                <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
            </head>
            <body className={onest.className}>
                <AuthProvider>
                    {children}
                    <ClientComponents />
                </AuthProvider>
                <Analytics />
            </body>
        </html>
    );
}
