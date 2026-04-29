import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import ProductForm from '@/components/admin/ProductForm';
import DeleteProductButton from '@/components/admin/DeleteProductButton';

export const metadata: Metadata = { title: 'Modifier un produit — Admin OUTRENOIR' };

interface PageProps {
  params: { id: string };
}

export default async function AdminEditerProduitPage({ params }: PageProps) {
  const product = await prisma.product.findUnique({
    where: { id: params.id },
    include: {
      images: { orderBy: { position: 'asc' } },
      category: true,
      collection: true,
    },
  });

  if (!product) notFound();

  const [categories, collections] = await Promise.all([
    prisma.category.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } }),
    prisma.collection.findMany({
      where: { isActive: true },
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    }),
  ]);

  const initialData = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    shortDesc: product.shortDesc,
    price: Number(product.price),
    comparePrice: product.comparePrice ? Number(product.comparePrice) : null,
    sku: product.sku,
    material: product.material,
    care: product.care,
    categoryId: product.categoryId,
    collectionId: product.collectionId,
    isFeatured: product.isFeatured,
    isNew: product.isNew,
    isActive: product.isActive,
    tags: product.tags,
    images: product.images.map(img => ({
      url: img.url,
      alt: img.alt,
      position: img.position,
    })),
  };

  return (
    <div>
      <div className="mb-10">
        <p className="font-inter text-[9px] uppercase tracking-[0.4em] text-or/60 mb-1">
          Catalogue — Édition
        </p>
        <h1 className="font-cormorant text-display-sm text-blanc font-light">
          {product.name}
        </h1>
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-4">
            <p className="font-inter text-xs text-blanc/30">
              SKU : {product.sku}
            </p>
            <span className={`font-inter text-[9px] uppercase tracking-[0.2em] px-2 py-0.5 ${product.isActive ? 'bg-emerald-900/40 text-emerald-400' : 'bg-anthracite text-blanc/20'}`}>
              {product.isActive ? 'Actif' : 'Inactif'}
            </span>
          </div>
          <DeleteProductButton productId={product.id} productName={product.name} variant="button" />
        </div>
      </div>

      <ProductForm
        categories={categories}
        collections={collections}
        initialData={initialData}
      />
    </div>
  );
}
