import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import SignOutButton from '@/components/ui/SignOutButton';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Mon compte' };

export default async function ComptePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect('/connexion?callbackUrl=/compte');

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      createdAt: true,
      _count: { select: { orders: true, reviews: true } },
    },
  });

  if (!user) redirect('/connexion');

  return (
    <div className="pt-28 pb-24 min-h-screen">
      <div className="max-w-screen-xl mx-auto px-6 lg:px-10">
        <div className="mb-12">
          <p className="text-[9px] font-inter tracking-[0.4em] uppercase text-or/60 mb-2">
            Espace personnel
          </p>
          <h1 className="font-cormorant text-display-sm text-blanc font-light">
            Bonjour, {user.firstName ?? 'Client'} 
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {[
            { label: 'Commandes passées', value: user._count.orders },
            { label: 'Avis publiés', value: user._count.reviews },
            {
              label: 'Membre depuis',
              value: new Intl.DateTimeFormat('fr-FR', { year: 'numeric', month: 'long' }).format(user.createdAt),
            },
          ].map(({ label, value }) => (
            <div key={label} className="border border-blanc/10 p-6 bg-anthracite/30">
              <p className="font-inter text-[10px] uppercase tracking-[0.3em] text-blanc/30 mb-2">
                {label}
              </p>
              <p className="font-cormorant text-3xl text-blanc">{value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Profile info */}
          <div className="border border-blanc/10 p-8">
            <h2 className="font-cormorant text-xl text-blanc mb-6">Mes informations</h2>
            <div className="space-y-4 font-inter text-sm">
              <div>
                <span className="text-blanc/30 text-xs block mb-0.5">Nom complet</span>
                <span className="text-blanc">
                  {user.firstName} {user.lastName}
                </span>
              </div>
              <div>
                <span className="text-blanc/30 text-xs block mb-0.5">Email</span>
                <span className="text-blanc">{user.email}</span>
              </div>
            </div>
          </div>

          {/* Quick links */}
          <div className="border border-blanc/10 p-8">
            <h2 className="font-cormorant text-xl text-blanc mb-6">Navigation rapide</h2>
            <div className="space-y-3">
              {[
                { href: '/compte/commandes', label: 'Mes commandes' },
                { href: '/boutique', label: 'Continuer mes achats' },
              ].map(({ href, label }) => (
                <a
                  key={href}
                  href={href}
                  className="flex items-center justify-between group border-b border-blanc/5 pb-3"
                >
                  <span className="font-inter text-sm text-blanc/60 group-hover:text-blanc transition-colors">
                    {label}
                  </span>
                  <span className="text-blanc/20 group-hover:text-or transition-colors">→</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8">
          <SignOutButton />
        </div>
      </div>
    </div>
  );
}
