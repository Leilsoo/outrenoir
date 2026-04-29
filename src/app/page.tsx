import { Suspense } from 'react';
import { prisma } from '@/lib/prisma';
import HeroSection from '@/components/home/HeroSection';
import CollectionsSection from '@/components/home/CollectionsSection';
import FeaturedProducts from '@/components/home/FeaturedProducts';
import type { ProductCardProps } from '@/types';
import type { HeroContent } from '@/components/home/HeroSection';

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

async function getSiteContent(): Promise<Record<string, string>> {
  try {
    const items = await prisma.siteContent.findMany();
    const content: Record<string, string> = {};
    for (const item of items) {
      content[item.key] = item.value;
    }
    return content;
  } catch {
    return {};
  }
}

export default async function HomePage() {
  const [featured, cms] = await Promise.all([
    getFeaturedProducts(),
    getSiteContent(),
  ]);

  const heroContent: Partial<HeroContent> = {
    image: cms['hero.image'],
    overline: cms['hero.overline'],
    titleLine1: cms['hero.title_line1'],
    titleLine2: cms['hero.title_line2'],
    subtitle: cms['hero.subtitle'],
    ctaPrimaryLabel: cms['hero.cta_primary_label'],
    ctaPrimaryHref: cms['hero.cta_primary_href'],
    ctaSecondaryLabel: cms['hero.cta_secondary_label'],
    ctaSecondaryHref: cms['hero.cta_secondary_href'],
    credit: cms['hero.credit'],
  };

  const collectionImages: Record<string, string> = {
    'automne-hiver': cms['collections.image_automne_hiver'] ?? '',
    'ete': cms['collections.image_ete'] ?? '',
    'signature': cms['collections.image_signature'] ?? '',
    'edition-limitee': cms['collections.image_edition_limitee'] ?? '',
  };
  // Remove empty entries (keep component defaults)
  for (const k of Object.keys(collectionImages)) {
    if (!collectionImages[k]) delete collectionImages[k];
  }

  return (
    <>
      <HeroSection content={heroContent} />
      <CollectionsSection
        overline={cms['collections.overline']}
        title={cms['collections.title']}
        collectionImages={Object.keys(collectionImages).length ? collectionImages : undefined}
      />
      <FeaturedProducts products={featured} />

      <section className="py-24 lg:py-32 px-6 text-center bg-noir">
        <div className="max-w-2xl mx-auto">
          <p className="text-[9px] font-inter tracking-[0.5em] uppercase text-or/60 mb-8">
            {cms['manifeste.overline'] ?? 'Manifeste'}
          </p>
          <blockquote className="font-cormorant text-display-sm text-blanc font-light italic leading-relaxed mb-8">
            &ldquo;{cms['manifeste.quote'] ?? "Le noir n'est pas une absence. C'est une présence active — une matière de lumière qui change selon la surface, la coupe, l'angle du corps qui le porte."}&rdquo;
          </blockquote>
          <div className="divider-or mb-8" />
          <p className="font-inter text-xs text-blanc/30 tracking-[0.2em] uppercase">
            {cms['manifeste.author'] ?? 'OUTRENOIR — Paris, 2023'}
          </p>
        </div>
      </section>
    </>
  );
}

