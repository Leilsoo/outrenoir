import type { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import ProductCard from '@/components/shop/ProductCard';
import ProductFilters from '@/components/shop/ProductFilters';
import type { ProductCardProps } from '@/types';

export const metadata: Metadata = {
  title: 'Boutique',
  description: 'Toute la collection OUTRENOIR — hauts, bas, outerwear, accessoires. Construction textile expérimentale. Direction créative Aristote Luciani.',
};

interface PageProps {
  searchParams: {
    category?: string;
    collection?: string;
    color?: string;
    size?: string;
    sort?: string;
    search?: string;
    page?: string;
  };
}

async function getProducts(params: PageProps['searchParams']) {
  const { category, collection, color, size, sort, search, page } = params;
  const currentPage = Math.max(1, parseInt(page ?? '1'));
  const limit = 12;
  const skip = (currentPage - 1) * limit;

  const where: Record<string, unknown> = { isActive: true };

  if (category) where.category = { slug: category };
  if (collection) where.collection = { slug: collection };
  if (color) {
    where.variants = { some: { color: { name: color } } };
  }
  if (size) {
    where.variants = {
      ...(where.variants as object | undefined),
      some: { ...(((where.variants as { some?: object })?.some) ?? {}), size: { name: size } },
    };
  }
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
      { tags: { has: search.toLowerCase() } },
    ];
  }

  const orderBy: Record<string, unknown> =
    sort === 'price-asc'
      ? { price: 'asc' }
      : sort === 'price-desc'
      ? { price: 'desc' }
      : sort === 'popular'
      ? { createdAt: 'desc' }
      : { createdAt: 'desc' };

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip,
      take: limit,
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
    }),
    prisma.product.count({ where }),
  ]);

  return {
    products: products.map((p) => ({
      ...p,
      price: Number(p.price),
      comparePrice: p.comparePrice ? Number(p.comparePrice) : null,
    })) as ProductCardProps[],
    total,
    pages: Math.ceil(total / limit),
    currentPage,
  };
}

async function getFilters() {
  const [categories, collections, colors, sizes] = await Promise.all([
    prisma.category.findMany({ select: { slug: true, name: true }, orderBy: { name: 'asc' } }),
    prisma.collection.findMany({ where: { isActive: true }, select: { slug: true, name: true } }),
    prisma.color.findMany({ select: { name: true, label: true, hex: true }, orderBy: { name: 'asc' } }),
    prisma.size.findMany({ select: { name: true, label: true }, orderBy: { order: 'asc' } }),
  ]);
  return { categories, collections, colors, sizes };
}

export default async function BoutiquePage({ searchParams }: PageProps) {
  const [{ products, total, pages, currentPage }, filters] = await Promise.all([
    getProducts(searchParams),
    getFilters(),
  ]);

  const activeFilter = searchParams.category || searchParams.collection || searchParams.search;
  const pageTitle = searchParams.search
    ? `Résultats pour "${searchParams.search}"`
    : searchParams.collection
    ? filters.collections.find((c) => c.slug === searchParams.collection)?.name ?? 'Collection'
    : searchParams.category
    ? filters.categories.find((c) => c.slug === searchParams.category)?.name ?? 'Catégorie'
    : 'Boutique';

  return (
    <div className="pt-28 pb-24 min-h-screen">
      {/* Page header */}
      <div className="max-w-screen-xl mx-auto px-6 lg:px-10 mb-12">
        <p className="text-[9px] font-inter tracking-[0.4em] uppercase text-or/60 mb-2">
          {activeFilter ? 'Résultats' : 'Collection Complète'}
        </p>
        <h1 className="font-cormorant text-display-md text-blanc font-light">
          {pageTitle}
        </h1>
        <p className="font-inter text-xs text-blanc/30 mt-2">
          {total} produit{total !== 1 ? 's' : ''}
        </p>
      </div>

      <div className="max-w-screen-xl mx-auto px-6 lg:px-10">
        <div className="flex gap-12">
          {/* Filters */}
          <ProductFilters
            categories={filters.categories}
            collections={filters.collections}
            colors={filters.colors}
            sizes={filters.sizes}
            total={total}
          />

          {/* Products grid */}
          <div className="flex-1 min-w-0">
            {products.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 mb-12">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Pagination */}
                {pages > 1 && (
                  <div className="flex items-center justify-center gap-2">
                    {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                      <a
                        key={p}
                        href={`?${new URLSearchParams({ ...searchParams, page: String(p) })}`}
                        className={`w-9 h-9 flex items-center justify-center font-inter text-xs border transition-colors ${
                          p === currentPage
                            ? 'border-or text-or bg-or/10'
                            : 'border-blanc/20 text-blanc/50 hover:border-blanc hover:text-blanc'
                        }`}
                      >
                        {p}
                      </a>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-32 text-center">
                <p className="font-cormorant text-2xl text-blanc/30 mb-3">
                  Aucun produit trouvé
                </p>
                <p className="font-inter text-sm text-blanc/20">
                  Essayez d&apos;autres filtres ou parcourez toute la collection.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
