'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

const DEFAULT_COLLECTIONS = [
  {
    name: 'Automne / Hiver',
    slug: 'automne-hiver',
    description: 'Construction textile expérimentale pour la saison froide. Matières qui absorbent la lumière.',
    image: 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=800&q=90',
    year: '2024',
    span: 'lg:col-span-2',
    height: 'h-[480px]',
  },
  {
    name: 'Printemps / Été',
    slug: 'ete',
    description: "Légèreté textile, rigueur de construction. Les silhouettes s'allègent sans perdre leur présence.",
    image: '/onassis.PNG',
    year: '2025',
    span: 'lg:col-span-1',
    height: 'h-[480px]',
  },
  {
    name: 'Signature',
    slug: 'signature',
    description: "Les pièces permanentes de la maison. Rien de superflu, rien d'absent.",
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=90',
    year: 'Permanente',
    span: 'lg:col-span-1',
    height: 'h-[380px]',
  },
  {
    name: 'Édition Limitée',
    slug: 'edition-limitee',
    description: "Pièces en tirage restreint. Des objets à part entière, conçus pour durer au-delà de la saison.",
    image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&q=90',
    year: 'Limitée',
    span: 'lg:col-span-2',
    height: 'h-[380px]',
  },
];

type Props = {
  overline?: string;
  title?: string;
  collectionImages?: Record<string, string>; // slug → image URL
};

export default function CollectionsSection({ overline, title, collectionImages }: Props) {
  const collections = DEFAULT_COLLECTIONS.map(col => ({
    ...col,
    image: collectionImages?.[col.slug] ?? col.image,
  }));

  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section ref={ref} className="py-24 lg:py-32 px-6 lg:px-10 max-w-screen-xl mx-auto">
      <motion.div
        className="flex flex-col items-center text-center mb-16"
        initial={{ opacity: 0, y: 30 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.8 }}
      >
        <p className="text-[9px] font-inter tracking-[0.4em] uppercase text-or mb-4">
          {overline ?? 'Nos Collections'}
        </p>
        <h2 className="font-cormorant text-display-md text-blanc font-light">
          {title ?? 'Formes & matières'}
        </h2>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {collections.map((col, i) => (
          <motion.div
            key={col.slug}
            className={col.span}
            initial={{ opacity: 0, y: 40 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: i * 0.15 }}
          >
            <Link
              href={`/boutique?collection=${col.slug}`}
              className={`group relative block overflow-hidden ${col.height}`}
            >
              <Image
                src={col.image}
                alt={col.name}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-noir/80 via-noir/20 to-transparent" />
              <div className="absolute inset-0 flex flex-col justify-end p-8">
                <p className="text-[9px] font-inter tracking-[0.3em] uppercase text-or/80 mb-2">
                  {col.year}
                </p>
                <h3 className="font-cormorant text-2xl lg:text-3xl text-blanc font-light mb-2">
                  {col.name}
                </h3>
                <p className="font-inter text-xs text-blanc/50 max-w-sm mb-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  {col.description}
                </p>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-inter tracking-[0.25em] uppercase text-blanc group-hover:text-or transition-colors">
                    Explorer
                  </span>
                  <motion.div
                    className="w-8 h-px bg-blanc group-hover:bg-or transition-colors"
                    whileHover={{ scaleX: 1.5 }}
                  />
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
