import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { stripe } from '@/lib/stripe';
import { z } from 'zod';

const bodySchema = z.object({ orderId: z.string().min(1) });

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Connexion requise' }, { status: 401 });
    }

    const parsed = bodySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'orderId manquant' }, { status: 400 });
    }

    const order = await prisma.order.findUnique({
      where: { id: parsed.data.orderId },
      include: { payment: true },
    });

    if (!order || order.userId !== session.user.id) {
      return NextResponse.json({ error: 'Commande introuvable' }, { status: 404 });
    }

    if (order.status !== 'PENDING') {
      return NextResponse.json({ error: 'Cette commande ne peut plus être payée' }, { status: 409 });
    }

    // Idempotence : si un PaymentIntent existe déjà, on le récupère
    if (order.payment?.providerPaymentId) {
      const existing = await stripe.paymentIntents.retrieve(order.payment.providerPaymentId);
      return NextResponse.json({ clientSecret: existing.client_secret });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(Number(order.total) * 100),
      currency: 'eur',
      metadata: {
        orderId: order.id,
        orderNumber: order.orderNumber,
      },
    });

    // Sauvegarde la référence dans Payment
    await prisma.payment.upsert({
      where: { orderId: order.id },
      create: {
        orderId: order.id,
        amount: order.total,
        status: 'PENDING',
        provider: 'stripe',
        providerPaymentId: paymentIntent.id,
      },
      update: {
        providerPaymentId: paymentIntent.id,
      },
    });

    return NextResponse.json({ clientSecret: paymentIntent.client_secret });
  } catch (e) {
    console.error('[payment-intent]', e);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
