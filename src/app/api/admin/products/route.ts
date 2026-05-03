import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { slugify } from '@/lib/utils';

function isAdmin(role: string) {
  return ['ADMIN', 'SUPER_ADMIN'].includes(role);
}

// ─── GET /api/admin/products — liste paginée ──────────────────────────────────
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || !isAdmin(session.user.role)) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'));
    const limit = 20;
    const filter = searchParams.get('filter');

    const where =
      filter === 'active' ? { isActive: true }
      : filter === 'inactive' ? { isActive: false }
      : {};

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          images: { where: { position: 0 }, take: 1 },
          category: { select: { name: true } },
          collection: { select: { name: true } },
          inventory: { select: { quantity: true, reserved: true } },
        },
      }),
      prisma.product.count({ where }),
    ]);

    return NextResponse.json({ products, total, pages: Math.ceil(total / limit) });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// ─── Schémas Zod ──────────────────────────────────────────────────────────────

const imageSchema = z.object({
  url: z.string().url(),
  alt: z.string().default(''),
  position: z.number().int().min(0),
});

const variantSchema = z.object({
  sizeId: z.string().optional(),
  colorId: z.string().optional(),
  sku: z.string().min(1),
  price: z.number().positive().optional(),
  quantity: z.number().int().min(0).default(0),
});

const createProductSchema = z.object({
  name: z.string().min(2),
  description: z.string().min(10),
  shortDesc: z.string().optional(),
  price: z.number().positive(),
  comparePrice: z.number().positive().optional(),
  sku: z.string().min(1),
  categoryId: z.string().min(1),
  collectionId: z.string().optional(),
  material: z.string().optional(),
  care: z.string().optional(),
  tags: z.array(z.string()).default([]),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  isNew: z.boolean().default(false),
  images: z.array(imageSchema).default([]),
  variants: z.array(variantSchema).default([]),
});

// ─── POST /api/admin/products — créer un produit ──────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || !isAdmin(session.user.role)) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    const body = await req.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Données invalides', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { images, variants, ...productData } = parsed.data;
    const slug = slugify(productData.name);

    // Vérification unicité slug et SKU
    const [existingSlug, existingSku] = await Promise.all([
      prisma.product.findUnique({ where: { slug } }),
      prisma.product.findUnique({ where: { sku: productData.sku } }),
    ]);
    if (existingSlug) {
      return NextResponse.json({ error: 'Un produit avec ce nom existe déjà' }, { status: 409 });
    }
    if (existingSku) {
      return NextResponse.json({ error: 'Ce SKU produit est déjà utilisé' }, { status: 409 });
    }

    const product = await prisma.$transaction(async (tx) => {
      const p = await tx.product.create({
        data: {
          ...productData,
          slug,
          images: {
            create: images.map((img) => ({
              url: img.url,
              alt: img.alt,
              position: img.position,
            })),
          },
        },
      });

      for (const v of variants) {
        const variant = await tx.productVariant.create({
          data: {
            productId: p.id,
            sizeId: v.sizeId || null,
            colorId: v.colorId || null,
            sku: v.sku,
            price: v.price ?? null,
          },
        });
        await tx.inventory.create({
          data: {
            productId: p.id,
            variantId: variant.id,
            quantity: v.quantity,
          },
        });
      }

      return p;
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (e: unknown) {
    // Violation contrainte unique sur SKU variante
    if (e instanceof Error && e.message.includes('Unique constraint')) {
      return NextResponse.json({ error: 'SKU en double — vérifiez les variantes' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
