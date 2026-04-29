import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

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

// ── PUT /api/products/[id] — Modifier un produit (ADMIN) ──────
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const {
      name, slug, description, shortDesc, price, comparePrice,
      sku, material, care, categoryId, collectionId,
      isFeatured, isNew, isActive, tags, images,
    } = body;

    // If images are provided, replace them entirely
    const product = await prisma.$transaction(async (tx) => {
      if (images !== undefined) {
        await tx.productImage.deleteMany({ where: { productId: params.id } });
      }

      return tx.product.update({
        where: { id: params.id },
        data: {
          ...(name !== undefined && { name }),
          ...(slug !== undefined && { slug }),
          ...(description !== undefined && { description }),
          shortDesc: shortDesc !== undefined ? (shortDesc || null) : undefined,
          ...(price !== undefined && { price }),
          comparePrice: comparePrice !== undefined ? (comparePrice || null) : undefined,
          ...(sku !== undefined && { sku }),
          material: material !== undefined ? (material || null) : undefined,
          care: care !== undefined ? (care || null) : undefined,
          ...(categoryId !== undefined && { categoryId }),
          collectionId: collectionId !== undefined ? (collectionId || null) : undefined,
          ...(isFeatured !== undefined && { isFeatured }),
          ...(isNew !== undefined && { isNew }),
          ...(isActive !== undefined && { isActive }),
          ...(tags !== undefined && { tags }),
          ...(images !== undefined && {
            images: {
              create: images.map((img: { url: string; alt: string; position: number }) => ({
                url: img.url,
                alt: img.alt || null,
                position: img.position,
              })),
            },
          }),
        },
        include: { images: true, category: true, collection: true },
      });
    });

    return NextResponse.json(product);
  } catch (err) {
    console.error('[products PUT] error:', err);
    return NextResponse.json({ error: 'Erreur lors de la modification' }, { status: 500 });
  }
}

// ── DELETE /api/products/[id] — Désactiver ou supprimer (ADMIN) ─
// Sans paramètre : désactivation (isActive: false)
// Avec ?force=true : suppression définitive (bloquée si commandes liées)
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }

  const force = req.nextUrl.searchParams.get('force') === 'true';

  try {
    if (force) {
      // Vérifier si le produit est lié à des commandes (historique à conserver)
      const orderItemCount = await prisma.orderItem.count({
        where: { productId: params.id },
      });
      if (orderItemCount > 0) {
        return NextResponse.json(
          { error: `Ce produit est lié à ${orderItemCount} commande(s) et ne peut pas être supprimé définitivement.` },
          { status: 409 }
        );
      }

      // Supprimer les items de panier liés (pas de cascade sur cette relation)
      await prisma.cartItem.deleteMany({ where: { productId: params.id } });

      // Supprimer le produit (cascade: images, variants, inventory, reviews, wishlists)
      await prisma.product.delete({ where: { id: params.id } });
    } else {
      await prisma.product.update({
        where: { id: params.id },
        data: { isActive: false },
      });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[products DELETE] error:', err);
    return NextResponse.json({ error: 'Erreur lors de la suppression' }, { status: 500 });
  }
}

