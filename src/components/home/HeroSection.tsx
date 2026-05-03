'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import Button from '@/components/ui/Button';
import { getField } from '@/lib/utils';

type SectionFieldData = { key: string; value: string };
type SectionData = { fields: SectionFieldData[] };

interface HeroSectionProps {
  data?: SectionData;
}

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1920&q=90';

export default function HeroSection({ data }: HeroSectionProps = {}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], ['0%', '25%']);
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);

  const fields = data?.fields ?? [];
  const rawTitle = getField(fields, 'title', "L'Élégance\nAbsolue");
  const description = getField(
    fields,
    'subtitle',
    'Des pièces conçues pour transcender le temps. La maison OUTRENOIR.'
  );
  const ctaText = getField(fields, 'ctaText', 'Découvrir la Collection');
  const ctaUrl = getField(fields, 'ctaUrl', '/boutique');
  const imageUrl = getField(fields, 'imageUrl', FALLBACK_IMAGE) || FALLBACK_IMAGE;

  // Titre sur deux lignes : la seconde s'affiche en italique doré
  const titleLines = rawTitle.split('\n');
  const titleMain = titleLines[0] ?? rawTitle;
  const titleAccent = titleLines[1] ?? '';

  return (
    <section
      ref={ref}
      className="relative h-screen min-h-[700px] flex items-center justify-center overflow-hidden"
    >
      {/* Background image with parallax */}
      <motion.div className="absolute inset-0 z-0" style={{ y, scale }}>
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${imageUrl})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-noir/60 via-noir/20 to-noir/80" />
      </motion.div>

      {/* Content */}
      <motion.div
        className="relative z-10 text-center max-w-4xl mx-auto px-6"
        style={{ opacity }}
      >
        <motion.p
          className="text-[10px] font-inter tracking-[0.5em] uppercase text-or mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          Collection Automne / Hiver 2024
        </motion.p>

        <motion.h1
          className="font-cormorant text-display-xl text-blanc leading-none mb-8 font-light"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5 }}
        >
          {titleMain}
          {titleAccent && (
            <>
              <br />
              <span className="italic text-or">{titleAccent}</span>
            </>
          )}
        </motion.h1>

        <motion.p
          className="font-inter text-sm text-blanc/60 tracking-[0.15em] mb-12 max-w-md mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
        >
          {description}
        </motion.p>

        <motion.div
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1 }}
        >
          <Button size="xl" variant="gold">
            <Link href={ctaUrl}>{ctaText}</Link>
          </Button>
          <Button size="xl" variant="outline">
            <Link href="/boutique?collection=signature">Collection Signature</Link>
          </Button>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-3"
        style={{ opacity }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.8 }}
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ArrowDown size={16} className="text-blanc/30" />
        </motion.div>
        <div className="w-px h-12 bg-gradient-to-b from-blanc/30 to-transparent" />
      </motion.div>

      {/* Decorative vertical text */}
      <div className="absolute left-8 top-1/2 -translate-y-1/2 z-10 hidden lg:block">
        <p
          className="text-[9px] font-inter tracking-[0.4em] uppercase text-blanc/20"
          style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
        >
          Maison de Mode de Luxe — Paris
        </p>
      </div>
    </section>
  );
}
