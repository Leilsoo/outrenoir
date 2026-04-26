import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import type { Metadata } from 'next';
import { formatPrice, formatDate } from '@/lib/utils';

export const metadata: Metadata = { title: 'Mes commandes' };

const statusLabels: Record<string, { label: string; color: string }> = {
  PENDING: { label: 'En attente', color: 'text-blanc/40' },
  PROCESSING: { label: 'En traitement', color: 'text-or' },
  SHIPPED: { label: 'Expédiée', color: 'text-blue-400' },
  DELIVERED: { label: 'Livrée', color: 'text-emerald-400' },
  CANCELLED: { label: 'Annulée', color: 'text-red-400' },
  REFUNDED: { label: 'Remboursée', color: 'text-blanc/30' },
};

export default async function CommandesPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect('/connexion?callbackUrl=/compte/commandes');

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      items: {
        take: 3,
        include: {
          product: { select: { name: true, images: { take: 1 } } },
        },
      },
    },
  });

  return (
    <div className="pt-28 pb-24 min-h-screen">
      <div className="max-w-screen-xl mx-auto px-6 lg:px-10">
        <div className="mb-12">
          <p className="text-[9px] font-inter tracking-[0.4em] uppercase text-or/60 mb-2">
            Historique
          </p>
          <h1 className="font-cormorant text-display-sm text-blanc font-light">
            Mes commandes
          </h1>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-24">
            <p className="font-cormorant text-2xl text-blanc/30 mb-4">Aucune commande pour l&apos;instant</p>
            <a href="/boutique" className="font-inter text-xs text-or hover:text-or-clair transition-colors tracking-widest uppercase">
              Découvrir la boutique
            </a>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const status = statusLabels[order.status] ?? { label: order.status, color: 'text-blanc' };
              return (
                <div key={order.id} className="border border-blanc/10 p-6 hover:border-blanc/20 transition-colors">
                  <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                    <div>
                      <p className="font-inter text-xs text-blanc/30 mb-0.5">Commande</p>
                      <p className="font-cormorant text-xl text-blanc">{order.orderNumber}</p>
                    </div>
                    <div className="text-right">
                      <p className={`font-inter text-xs ${status.color} mb-0.5`}>{status.label}</p>
                      <p className="font-cormorant text-xl text-blanc">
                        {formatPrice(Number(order.total))}
                      </p>
                    </div>
                  </div>

                  <p className="font-inter text-[10px] text-blanc/30 mb-4">
                    {formatDate(order.createdAt)} · {order.items.length} article{order.items.length > 1 ? 's' : ''}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {order.items.slice(0, 3).map((item) => (
                      <span key={item.id} className="font-inter text-xs text-blanc/50 bg-anthracite/50 px-3 py-1">
                        {item.product.name}
                      </span>
                    ))}
                    {order.items.length > 3 && (
                      <span className="font-inter text-xs text-blanc/30 bg-anthracite/50 px-3 py-1">
                        +{order.items.length - 3}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
