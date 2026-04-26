import type { Metadata } from 'next';
import { Inter, Cormorant_Garamond } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import SessionProvider from '@/components/providers/SessionProvider';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'OUTRENOIR — Maison de Mode de Luxe',
    template: '%s | OUTRENOIR',
  },
  description:
    'OUTRENOIR — Maison de mode contemporaine de luxe. Manteaux, robes, accessoires et chaussures artisanaux. Collection Automne/Hiver 2024.',
  keywords: ['luxe', 'mode', 'vêtements', 'haute couture', 'paris', 'outrenoir'],
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    title: 'OUTRENOIR — Maison de Mode de Luxe',
    description: 'Pièces artisanales conçues pour transcender le temps.',
    siteName: 'OUTRENOIR',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  return (
    <html lang="fr" className={`${inter.variable} ${cormorant.variable}`}>
      <body className="bg-noir text-blanc">
        <SessionProvider session={session}>
          <Header />
          <main className="min-h-screen">{children}</main>
          <Footer />
          <Toaster position="bottom-center" />
        </SessionProvider>
      </body>
    </html>
  );
}
