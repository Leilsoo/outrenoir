import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const product = await prisma.product.findFirst({
      where: { OR: [{ id: params.id }, { slug: params.id }], isActive: true },
      include: {
        images: { orderBy: { position: 'asc' } },
        category: true,
        collection: true,
        variants: { include: { size: true, color: true, inventory: true } },
      },
    });

    if (!product) return NextResponse.json({ error: 'Produit introuvable' }, { status: 404 });

    return NextResponse.json(product);
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
