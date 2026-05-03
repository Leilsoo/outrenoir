import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import ProductForm, { type ReferenceData, type ProductData } from '@/components/admin/ProductForm';

type Props = { params: { id: string } };

export default async function ModifierProduitPage({ params }: Props) {
  const [product, categories, collections, sizes, colors] = await Promise.all([
    prisma.product.findUnique({
      where: { id: params.id },
      include: {
        images: { orderBy: { position: 'asc' } },
        variants: {
          include: {
            inventory: { take: 1 },
          },
        },
      },
    }),
    prisma.category.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } }),
    prisma.collection.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
      select: { id: true, name: true },
    }),
    prisma.size.findMany({ orderBy: { order: 'asc' }, select: { id: true, name: true, label: true } }),
    prisma.color.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, label: true, hex: true },
    }),
  ]);

  if (!product) notFound();

  // Serialize — strip Date/Decimal before passing to Client Component
  const productData: ProductData = {
    id: product.id,
    name: product.name,
    description: product.description,
    shortDesc: product.shortDesc ?? '',
    price: Number(product.price),
    comparePrice: product.comparePrice ? Number(product.comparePrice) : null,
    sku: product.sku,
    categoryId: product.categoryId ?? '',
    collectionId: product.collectionId ?? null,
    material: product.material ?? '',
    care: product.care ?? '',
    tags: product.tags,
    isActive: product.isActive,
    isFeatured: product.isFeatured,
    isNew: product.isNew,
    images: product.images.map((img) => ({
      url: img.url,
      alt: img.alt ?? '',
      position: img.position,
    })),
    variants: product.variants.map((v) => ({
      sizeId: v.sizeId ?? null,
      colorId: v.colorId ?? null,
      sku: v.sku,
      price: v.price ? Number(v.price) : null,
      quantity: v.inventory[0]?.quantity ?? 0,
    })),
  };

  const refData: ReferenceData = { categories, collections, sizes, colors };

  return (
    <div>
      <div className="flex items-center justify-between mb-10">
        <div>
          <p className="font-inter text-[9px] uppercase tracking-[0.4em] text-or/60 mb-1">
            <Link href="/admin/produits" className="hover:text-or transition-colors">
              Produits
            </Link>{' '}
            / Modifier
          </p>
          <h1 className="font-cormorant text-display-sm text-blanc font-light">{product.name}</h1>
          <p className="font-inter text-[10px] text-blanc/30 font-mono mt-1">{product.sku}</p>
        </div>
      </div>

      <ProductForm refData={refData} product={productData} />
    </div>
  );
}
