'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { CheckCircle, Clock } from 'lucide-react';
import { formatPrice, formatDate } from '@/lib/utils';

type OrderSummary = {
  orderNumber: string;
  createdAt: string;
  total: number;
  id: string;
};

type Props = {
  orderId: string;
  initialPaymentStatus: string;
  order: OrderSummary;
};

const POLL_INTERVAL_MS = 2000;
const MAX_POLLS = 15; // 30 secondes maximum

export default function ConfirmationPoller({ orderId, initialPaymentStatus, order }: Props) {
  const [paymentStatus, setPaymentStatus] = useState(initialPaymentStatus);
  const [polls, setPolls] = useState(0);
  const [timedOut, setTimedOut] = useState(false);

  const isConfirmed = paymentStatus === 'SUCCEEDED';
  const shouldPoll = !isConfirmed && !timedOut && polls < MAX_POLLS;

  useEffect(() => {
    if (!shouldPoll) return;

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/orders/${orderId}`);
        if (res.ok) {
          const data = await res.json();
          const status = data.order?.payment?.status ?? paymentStatus;
          setPaymentStatus(status);
        }
      } catch {
        // Silencieux — on réessaie au prochain cycle
      }
      setPolls((p) => {
        const next = p + 1;
        if (next >= MAX_POLLS) setTimedOut(true);
        return next;
      });
    }, POLL_INTERVAL_MS);

    return () => clearTimeout(timer);
  }, [orderId, paymentStatus, polls, shouldPoll]);

  // ── Timeout : paiement en cours de traitement ──
  if (timedOut && !isConfirmed) {
    return (
      <div className="text-center py-12 space-y-4">
        <Clock size={40} className="text-or/50 mx-auto" />
        <h2 className="font-cormorant text-2xl text-blanc font-light">Paiement en cours de traitement</h2>
        <p className="font-inter text-sm text-blanc/50 max-w-sm mx-auto">
          Votre paiement est en cours de validation. Consultez vos commandes dans quelques instants.
        </p>
        <Link
          href={`/compte/commandes/${orderId}`}
          className="inline-flex h-10 px-8 items-center font-inter text-xs tracking-widest uppercase border border-or/30 text-or hover:bg-or/5 transition-colors"
        >
          Voir ma commande
        </Link>
      </div>
    );
  }

  // ── En attente du webhook ──
  if (!isConfirmed) {
    return (
      <div className="text-center py-12 space-y-4">
        <div className="w-10 h-10 border-2 border-or/30 border-t-or rounded-full animate-spin mx-auto" />
        <p className="font-inter text-sm text-blanc/50">Confirmation du paiement en cours…</p>
      </div>
    );
  }

  // ── Confirmé ──
  return (
    <div className="text-center space-y-8">
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        className="flex justify-center"
      >
        <CheckCircle size={64} className="text-emerald-400" strokeWidth={1.5} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="space-y-2"
      >
        <p className="font-inter text-[9px] tracking-[0.4em] uppercase text-or/60">
          Paiement confirmé
        </p>
        <h1 className="font-cormorant text-display-sm text-blanc font-light">
          Merci pour votre commande
        </h1>
        <p className="font-mono text-sm text-or/70">{order.orderNumber}</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="border border-blanc/10 p-6 max-w-sm mx-auto text-left space-y-3"
      >
        <div className="flex justify-between font-inter text-xs">
          <span className="text-blanc/40">Date</span>
          <span className="text-blanc/70">{formatDate(order.createdAt)}</span>
        </div>
        <div className="flex justify-between font-inter text-xs">
          <span className="text-blanc/40">Total</span>
          <span className="font-cormorant text-base text-blanc">{formatPrice(order.total)}</span>
        </div>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="font-inter text-xs text-blanc/30"
      >
        Un email de confirmation vous sera envoyé prochainement.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="flex flex-wrap gap-3 justify-center"
      >
        <Link
          href="/boutique"
          className="h-10 px-8 flex items-center font-inter text-xs tracking-widest uppercase border border-blanc/10 text-blanc/50 hover:text-blanc/70 hover:border-blanc/20 transition-colors"
        >
          Continuer mes achats
        </Link>
        <Link
          href={`/compte/commandes/${orderId}`}
          className="h-10 px-8 flex items-center font-inter text-xs tracking-widest uppercase bg-or text-noir hover:bg-or-clair transition-colors"
        >
          Voir ma commande
        </Link>
      </motion.div>
    </div>
  );
}
