import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { prisma } from '@/lib/prisma';
import type Stripe from 'stripe';

// Ne jamais mettre en cache — le webhook doit toujours être dynamique
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get('stripe-signature');

  if (!sig) {
    return NextResponse.json({ error: 'Signature manquante' }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err) {
    console.error('[webhook] Signature invalide:', err);
    // Toujours retourner 200 pour éviter les réessais Stripe sur des erreurs de signature
    return NextResponse.json({ received: true });
  }

  try {
    switch (event.type) {
      case 'payment_intent.succeeded': {
        const pi = event.data.object as Stripe.PaymentIntent;
        const orderId = pi.metadata?.orderId;
        if (!orderId) break;

        await prisma.$transaction([
          prisma.payment.updateMany({
            where: { orderId },
            data: { status: 'SUCCEEDED' },
          }),
          prisma.order.update({
            where: { id: orderId },
            data: { status: 'CONFIRMED' },
          }),
        ]);

        // TODO: envoyer l'email de confirmation (Bloc 3 — Resend)
        break;
      }

      case 'payment_intent.payment_failed': {
        const pi = event.data.object as Stripe.PaymentIntent;
        const orderId = pi.metadata?.orderId;
        if (!orderId) break;

        await prisma.$transaction([
          prisma.payment.updateMany({
            where: { orderId },
            data: { status: 'FAILED' },
          }),
          // La commande reste PENDING pour permettre une nouvelle tentative
          prisma.order.update({
            where: { id: orderId },
            data: { status: 'PENDING' },
          }),
        ]);

        console.error('[webhook] Paiement échoué pour la commande', orderId, pi.last_payment_error?.message);
        break;
      }

      case 'charge.refunded': {
        const charge = event.data.object as Stripe.Charge;
        const piId = typeof charge.payment_intent === 'string' ? charge.payment_intent : charge.payment_intent?.id;
        if (!piId) break;

        // Retrouve la commande via l'ID du PaymentIntent stocké dans Payment
        const payment = await prisma.payment.findFirst({
          where: { providerPaymentId: piId },
          select: { orderId: true },
        });
        if (!payment) break;

        await prisma.$transaction([
          prisma.payment.updateMany({
            where: { orderId: payment.orderId },
            data: { status: 'REFUNDED' },
          }),
          prisma.order.update({
            where: { id: payment.orderId },
            data: { status: 'REFUNDED' },
          }),
        ]);
        break;
      }
    }
  } catch (err) {
    console.error('[webhook] Erreur traitement événement', event.type, err);
  }

  // Toujours répondre 200 — Stripe réessaie si on retourne une autre erreur
  return NextResponse.json({ received: true });
}
