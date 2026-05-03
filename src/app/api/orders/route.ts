import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { generateOrderNumber } from '@/lib/utils';
import { z } from 'zod';

const itemSchema = z.object({
  productId: z.string(),
  variantId: z.string().nullable(),
  quantity: z.number().min(1),
  product: z.object({
    name: z.string(),
    price: z.number(),
    image: z.string(),
    size: z.string().nullable().optional(),
    color: z.string().nullable().optional(),
    slug: z.string(),
  }),
});

const orderSchema = z.object({
  items: z.array(itemSchema).min(1),
  shippingAddress: z.object({
    firstName: z.string(),
    lastName: z.string(),
    address1: z.string(),
    address2: z.string().optional(),
    city: z.string(),
    zipCode: z.string(),
    country: z.string(),
    phone: z.string().optional(),
  }),
  shippingMethod: z.string(),
  subtotal: z.number(),
  shippingCost: z.number(),
  total: z.number(),
});

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

    const orders = await prisma.order.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        items: { include: { product: { select: { name: true, images: { take: 1 } } } } },
      },
    });

    return NextResponse.json(orders);
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Connexion requise pour passer commande' }, { status: 401 });
    }
    const body = await req.json();

    const parsed = orderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Données invalides' }, { status: 400 });
    }

    const { items, shippingAddress, shippingCost, total } = parsed.data;

    const orderNumber = generateOrderNumber();

    // Create address first to get its ID
    const address = await prisma.address.create({
      data: {
        userId: session.user.id,
        firstName: shippingAddress.firstName,
        lastName: shippingAddress.lastName,
        address1: shippingAddress.address1,
        address2: shippingAddress.address2,
        city: shippingAddress.city,
        zipCode: shippingAddress.zipCode,
        country: shippingAddress.country,
        phone: shippingAddress.phone,
        isDefault: false,
      },
    });

    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: session.user.id,
        status: 'PENDING',
        subtotal: items.reduce((s, i) => s + i.product.price * i.quantity, 0),
        shippingCost,
        total,
        shippingMethod: parsed.data.shippingMethod,
        shippingAddressId: address.id,
        items: {
          create: items.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            quantity: item.quantity,
            unitPrice: item.product.price,
            total: item.product.price * item.quantity,
            productName: item.product.name,
            variantInfo: [item.product.size, item.product.color].filter(Boolean).join(' / ') || null,
          })),
        },
      },
    });

    return NextResponse.json({ orderId: order.id, orderNumber: order.orderNumber }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Erreur lors de la création de la commande' }, { status: 500 });
  }
}
