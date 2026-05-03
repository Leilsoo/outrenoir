import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import type { Metadata } from 'next';
import { formatPrice, formatDate } from '@/lib/utils';
import { OrderStatus } from '@prisma/client';

export const metadata: Metadata = { title: 'Mes commandes' };

const STATUS_META: Record<OrderStatus, { label: string; textCls: string }> = {
  PENDING:    { label: 'En attente',     textCls: 'text-blanc/40' },
  CONFIRMED:  { label: 'Confirmée',      textCls: 'text-blue-400' },
  PROCESSING: { label: 'En préparation', textCls: 'text-amber-400' },
  SHIPPED:    { label: 'Expédiée',       textCls: 'text-violet-400' },
  DELIVERED:  { label: 'Livrée',         textCls: 'text-emerald-400' },
  CANCELLED:  { label: 'Annulée',        textCls: 'text-red-400' },
  REFUNDED:   { label: 'Remboursée',     textCls: 'text-or/70' },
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
          product: { select: { name: true } },
        },
      },
      _count: { select: { items: true } },
    },
  });

  return (
    <div className="pt-28 pb-24 min-h-screen">
      <div className="max-w-screen-xl mx-auto px-6 lg:px-10">
        <div className="mb-12">
          <p className="text-[9px] font-inter tracking-[0.4em] uppercase text-or/60 mb-2">Historique</p>
          <h1 className="font-cormorant text-display-sm text-blanc font-light">Mes commandes</h1>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-24">
            <p className="font-cormorant text-2xl text-blanc/30 mb-4">
              Aucune commande pour l&apos;instant
            </p>
            <Link
              href="/boutique"
              className="font-inter text-xs text-or hover:text-or-clair transition-colors tracking-widest uppercase"
            >
              Découvrir la boutique
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const status = STATUS_META[order.status] ?? { label: order.status, textCls: 'text-blanc' };
              return (
                <Link
                  key={order.id}
                  href={`/compte/commandes/${order.id}`}
                  className="block border border-blanc/10 p-6 hover:border-blanc/25 hover:bg-blanc/[0.02] transition-colors group"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                    <div>
                      <p className="font-inter text-xs text-blanc/30 mb-0.5">Commande</p>
                      <p className="font-cormorant text-xl text-blanc">{order.orderNumber}</p>
                    </div>
                    <div className="text-right">
                      <p className={`font-inter text-[10px] tracking-[0.2em] uppercase mb-1 ${status.textCls}`}>
                        {status.label}
                      </p>
                      <p className="font-cormorant text-xl text-blanc">
                        {formatPrice(Number(order.total))}
                      </p>
                    </div>
                  </div>

                  <p className="font-inter text-[10px] text-blanc/30 mb-4">
                    {formatDate(order.createdAt)} · {order._count.items} article{order._count.items > 1 ? 's' : ''}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {order.items.slice(0, 3).map((item) => (
                      <span
                        key={item.id}
                        className="font-inter text-xs text-blanc/50 bg-anthracite/50 px-3 py-1"
                      >
                        {item.product.name}
                      </span>
                    ))}
                    {order._count.items > 3 && (
                      <span className="font-inter text-xs text-blanc/30 bg-anthracite/50 px-3 py-1">
                        +{order._count.items - 3}
                      </span>
                    )}
                  </div>

                  <p className="font-inter text-[10px] tracking-widest uppercase text-or/50 group-hover:text-or transition-colors mt-4">
                    Voir le détail →
                  </p>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
