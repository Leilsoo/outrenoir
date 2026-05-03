'use client';

import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';

// loadStripe doit être initialisé uniquement côté navigateur — référence `location`
// qui n'existe pas en Node.js (SSR). Le guard typeof window évite l'erreur.
const stripePromise =
  typeof window !== 'undefined'
    ? loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)
    : null;

// Thème sombre aligné sur la charte graphique OUTRENOIR
const appearance = {
  theme: 'night' as const,
  variables: {
    colorPrimary: '#C9A96E',
    colorBackground: '#111111',
    colorText: '#F0EEE9',
    colorTextSecondary: '#888880',
    colorDanger: '#F87171',
    borderRadius: '0px',
    fontFamily: 'Inter, sans-serif',
    fontSizeBase: '14px',
  },
  rules: {
    '.Input': {
      border: '1px solid rgba(240, 238, 233, 0.12)',
      backgroundColor: '#0A0A0A',
      padding: '10px 12px',
    },
    '.Input:focus': {
      border: '1px solid rgba(201, 169, 110, 0.5)',
      boxShadow: 'none',
      outline: 'none',
    },
    '.Label': {
      fontSize: '10px',
      letterSpacing: '0.2em',
      textTransform: 'uppercase',
    },
  },
};

type Props = {
  clientSecret: string;
  children: React.ReactNode;
};

export default function StripeProvider({ clientSecret, children }: Props) {
  return (
    <Elements
      stripe={stripePromise}
      options={{ clientSecret, appearance, locale: 'fr' }}
    >
      {children}
    </Elements>
  );
}
