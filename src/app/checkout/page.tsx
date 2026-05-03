'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ShieldCheck, Truck } from 'lucide-react';
import toast from 'react-hot-toast';
import Image from 'next/image';
import { useCartStore } from '@/store/cartStore';
import { formatPrice } from '@/lib/utils';
import { useEffect } from 'react';
import dynamic from 'next/dynamic';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

// @stripe/react-stripe-js référence `location` à l'init du module — ssr: false
// empêche Next.js de le charger côté serveur.
const StripeProvider = dynamic(() => import('@/components/checkout/StripeProvider'), { ssr: false });
const PaymentForm = dynamic(() => import('@/components/checkout/PaymentForm'), { ssr: false });

const checkoutSchema = z.object({
  firstName: z.string().min(2, 'Prénom requis'),
  lastName: z.string().min(2, 'Nom requis'),
  email: z.string().email('Email invalide'),
  phone: z.string().optional(),
  address1: z.string().min(5, 'Adresse requise'),
  address2: z.string().optional(),
  city: z.string().min(2, 'Ville requise'),
  zipCode: z.string().regex(/^\d{5}$/, 'Code postal invalide (5 chiffres)'),
  country: z.string().default('FR'),
  shippingMethod: z.enum(['standard', 'express', 'premium']),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

const shippingMethods = [
  { id: 'standard', label: 'Standard',  delay: '5-7 jours ouvrés', price: 12 },
  { id: 'express',  label: 'Express',   delay: '2-3 jours ouvrés', price: 20 },
  { id: 'premium',  label: 'Premium',   delay: '24-48h',           price: 30 },
] as const;

export default function CheckoutPage() {
  const router = useRouter();
  const { items, total, clearCart } = useCartStore();

  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'info' | 'payment'>('info');
  const [orderId, setOrderId] = useState<string | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { shippingMethod: 'standard', country: 'FR' },
  });

  const selectedShipping = watch('shippingMethod');
  const shipping = shippingMethods.find((s) => s.id === selectedShipping);
  const subtotal = total();
  const shippingCost = subtotal >= 200 ? 0 : (shipping?.price ?? 12);
  const grandTotal = subtotal + shippingCost;

  // Redirect en useEffect : router.push dans le corps du rendu accède à `location`
  // côté serveur (Zustand démarre vide en SSR), ce qui provoque un ReferenceError.
  useEffect(() => {
    if (items.length === 0 && step === 'info') {
      router.push('/panier');
    }
  }, [items.length, step, router]);

  if (items.length === 0 && step === 'info') return null;

  // Étape 1 : créer la commande puis le PaymentIntent
  const onSubmitInfo = async (data: CheckoutFormData) => {
    setLoading(true);
    try {
      // 1. Créer la commande
      const orderRes = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          shippingAddress: {
            firstName: data.firstName,
            lastName: data.lastName,
            address1: data.address1,
            address2: data.address2,
            city: data.city,
            zipCode: data.zipCode,
            country: data.country,
            phone: data.phone,
          },
          shippingMethod: data.shippingMethod,
          subtotal,
          shippingCost,
          total: grandTotal,
        }),
      });

      if (!orderRes.ok) {
        const err = await orderRes.json();
        throw new Error(err.error ?? 'Erreur lors de la création de la commande');
      }

      const { orderId: newOrderId } = await orderRes.json();

      // 2. Créer le PaymentIntent Stripe
      const piRes = await fetch('/api/checkout/payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: newOrderId }),
      });

      if (!piRes.ok) {
        const err = await piRes.json();
        throw new Error(err.error ?? 'Erreur Stripe');
      }

      const { clientSecret: secret } = await piRes.json();

      // Vider le panier maintenant que la commande est créée
      clearCart();

      setOrderId(newOrderId);
      setClientSecret(secret);
      setStep('payment');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-28 pb-24 min-h-screen">
      <div className="max-w-screen-xl mx-auto px-6 lg:px-10">
        <div className="mb-12">
          <p className="text-[9px] font-inter tracking-[0.4em] uppercase text-or/60 mb-2">Commande</p>
          <h1 className="font-cormorant text-display-sm text-blanc font-light">
            Finaliser l&apos;achat
          </h1>
        </div>

        {/* Indicateur d'étapes */}
        <div className="flex items-center gap-3 mb-10">
          {[
            { id: 'info', label: '1. Livraison' },
            { id: 'payment', label: '2. Paiement' },
          ].map(({ id, label }) => (
            <div
              key={id}
              className={`font-inter text-xs tracking-[0.2em] uppercase px-4 py-2 border transition-colors ${
                step === id
                  ? 'text-or border-or/30 bg-or/5'
                  : 'text-blanc/30 border-blanc/10'
              }`}
            >
              {label}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
          {/* ── Colonne principale ── */}
          <div className="lg:col-span-3">

            {/* ÉTAPE 1 — Informations livraison */}
            {step === 'info' && (
              <form onSubmit={handleSubmit(onSubmitInfo)} className="space-y-10">
                <section>
                  <h2 className="font-cormorant text-xl text-blanc mb-6">
                    Informations de livraison
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Prénom"
                      error={errors.firstName?.message}
                      autoComplete="given-name"
                      {...register('firstName')}
                    />
                    <Input
                      label="Nom"
                      error={errors.lastName?.message}
                      autoComplete="family-name"
                      {...register('lastName')}
                    />
                    <Input
                      label="Email"
                      type="email"
                      error={errors.email?.message}
                      autoComplete="email"
                      className="sm:col-span-2"
                      {...register('email')}
                    />
                    <Input
                      label="Téléphone"
                      type="tel"
                      error={errors.phone?.message}
                      autoComplete="tel"
                      className="sm:col-span-2"
                      {...register('phone')}
                    />
                    <Input
                      label="Adresse"
                      error={errors.address1?.message}
                      autoComplete="address-line1"
                      className="sm:col-span-2"
                      {...register('address1')}
                    />
                    <Input
                      label="Complément d'adresse (optionnel)"
                      autoComplete="address-line2"
                      className="sm:col-span-2"
                      {...register('address2')}
                    />
                    <Input
                      label="Code postal"
                      error={errors.zipCode?.message}
                      autoComplete="postal-code"
                      {...register('zipCode')}
                    />
                    <Input
                      label="Ville"
                      error={errors.city?.message}
                      autoComplete="address-level2"
                      {...register('city')}
                    />
                  </div>
                </section>

                <section>
                  <h2 className="font-cormorant text-xl text-blanc mb-6">
                    Mode de livraison
                  </h2>
                  <div className="space-y-3">
                    {shippingMethods.map((method) => (
                      <label
                        key={method.id}
                        className={`flex items-center justify-between border p-4 cursor-pointer transition-colors ${
                          selectedShipping === method.id
                            ? 'border-or bg-or/5'
                            : 'border-blanc/10 hover:border-blanc/30'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <input
                            type="radio"
                            value={method.id}
                            className="sr-only"
                            {...register('shippingMethod')}
                          />
                          <div
                            className={`w-4 h-4 border rounded-full flex items-center justify-center flex-shrink-0 ${
                              selectedShipping === method.id ? 'border-or' : 'border-blanc/30'
                            }`}
                          >
                            {selectedShipping === method.id && (
                              <div className="w-2 h-2 bg-or rounded-full" />
                            )}
                          </div>
                          <div>
                            <p className="font-inter text-sm text-blanc">{method.label}</p>
                            <p className="font-inter text-xs text-blanc/40">{method.delay}</p>
                          </div>
                        </div>
                        <span className="font-inter text-sm text-blanc">
                          {subtotal >= 200 ? (
                            <span className="text-or">Offert</span>
                          ) : (
                            formatPrice(method.price)
                          )}
                        </span>
                      </label>
                    ))}
                  </div>
                </section>

                <Button type="submit" size="xl" variant="gold" fullWidth loading={loading}>
                  Continuer vers le paiement
                </Button>
              </form>
            )}

            {/* ÉTAPE 2 — Paiement Stripe */}
            {step === 'payment' && clientSecret && orderId && (
              <section>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-cormorant text-xl text-blanc">Paiement</h2>
                  <button
                    onClick={() => setStep('info')}
                    className="font-inter text-xs text-blanc/30 hover:text-blanc/60 transition-colors"
                  >
                    ← Modifier la livraison
                  </button>
                </div>
                <div className="border border-blanc/10 p-6">
                  <StripeProvider clientSecret={clientSecret}>
                    <PaymentForm orderId={orderId} amount={grandTotal} />
                  </StripeProvider>
                </div>
              </section>
            )}
          </div>

          {/* ── Récapitulatif commande ── */}
          <div className="lg:col-span-2">
            <div className="bg-anthracite/40 border border-blanc/10 p-6 sticky top-28">
              <h2 className="font-cormorant text-lg text-blanc mb-6">Votre commande</h2>
              <div className="space-y-4 mb-6">
                {items.map((item) => (
                  <div key={`${item.productId}-${item.variantId}`} className="flex gap-3">
                    <div className="relative w-14 bg-anthracite flex-shrink-0 overflow-hidden" style={{ height: '4.5rem' }}>
                      <Image
                        src={item.product.image}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                        sizes="56px"
                      />
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-or text-noir text-[9px] rounded-full flex items-center justify-center font-bold">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-inter text-xs text-blanc leading-tight mb-0.5 truncate">
                        {item.product.name}
                      </p>
                      {(item.product.size || item.product.color) && (
                        <p className="font-inter text-[10px] text-blanc/30">
                          {[item.product.size, item.product.color].filter(Boolean).join(' / ')}
                        </p>
                      )}
                    </div>
                    <span className="font-inter text-xs text-blanc flex-shrink-0">
                      {formatPrice(item.product.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-blanc/10 pt-4 space-y-2 mb-6">
                <div className="flex justify-between font-inter text-xs">
                  <span className="text-blanc/50">Sous-total</span>
                  <span className="text-blanc">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between font-inter text-xs">
                  <span className="text-blanc/50">Livraison</span>
                  <span className={shippingCost === 0 ? 'text-or' : 'text-blanc'}>
                    {shippingCost === 0 ? 'Offerte' : formatPrice(shippingCost)}
                  </span>
                </div>
              </div>

              <div className="border-t border-blanc/10 pt-4">
                <div className="flex justify-between items-center">
                  <span className="font-inter text-sm text-blanc/50">Total TTC</span>
                  <span className="font-cormorant text-xl text-blanc">{formatPrice(grandTotal)}</span>
                </div>
              </div>

              <div className="mt-8 space-y-2">
                {[
                  { icon: ShieldCheck, text: 'Paiement sécurisé SSL' },
                  { icon: Truck, text: 'Livraison suivie' },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-2">
                    <Icon size={12} className="text-or/60" />
                    <span className="font-inter text-[10px] text-blanc/30">{text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
