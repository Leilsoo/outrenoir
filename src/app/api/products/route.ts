import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const collection = searchParams.get('collection');
    const color = searchParams.get('color');
    const size = searchParams.get('size');
    const sort = searchParams.get('sort') ?? 'newest';
    const search = searchParams.get('search');
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'));
    const limit = Math.min(48, parseInt(searchParams.get('limit') ?? '12'));
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = { isActive: true };
    if (category) where.category = { slug: category };
    if (collection) where.collection = { slug: collection };
    if (color) where.variants = { some: { color: { name: color } } };
    if (size) where.variants = { some: { size: { name: size } } };
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const orderBy =
      sort === 'price-asc'
        ? { price: 'asc' as const }
        : sort === 'price-desc'
        ? { price: 'desc' as const }
        : { createdAt: 'desc' as const };

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          images: { orderBy: { position: 'asc' }, take: 2 },
          category: true,
          collection: true,
        },
      }),
      prisma.product.count({ where }),
    ]);

    return NextResponse.json({ products, total, pages: Math.ceil(total / limit), page });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// ── POST /api/products — Créer un produit (ADMIN) ──────────────
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const {
      name, slug, description, shortDesc, price, comparePrice,
      sku, material, care, categoryId, collectionId,
      isFeatured, isNew, tags, images,
    } = body;

    if (!name || !slug || !description || !price || !sku || !categoryId) {
      return NextResponse.json({ error: 'Champs obligatoires manquants (nom, slug, description, prix, SKU, catégorie)' }, { status: 400 });
    }

    const [existingSlug, existingSku] = await Promise.all([
      prisma.product.findUnique({ where: { slug } }),
      prisma.product.findUnique({ where: { sku } }),
    ]);
    if (existingSlug) return NextResponse.json({ error: 'Ce slug est déjà utilisé' }, { status: 409 });
    if (existingSku) return NextResponse.json({ error: 'Ce SKU est déjà utilisé' }, { status: 409 });

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        description,
        shortDesc: shortDesc || null,
        price,
        comparePrice: comparePrice || null,
        sku,
        material: material || null,
        care: care || null,
        categoryId,
        collectionId: collectionId || null,
        isFeatured: !!isFeatured,
        isNew: !!isNew,
        tags: tags ?? [],
        images: {
          create: (images ?? []).map((img: { url: string; alt: string; position: number }) => ({
            url: img.url,
            alt: img.alt || null,
            position: img.position,
          })),
        },
      },
      include: { images: true, category: true, collection: true },
    });

    return NextResponse.json(product, { status: 201 });
  } catch (err) {
    console.error('[products POST] error:', err);
    return NextResponse.json({ error: 'Erreur lors de la création' }, { status: 500 });
  }
}

