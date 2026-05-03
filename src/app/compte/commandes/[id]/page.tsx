import Link from 'next/link';
import Image from 'next/image';
import { redirect, notFound } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { formatPrice, formatDate } from '@/lib/utils';
import { OrderStatus } from '@prisma/client';
import type { Metadata } from 'next';

type Props = { params: { id: string } };

export const metadata: Metadata = { title: 'Détail de commande' };

const STATUS_META: Record<OrderStatus, { label: string; cls: string }> = {
  PENDING:    { label: 'En attente',     cls: 'text-blanc/40 border-blanc/15 bg-blanc/5' },
  CONFIRMED:  { label: 'Confirmée',      cls: 'text-blue-400 border-blue-400/30 bg-blue-400/5' },
  PROCESSING: { label: 'En préparation', cls: 'text-amber-400 border-amber-400/30 bg-amber-400/5' },
  SHIPPED:    { label: 'Expédiée',       cls: 'text-violet-400 border-violet-400/30 bg-violet-400/5' },
  DELIVERED:  { label: 'Livrée',         cls: 'text-emerald-400 border-emerald-400/30 bg-emerald-400/5' },
  CANCELLED:  { label: 'Annulée',        cls: 'text-red-400 border-red-400/30 bg-red-400/5' },
  REFUNDED:   { label: 'Remboursée',     cls: 'text-or/70 border-or/20 bg-or/5' },
};

const PAY_LABELS: Record<string, string> = {
  PENDING:    'En attente',
  PROCESSING: 'En cours',
  SUCCEEDED:  'Payé',
  FAILED:     'Échoué',
  REFUNDED:   'Remboursé',
  CANCELLED:  'Annulé',
};

export default async function CommandeDetailPage({ params }: Props) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect('/connexion?callbackUrl=/compte/commandes');

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: {
      items: {
        include: {
          product: {
            select: {
              name: true,
              slug: true,
              images: { where: { position: 0 }, take: 1 },
            },
          },
          variant: {
            select: {
              size: { select: { label: true } },
              color: { select: { label: true, hex: true } },
            },
          },
        },
      },
      payment: { select: { status: true } },
      shippingAddress: true,
    },
  });

  // Security: 404 if not found or doesn't belong to the current user
  if (!order || order.userId !== session.user.id) notFound();

  const statusMeta = STATUS_META[order.status];

  return (
    <div className="pt-28 pb-24 min-h-screen">
      <div className="max-w-screen-lg mx-auto px-6 lg:px-10">

        {/* Back */}
        <Link
          href="/compte/commandes"
          className="inline-flex items-center gap-2 font-inter text-xs text-blanc/30 hover:text-blanc/60 transition-colors mb-10 tracking-widest uppercase"
        >
          ← Mes commandes
        </Link>

        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-6 mb-10">
          <div>
            <p className="font-inter text-[9px] tracking-[0.4em] uppercase text-or/60 mb-2">Commande</p>
            <h1 className="font-cormorant text-display-sm text-blanc font-light">{order.orderNumber}</h1>
            <p className="font-inter text-xs text-blanc/40 mt-1">{formatDate(order.createdAt)}</p>
          </div>
          <span
            className={`font-inter text-[10px] tracking-[0.25em] uppercase px-3 py-1 border self-start ${statusMeta.cls}`}
          >
            {statusMeta.label}
          </span>
        </div>

        {/* Numéro de suivi (mis en avant si présent) */}
        {order.trackingNumber && (
          <div className="mb-8 border border-or/20 bg-or/5 px-6 py-4">
            <p className="font-inter text-[9px] tracking-[0.3em] uppercase text-or/60 mb-1">
              Numéro de suivi
            </p>
            <p className="font-mono text-sm text-or">{order.trackingNumber}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Articles */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="font-inter text-[10px] tracking-[0.3em] uppercase text-blanc/40">Articles</h2>
            <div className="border border-blanc/10 divide-y divide-blanc/5">
              {order.items.map((item) => {
                const img = item.product?.images[0];
                return (
                  <div key={item.id} className="flex gap-4 p-4">
                    <div className="relative w-14 h-18 bg-anthracite flex-shrink-0 overflow-hidden" style={{ height: '4.5rem' }}>
                      {img ? (
                        <Image
                          src={img.url}
                          alt={img.alt ?? item.productName}
                          fill
                          className="object-cover"
                          sizes="56px"
                        />
                      ) : (
                        <div className="w-full h-full bg-anthracite" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-inter text-sm text-blanc/80">{item.productName}</p>
                      {item.variantInfo && (
                        <p className="font-inter text-[10px] text-blanc/40 mt-0.5">{item.variantInfo}</p>
                      )}
                      <p className="font-inter text-xs text-blanc/40 mt-1">× {item.quantity}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-inter text-sm text-blanc/70">{formatPrice(Number(item.total))}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Aside: récap + adresse + paiement */}
          <div className="space-y-6">

            {/* Récapitulatif montants */}
            <div>
              <h2 className="font-inter text-[10px] tracking-[0.3em] uppercase text-blanc/40 mb-3">
                Récapitulatif
              </h2>
              <div className="border border-blanc/10 p-5 space-y-3">
                {[
                  ['Sous-total', formatPrice(Number(order.subtotal))],
                  ['Livraison', formatPrice(Number(order.shippingCost))],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between">
                    <span className="font-inter text-xs text-blanc/40">{label}</span>
                    <span className="font-inter text-xs text-blanc/70">{value}</span>
                  </div>
                ))}
                <div className="flex justify-between pt-3 border-t border-blanc/10">
                  <span className="font-inter text-xs text-blanc/60">Total</span>
                  <span className="font-cormorant text-lg text-blanc">{formatPrice(Number(order.total))}</span>
                </div>
                {order.payment && (
                  <div className="flex justify-between pt-2 border-t border-blanc/5">
                    <span className="font-inter text-xs text-blanc/30">Paiement</span>
                    <span className="font-inter text-xs text-blanc/50">
                      {PAY_LABELS[order.payment.status] ?? order.payment.status}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Adresse de livraison */}
            {order.shippingAddress && (
              <div>
                <h2 className="font-inter text-[10px] tracking-[0.3em] uppercase text-blanc/40 mb-3">
                  Livraison
                </h2>
                <div className="border border-blanc/10 p-5 font-inter text-xs text-blanc/60 space-y-0.5">
                  <p>{order.shippingAddress.firstName} {order.shippingAddress.lastName}</p>
                  {order.shippingAddress.company && <p>{order.shippingAddress.company}</p>}
                  <p>{order.shippingAddress.address1}</p>
                  {order.shippingAddress.address2 && <p>{order.shippingAddress.address2}</p>}
                  <p>{order.shippingAddress.zipCode} {order.shippingAddress.city}</p>
                  <p>{order.shippingAddress.country}</p>
                  {order.shippingAddress.phone && (
                    <p className="pt-1 text-blanc/40">{order.shippingAddress.phone}</p>
                  )}
                  {order.shippingMethod && (
                    <p className="pt-2 text-blanc/40 capitalize">{order.shippingMethod}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-12">
          <Link
            href="/compte/commandes"
            className="inline-flex items-center h-10 px-8 font-inter text-xs tracking-widest uppercase border border-blanc/10 text-blanc/40 hover:text-blanc/60 hover:border-blanc/20 transition-colors"
          >
            ← Retour à mes commandes
          </Link>
        </div>
      </div>
    </div>
  );
}
