import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import ProductGallery from '@/components/product/ProductGallery';
import ProductInfo from '@/components/product/ProductInfo';
import ProductCard from '@/components/shop/ProductCard';
import type { Product, ProductCardProps } from '@/types';

interface PageProps {
  params: { slug: string };
}

async function getProduct(slug: string): Promise<Product | null> {
  const product = await prisma.product.findUnique({
    where: { slug, isActive: true },
    include: {
      images: { orderBy: { position: 'asc' } },
      category: true,
      collection: true,
      variants: {
        include: {
          size: true,
          color: true,
          inventory: true,
        },
      },
    },
  });

  if (!product) return null;

  return {
    ...product,
    price: Number(product.price),
    comparePrice: product.comparePrice ? Number(product.comparePrice) : null,
    variants: product.variants.map((v) => ({
      ...v,
      price: v.price ? Number(v.price) : null,
    })),
  } as Product;
}

async function getRelatedProducts(categoryId: string, currentId: string): Promise<ProductCardProps[]> {
  const products = await prisma.product.findMany({
    where: { categoryId, isActive: true, NOT: { id: currentId } },
    take: 4,
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      slug: true,
      price: true,
      comparePrice: true,
      isNew: true,
      isFeatured: true,
      images: { orderBy: { position: 'asc' }, take: 2, select: { id: true, url: true, alt: true, position: true } },
      category: { select: { id: true, name: true, slug: true } },
      collection: { select: { id: true, name: true, slug: true } },
    },
  });

  return products.map((p) => ({
    ...p,
    price: Number(p.price),
    comparePrice: p.comparePrice ? Number(p.comparePrice) : null,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const product = await prisma.product.findUnique({
    where: { slug: params.slug },
    select: { name: true, shortDesc: true, images: { take: 1 } },
  });

  if (!product) return { title: 'Produit introuvable' };

  return {
    title: product.name,
    description: product.shortDesc ?? `Découvrez ${product.name} sur OUTRENOIR.`,
    openGraph: {
      images: product.images[0] ? [{ url: product.images[0].url }] : [],
    },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const [product, related] = await Promise.all([
    getProduct(params.slug),
    prisma.product.findUnique({ where: { slug: params.slug }, select: { categoryId: true, id: true } }).then(
      (p) => p ? getRelatedProducts(p.categoryId, p.id) : []
    ),
  ]);

  if (!product) notFound();

  return (
    <div className="pt-20 pb-24 min-h-screen">
      {/* Breadcrumb */}
      <div className="max-w-screen-xl mx-auto px-6 lg:px-10 py-6">
        <nav className="flex items-center gap-2 font-inter text-xs text-blanc/30">
          <a href="/" className="hover:text-blanc transition-colors">Accueil</a>
          <span>/</span>
          <a href="/boutique" className="hover:text-blanc transition-colors">Boutique</a>
          <span>/</span>
          <a href={`/boutique?category=${product.category.slug}`} className="hover:text-blanc transition-colors">
            {product.category.name}
          </a>
          <span>/</span>
          <span className="text-blanc/50">{product.name}</span>
        </nav>
      </div>

      {/* Product layout */}
      <div className="max-w-screen-xl mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
          <ProductGallery images={product.images} productName={product.name} />
          <div className="lg:sticky lg:top-28 lg:self-start">
            <ProductInfo product={product} />
          </div>
        </div>

        {/* Description */}
        <div className="mt-20 max-w-2xl">
          <p className="text-[9px] font-inter tracking-[0.4em] uppercase text-blanc/30 mb-4">
            Description
          </p>
          <p className="font-inter text-sm text-blanc/60 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Related products */}
        {related.length > 0 && (
          <div className="mt-24">
            <div className="flex items-center gap-8 mb-10">
              <p className="text-[9px] font-inter tracking-[0.4em] uppercase text-blanc/30">
                Vous aimerez aussi
              </p>
              <div className="flex-1 h-px bg-blanc/5" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
