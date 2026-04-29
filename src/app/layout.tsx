import type { Metadata } from 'next';
import { Inter, Cormorant_Garamond } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import SessionProvider from '@/components/providers/SessionProvider';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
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
    default: 'OUTRENOIR — Aesthetic requirements',
    template: '%s | OUTRENOIR',
  },
  description:
    'OUTRENOIR — Maison parisienne fondée en 2023. Construction textile expérimentale. Direction créative Aristote Luciani. Denim flare, chemises, hauts, accessoires.',
  keywords: ['outrenoir', 'mode', 'paris', 'aristote luciani', 'denim', 'streetwear luxe', 'construction textile'],
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    title: 'OUTRENOIR — Aesthetic requirements',
    description: 'Construction textile expérimentale. Maison parisienne. Direction créative Aristote Luciani.',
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
    <html lang="fr" suppressHydrationWarning className={`${inter.variable} ${cormorant.variable}`}>
      <head>
        {/* Anti-flash: apply saved theme before first paint */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('outrenoir-theme');if(t==='light')document.documentElement.classList.add('light');}catch(e){}})();`,
          }}
        />
      </head>
      <body className="bg-noir text-blanc">
        <ThemeProvider>
          <SessionProvider session={session}>
            <Header />
            <main className="min-h-screen">{children}</main>
            <Footer />
            <Toaster position="bottom-center" />
          </SessionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
