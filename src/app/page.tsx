import { Suspense } from 'react';
import { prisma } from '@/lib/prisma';
import HeroSection from '@/components/home/HeroSection';
import CollectionsSection from '@/components/home/CollectionsSection';
import FeaturedProducts from '@/components/home/FeaturedProducts';
import type { ProductCardProps } from '@/types';

async function getFeaturedProducts(): Promise<ProductCardProps[]> {
  const products = await prisma.product.findMany({
    where: { isActive: true, isFeatured: true },
    take: 8,
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      slug: true,
      price: true,
      comparePrice: true,
      isNew: true,
      isFeatured: true,
      images: {
        orderBy: { position: 'asc' },
        select: { id: true, url: true, alt: true, position: true },
      },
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

export default async function HomePage() {
  const featured = await getFeaturedProducts();

  return (
    <>
      <HeroSection />
      <CollectionsSection />
      <FeaturedProducts products={featured} />

      {/* Brand statement */}
      <section className="py-24 lg:py-32 px-6 text-center bg-noir">
        <div className="max-w-2xl mx-auto">
          <p className="text-[9px] font-inter tracking-[0.5em] uppercase text-or/60 mb-8">
            Notre philosophie
          </p>
          <blockquote className="font-cormorant text-display-sm text-blanc font-light italic leading-relaxed mb-8">
            &ldquo;Le luxe n&apos;est pas une question de prix, mais de profondeur — chaque pièce est conçue pour exister au-delà de son époque.&rdquo;
          </blockquote>
          <div className="divider-or mb-8" />
          <p className="font-inter text-xs text-blanc/30 tracking-[0.2em] uppercase">
            Maison OUTRENOIR — Paris
          </p>
        </div>
      </section>
    </>
  );
}
