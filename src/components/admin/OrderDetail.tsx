'use client';

import { useState } from 'react';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { formatPrice } from '@/lib/utils';

// ─── Types ────────────────────────────────────────────────────────────────────

type Address = {
  firstName: string;
  lastName: string;
  company?: string | null;
  address1: string;
  address2?: string | null;
  city: string;
  zipCode: string;
  country: string;
  phone?: string | null;
};

type OrderItemData = {
  id: string;
  productName: string;
  variantInfo: string | null;
  quantity: number;
  unitPrice: number;
  total: number;
  product: {
    name: string;
    images: { url: string; alt?: string | null }[];
  } | null;
  variant: {
    size: { label: string } | null;
    color: { label: string; hex: string } | null;
  } | null;
};

type PaymentData = {
  id: string;
  status: string;
  provider: string;
  providerPaymentId: string | null;
  amount: number;
};

export type OrderDetailData = {
  id: string;
  orderNumber: string;
  createdAt: string;
  status: string;
  trackingNumber: string | null;
  notes: string | null;
  shippingMethod: string | null;
  subtotal: number;
  shippingCost: number;
  total: number;
  user: { id: string; email: string; firstName?: string | null; lastName?: string | null };
  items: OrderItemData[];
  payment: PaymentData | null;
  shippingAddress: Address | null;
};

// ─── Constants ────────────────────────────────────────────────────────────────

const ORDER_STATUS_OPTIONS = [
  { value: 'PENDING',    label: 'En attente' },
  { value: 'CONFIRMED',  label: 'Confirmée' },
  { value: 'PROCESSING', label: 'En préparation' },
  { value: 'SHIPPED',    label: 'Expédiée' },
  { value: 'DELIVERED',  label: 'Livrée' },
  { value: 'CANCELLED',  label: 'Annulée' },
  { value: 'REFUNDED',   label: 'Remboursée' },
] as const;

const STATUS_META: Record<string, { label: string; cls: string }> = {
  PENDING:    { label: 'En attente',     cls: 'text-blanc/40 border-blanc/15 bg-blanc/5' },
  CONFIRMED:  { label: 'Confirmée',      cls: 'text-blue-400 border-blue-400/30 bg-blue-400/5' },
  PROCESSING: { label: 'En préparation', cls: 'text-amber-400 border-amber-400/30 bg-amber-400/5' },
  SHIPPED:    { label: 'Expédiée',       cls: 'text-violet-400 border-violet-400/30 bg-violet-400/5' },
  DELIVERED:  { label: 'Livrée',         cls: 'text-emerald-400 border-emerald-400/30 bg-emerald-400/5' },
  CANCELLED:  { label: 'Annulée',        cls: 'text-red-400 border-red-400/30 bg-red-400/5' },
  REFUNDED:   { label: 'Remboursée',     cls: 'text-or/70 border-or/20 bg-or/5' },
};

const PAY_META: Record<string, { label: string; cls: string }> = {
  PENDING:    { label: 'En attente', cls: 'text-blanc/40 border-blanc/15 bg-blanc/5' },
  PROCESSING: { label: 'En cours',   cls: 'text-amber-400 border-amber-400/30 bg-amber-400/5' },
  SUCCEEDED:  { label: 'Payé',       cls: 'text-emerald-400 border-emerald-400/30 bg-emerald-400/5' },
  FAILED:     { label: 'Échoué',     cls: 'text-red-400 border-red-400/30 bg-red-400/5' },
  REFUNDED:   { label: 'Remboursé',  cls: 'text-or/70 border-or/20 bg-or/5' },
  CANCELLED:  { label: 'Annulé',     cls: 'text-blanc/30 border-blanc/10' },
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border border-blanc/10 p-6">
      <h2 className="font-inter text-[10px] tracking-[0.3em] uppercase text-or/60 mb-5">{title}</h2>
      {children}
    </div>
  );
}

function StatusBadge({ status, meta }: { status: string; meta: Record<string, { label: string; cls: string }> }) {
  const m = meta[status] ?? { label: status, cls: 'text-blanc/40 border-blanc/15' };
  return (
    <span className={`font-inter text-[9px] tracking-[0.25em] uppercase px-2 py-0.5 border ${m.cls}`}>
      {m.label}
    </span>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function OrderDetail({ order: initial }: { order: OrderDetailData }) {
  const [status, setStatus] = useState(initial.status);
  const [trackingNumber, setTrackingNumber] = useState(initial.trackingNumber ?? '');
  const [notes, setNotes] = useState(initial.notes ?? '');
  const [savingOrder, setSavingOrder] = useState(false);

  const patchOrder = async () => {
    setSavingOrder(true);
    try {
      const res = await fetch(`/api/admin/orders/${initial.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, trackingNumber, notes }),
      });
      const data = await res.json();
      if (!res.ok) { toast.error(data.error ?? 'Erreur'); return; }
      toast.success('Commande mise à jour');
    } catch {
      toast.error('Erreur réseau');
    } finally {
      setSavingOrder(false);
    }
  };

  const inputCls = 'w-full bg-noir border border-blanc/10 text-blanc/80 font-inter text-sm px-3 py-2 focus:outline-none focus:border-or/40 placeholder:text-blanc/20';
  const labelCls = 'block font-inter text-[10px] tracking-[0.2em] uppercase text-blanc/40 mb-1.5';

  return (
    <div className="space-y-6">

      {/* BLOC 1 — Résumé */}
      <SectionCard title="Résumé de la commande">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          <div>
            <p className={labelCls}>N° Commande</p>
            <p className="font-mono text-sm text-or/80">{initial.orderNumber}</p>
          </div>
          <div>
            <p className={labelCls}>Date</p>
            <p className="font-inter text-sm text-blanc/70">
              {new Date(initial.createdAt).toLocaleDateString('fr-FR', {
                day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
              })}
            </p>
          </div>
          <div>
            <p className={labelCls}>Statut actuel</p>
            <StatusBadge status={initial.status} meta={STATUS_META} />
          </div>
          <div>
            <p className={labelCls}>Client</p>
            <p className="font-inter text-sm text-blanc/80">
              {[initial.user.firstName, initial.user.lastName].filter(Boolean).join(' ') || '—'}
            </p>
            <a
              href={`mailto:${initial.user.email}`}
              className="font-inter text-xs text-or/70 hover:text-or transition-colors"
            >
              {initial.user.email}
            </a>
          </div>
          <div>
            <p className={labelCls}>Mode de livraison</p>
            <p className="font-inter text-sm text-blanc/70">{initial.shippingMethod ?? '—'}</p>
          </div>
          <div>
            <p className={labelCls}>Numéro de suivi</p>
            <p className="font-inter text-sm text-blanc/70">{initial.trackingNumber ?? '—'}</p>
          </div>
        </div>

        {initial.shippingAddress && (
          <div className="mt-6 pt-6 border-t border-blanc/10">
            <p className={labelCls}>Adresse de livraison</p>
            <div className="font-inter text-sm text-blanc/70 space-y-0.5">
              <p>{initial.shippingAddress.firstName} {initial.shippingAddress.lastName}</p>
              {initial.shippingAddress.company && <p>{initial.shippingAddress.company}</p>}
              <p>{initial.shippingAddress.address1}</p>
              {initial.shippingAddress.address2 && <p>{initial.shippingAddress.address2}</p>}
              <p>{initial.shippingAddress.zipCode} {initial.shippingAddress.city}</p>
              <p>{initial.shippingAddress.country}</p>
              {initial.shippingAddress.phone && <p>{initial.shippingAddress.phone}</p>}
            </div>
          </div>
        )}

        <div className="mt-6 pt-6 border-t border-blanc/10 flex flex-wrap gap-8">
          {[
            ['Sous-total', formatPrice(initial.subtotal)],
            ['Livraison', formatPrice(initial.shippingCost)],
            ['Total', formatPrice(initial.total)],
          ].map(([label, value]) => (
            <div key={label}>
              <p className={labelCls}>{label}</p>
              <p className={`font-cormorant text-lg ${label === 'Total' ? 'text-blanc' : 'text-blanc/70'}`}>
                {value}
              </p>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* BLOC 2 — Articles */}
      <SectionCard title="Articles commandés">
        <div className="space-y-3">
          {initial.items.map((item) => {
            const img = item.product?.images[0];
            return (
              <div key={item.id} className="flex items-center gap-4 py-3 border-b border-blanc/5 last:border-0">
                <div className="relative w-10 h-12 bg-anthracite flex-shrink-0 overflow-hidden">
                  {img ? (
                    <Image src={img.url} alt={img.alt ?? item.productName} fill className="object-cover" sizes="40px" />
                  ) : (
                    <div className="w-full h-full bg-anthracite" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-inter text-sm text-blanc/80 truncate">{item.productName}</p>
                  {item.variantInfo && (
                    <p className="font-inter text-[10px] text-blanc/40">{item.variantInfo}</p>
                  )}
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-inter text-xs text-blanc/50">× {item.quantity}</p>
                  <p className="font-inter text-xs text-blanc/70">{formatPrice(item.unitPrice)} / u</p>
                  <p className="font-inter text-sm text-blanc/80">{formatPrice(item.total)}</p>
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex justify-end mt-4 pt-4 border-t border-blanc/10">
          <div className="text-right">
            <p className={labelCls}>Total</p>
            <p className="font-cormorant text-xl text-blanc">{formatPrice(initial.total)}</p>
          </div>
        </div>
      </SectionCard>

      {/* BLOC 3 — Gestion statut */}
      <SectionCard title="Gestion de la commande">
        <div className="space-y-4 max-w-lg">
          <div>
            <label className={labelCls}>Statut commande</label>
            <select
              className={inputCls}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {ORDER_STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Numéro de suivi</label>
            <input
              className={inputCls}
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              placeholder="Ex. 1Z9999W99999999999"
            />
          </div>
          <div>
            <label className={labelCls}>Notes internes</label>
            <textarea
              className={`${inputCls} resize-none`}
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notes visibles uniquement par l'équipe"
            />
          </div>
          <button
            onClick={patchOrder}
            disabled={savingOrder}
            className="h-10 px-8 font-inter text-xs tracking-widest uppercase bg-or text-noir hover:bg-or-clair transition-colors disabled:opacity-50"
          >
            {savingOrder ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </div>
      </SectionCard>

      {/* BLOC 4 — Paiement (lecture seule — géré par webhook Stripe) */}
      <SectionCard title="Paiement">
        {initial.payment ? (
          <div className="grid grid-cols-2 gap-6 max-w-lg">
            <div>
              <p className={labelCls}>Statut</p>
              <StatusBadge status={initial.payment.status} meta={PAY_META} />
            </div>
            <div>
              <p className={labelCls}>Prestataire</p>
              <p className="font-inter text-sm text-blanc/70 capitalize">{initial.payment.provider}</p>
            </div>
            <div>
              <p className={labelCls}>Montant</p>
              <p className="font-inter text-sm text-blanc/80">{formatPrice(initial.payment.amount)}</p>
            </div>
            {initial.payment.providerPaymentId && (
              <div className="col-span-2">
                <p className={labelCls}>Référence Stripe</p>
                <p className="font-mono text-xs text-blanc/50 break-all">{initial.payment.providerPaymentId}</p>
              </div>
            )}
            <div className="col-span-2">
              <p className="font-inter text-[10px] text-blanc/20 italic">
                Le statut de paiement est mis à jour automatiquement via les webhooks Stripe.
              </p>
            </div>
          </div>
        ) : (
          <p className="font-inter text-sm text-blanc/30">Aucun paiement enregistré</p>
        )}
      </SectionCard>
    </div>
  );
}
