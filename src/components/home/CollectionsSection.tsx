'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { getField } from '@/lib/utils';

type SectionFieldData = { key: string; value: string };
type SectionData = { fields: SectionFieldData[] };

interface CollectionsSectionProps {
  data?: SectionData;
}

const FALLBACK_COLLECTIONS = [
  {
    name: 'Automne / Hiver',
    subtitle: '2024',
    url: '/boutique?collection=automne-hiver',
    image: 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=800&q=90',
    description: 'Matières nobles, coupes architecturales, profondeur chromatique.',
    span: 'lg:col-span-2',
    height: 'h-[500px]',
  },
  {
    name: 'Signature',
    subtitle: 'Permanente',
    url: '/boutique?collection=signature',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=90',
    description: 'Silhouettes intemporelles qui transcendent les saisons.',
    span: 'lg:col-span-1',
    height: 'h-[500px]',
  },
  {
    name: 'Édition Limitée',
    subtitle: 'Limitée',
    url: '/boutique?collection=edition-limitee',
    image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&q=90',
    description: "Pièces exclusives en tirage limité pour ceux qui refusent l'ordinaire.",
    span: 'lg:col-span-3',
    height: 'h-[400px]',
  },
];

const LAYOUT = [
  { span: 'lg:col-span-2', height: 'h-[500px]' },
  { span: 'lg:col-span-1', height: 'h-[500px]' },
  { span: 'lg:col-span-3', height: 'h-[400px]' },
];

export default function CollectionsSection({ data }: CollectionsSectionProps = {}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });

  const fields = data?.fields ?? [];
  const hasData = fields.length > 0;

  const sectionTitle = hasData ? getField(fields, 'title', 'Nos Collections') : 'Nos Collections';

  const collections = hasData
    ? [
        {
          name: getField(fields, 'col1Title', FALLBACK_COLLECTIONS[0].name),
          subtitle: getField(fields, 'col1Subtitle', FALLBACK_COLLECTIONS[0].subtitle),
          url: getField(fields, 'col1Url', FALLBACK_COLLECTIONS[0].url),
          image: getField(fields, 'col1ImageUrl', '') || FALLBACK_COLLECTIONS[0].image,
          description: FALLBACK_COLLECTIONS[0].description,
          ...LAYOUT[0],
        },
        {
          name: getField(fields, 'col2Title', FALLBACK_COLLECTIONS[1].name),
          subtitle: getField(fields, 'col2Subtitle', FALLBACK_COLLECTIONS[1].subtitle),
          url: getField(fields, 'col2Url', FALLBACK_COLLECTIONS[1].url),
          image: getField(fields, 'col2ImageUrl', '') || FALLBACK_COLLECTIONS[1].image,
          description: FALLBACK_COLLECTIONS[1].description,
          ...LAYOUT[1],
        },
        {
          name: getField(fields, 'col3Title', FALLBACK_COLLECTIONS[2].name),
          subtitle: getField(fields, 'col3Subtitle', FALLBACK_COLLECTIONS[2].subtitle),
          url: getField(fields, 'col3Url', FALLBACK_COLLECTIONS[2].url),
          image: getField(fields, 'col3ImageUrl', '') || FALLBACK_COLLECTIONS[2].image,
          description: FALLBACK_COLLECTIONS[2].description,
          ...LAYOUT[2],
        },
      ]
    : FALLBACK_COLLECTIONS.map((c, i) => ({ ...c, ...LAYOUT[i] }));

  return (
    <section ref={ref} className="py-24 lg:py-32 px-6 lg:px-10 max-w-screen-xl mx-auto">
      <motion.div
        className="flex flex-col items-center text-center mb-16"
        initial={{ opacity: 0, y: 30 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.8 }}
      >
        <p className="text-[9px] font-inter tracking-[0.4em] uppercase text-or mb-4">
          Nos Collections
        </p>
        <h2 className="font-cormorant text-display-md text-blanc font-light">{sectionTitle}</h2>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {collections.map((col, i) => (
          <motion.div
            key={col.url}
            className={col.span}
            initial={{ opacity: 0, y: 40 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: i * 0.15 }}
          >
            <Link
              href={col.url}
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
                  {col.subtitle}
                </p>
                <h3 className="font-cormorant text-2xl lg:text-3xl text-blanc font-light mb-2">
                  {col.name}
                </h3>
                <p className="font-inter text-xs text-blanc/50 max-w-sm mb-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  {col.description}
                </p>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-inter tracking-[0.25em] uppercase text-blanc group-hover:text-or transition-colors">
                    Découvrir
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
