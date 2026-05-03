import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { slugify } from '@/lib/utils';

function isAdmin(role: string) {
  return ['ADMIN', 'SUPER_ADMIN'].includes(role);
}

// ─── GET /api/admin/products/[id] — produit complet ───────────────────────────
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || !isAdmin(session.user.role)) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    const product = await prisma.product.findUnique({
      where: { id: params.id },
      include: {
        images: { orderBy: { position: 'asc' } },
        variants: {
          include: {
            size: true,
            color: true,
            inventory: { take: 1 },
          },
        },
        category: true,
        collection: true,
      },
    });

    if (!product) return NextResponse.json({ error: 'Produit introuvable' }, { status: 404 });
    return NextResponse.json({ product });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// ─── Schémas PATCH ────────────────────────────────────────────────────────────

const patchImageSchema = z.object({
  url: z.string().url(),
  alt: z.string().default(''),
  position: z.number().int().min(0),
});

const patchVariantSchema = z.object({
  sizeId: z.string().optional(),
  colorId: z.string().optional(),
  sku: z.string().min(1),
  price: z.number().positive().optional(),
  quantity: z.number().int().min(0).default(0),
});

const patchProductSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().min(10).optional(),
  shortDesc: z.string().optional(),
  price: z.number().positive().optional(),
  comparePrice: z.number().positive().nullable().optional(),
  sku: z.string().min(1).optional(),
  categoryId: z.string().optional(),
  collectionId: z.string().nullable().optional(),
  material: z.string().optional(),
  care: z.string().optional(),
  tags: z.array(z.string()).optional(),
  isActive: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  isNew: z.boolean().optional(),
  images: z.array(patchImageSchema).optional(),
  variants: z.array(patchVariantSchema).optional(),
});

// ─── PATCH /api/admin/products/[id] — modifier ────────────────────────────────
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || !isAdmin(session.user.role)) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    const body = await req.json();
    const parsed = patchProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Données invalides', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { images, variants, name, ...rest } = parsed.data;

    // Recalcule le slug si le nom change
    const slugData = name ? { name, slug: slugify(name) } : {};

    await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id: params.id },
        data: { ...rest, ...slugData },
      });

      // Remplace les images si fournies
      if (images !== undefined) {
        await tx.productImage.deleteMany({ where: { productId: params.id } });
        if (images.length > 0) {
          await tx.productImage.createMany({
            data: images.map((img) => ({ ...img, productId: params.id })),
          });
        }
      }

      // Remplace les variantes si fournies
      if (variants !== undefined) {
        const existingVariants = await tx.productVariant.findMany({
          where: { productId: params.id },
          select: { id: true },
        });
        const variantIds = existingVariants.map((v) => v.id);

        // Supprime inventaires d'abord (pas de cascade automatique)
        await tx.inventory.deleteMany({ where: { variantId: { in: variantIds } } });
        await tx.productVariant.deleteMany({ where: { productId: params.id } });

        for (const v of variants) {
          const variant = await tx.productVariant.create({
            data: {
              productId: params.id,
              sizeId: v.sizeId || null,
              colorId: v.colorId || null,
              sku: v.sku,
              price: v.price ?? null,
            },
          });
          await tx.inventory.create({
            data: {
              productId: params.id,
              variantId: variant.id,
              quantity: v.quantity,
            },
          });
        }
      }
    });

    return NextResponse.json({ success: true });
  } catch (e: unknown) {
    if (e instanceof Error && e.message.includes('Foreign key constraint')) {
      return NextResponse.json(
        { error: 'Ce produit est référencé dans des commandes ou paniers — variantes non modifiables' },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// ─── DELETE /api/admin/products/[id] — désactivation logique ─────────────────
export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || !isAdmin(session.user.role)) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    await prisma.product.update({
      where: { id: params.id },
      data: { isActive: false },
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
