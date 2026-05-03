import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/orders/[id] — commande d'un client connecté
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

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
        payment: { select: { status: true, provider: true } },
        shippingAddress: true,
      },
    });

    // 404 if not found OR belongs to a different user (security)
    if (!order || order.userId !== session.user.id) {
      return NextResponse.json({ error: 'Commande introuvable' }, { status: 404 });
    }

    return NextResponse.json({ order });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
