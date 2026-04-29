'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import Button from '@/components/ui/Button';

export type HeroContent = {
  image: string;
  overline: string;
  titleLine1: string;
  titleLine2: string;
  subtitle: string;
  ctaPrimaryLabel: string;
  ctaPrimaryHref: string;
  ctaSecondaryLabel: string;
  ctaSecondaryHref: string;
  credit: string;
};

const DEFAULTS: HeroContent = {
  image: '/natback.png',
  overline: 'Aesthetic requirements',
  titleLine1: 'Beyond',
  titleLine2: 'black.',
  subtitle: 'A matter of light.',
  ctaPrimaryLabel: 'Explorer la collection',
  ctaPrimaryHref: '/boutique',
  ctaSecondaryLabel: 'Collection Signature',
  ctaSecondaryHref: '/boutique?collection=signature',
  credit: 'Direction créative — Aristote Luciani',
};

type Props = { content?: Partial<HeroContent> };

export default function HeroSection({ content }: Props) {
  const c = { ...DEFAULTS, ...content };
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], ['0%', '25%']);
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);

  return (
    <section
      ref={ref}
      className="relative h-screen min-h-[700px] flex items-center justify-center overflow-hidden"
    >
      {/* Background image with parallax */}
      <motion.div
        className="absolute inset-0 z-0"
        style={{ y, scale }}
      >
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${c.image})` }}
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
          {c.overline}
        </motion.p>

        <motion.h1
          className="font-cormorant text-display-xl text-blanc leading-none mb-8 font-light"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5 }}
        >
          {c.titleLine1}
          <br />
          <span className="italic">{c.titleLine2}</span>
        </motion.h1>

        <motion.p
          className="font-inter text-sm text-blanc/50 tracking-[0.15em] mb-12 max-w-sm mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
        >
          {c.subtitle}
        </motion.p>

        <motion.div
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1 }}
        >
          <Button size="xl" variant="gold">
            <Link href={c.ctaPrimaryHref}>{c.ctaPrimaryLabel}</Link>
          </Button>
          <Button size="xl" variant="outline">
            <Link href={c.ctaSecondaryHref}>{c.ctaSecondaryLabel}</Link>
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

      {/* Decorative elements */}
      <div className="absolute left-8 top-1/2 -translate-y-1/2 z-10 hidden lg:block">
        <p
          className="text-[9px] font-inter tracking-[0.4em] uppercase text-blanc/20"
          style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
        >
          {c.credit}
        </p>
      </div>
    </section>
  );
}
