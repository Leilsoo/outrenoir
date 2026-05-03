'use client';

import { useState } from 'react';
import { PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { ShieldCheck } from 'lucide-react';
import { formatPrice } from '@/lib/utils';

type Props = {
  orderId: string;
  amount: number;
};

export default function PaymentForm({ orderId, amount }: Props) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setLoading(true);
    setErrorMessage(null);

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? window.location.origin;

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${appUrl}/checkout/confirmation?orderId=${orderId}`,
      },
    });

    // confirmPayment redirige automatiquement en cas de succès.
    // On arrive ici seulement en cas d'erreur immédiate.
    if (error) {
      setErrorMessage(
        error.type === 'card_error' || error.type === 'validation_error'
          ? (error.message ?? 'Erreur de paiement')
          : 'Une erreur inattendue est survenue. Veuillez réessayer.'
      );
    }

    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Stripe PaymentElement gère CB, Apple Pay, Google Pay… */}
      <PaymentElement
        options={{
          layout: 'tabs',
          paymentMethodOrder: ['card', 'apple_pay', 'google_pay'],
        }}
      />

      {errorMessage && (
        <p className="font-inter text-xs text-red-400 border border-red-400/20 bg-red-400/5 px-4 py-3">
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={!stripe || !elements || loading}
        className="w-full h-12 font-inter text-xs tracking-widest uppercase bg-or text-noir hover:bg-or-clair transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
      >
        {loading ? (
          <>
            <span className="w-4 h-4 border-2 border-noir/30 border-t-noir rounded-full animate-spin" />
            Traitement en cours…
          </>
        ) : (
          <>
            <ShieldCheck size={14} />
            Payer {formatPrice(amount)}
          </>
        )}
      </button>

      <div className="flex items-center justify-center gap-2">
        <ShieldCheck size={11} className="text-blanc/20" />
        <span className="font-inter text-[10px] text-blanc/20">Paiement sécurisé 256-bit SSL — Stripe</span>
      </div>
    </form>
  );
}
