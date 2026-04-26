'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { motion, useInView } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import ProductCard from '@/components/shop/ProductCard';
import type { ProductCardProps } from '@/types';

interface FeaturedProductsProps {
  products: ProductCardProps[];
}

export default function FeaturedProducts({ products }: FeaturedProductsProps) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section ref={ref} className="py-24 lg:py-32 bg-anthracite/30">
      <div className="max-w-screen-xl mx-auto px-6 lg:px-10">
        <motion.div
          className="flex items-end justify-between mb-16"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
        >
          <div>
            <p className="text-[9px] font-inter tracking-[0.4em] uppercase text-or mb-3">
              Sélection
            </p>
            <h2 className="font-cormorant text-display-md text-blanc font-light">
              Pièces Phares
            </h2>
          </div>
          <Link
            href="/boutique"
            className="hidden md:flex items-center gap-3 text-blanc/50 hover:text-blanc transition-colors group"
          >
            <span className="font-inter text-xs tracking-[0.2em] uppercase">
              Tout voir
            </span>
            <ArrowRight
              size={14}
              className="group-hover:translate-x-1 transition-transform"
            />
          </Link>
        </motion.div>

        {products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 40 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.7, delay: i * 0.1 }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="font-inter text-sm text-blanc/30">
              Les produits phares arrivent bientôt.
            </p>
          </div>
        )}

        <motion.div
          className="flex justify-center mt-12 md:hidden"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.7, delay: 0.5 }}
        >
          <Link
            href="/boutique"
            className="flex items-center gap-3 text-blanc/50 hover:text-blanc transition-colors group border border-blanc/20 px-8 py-3"
          >
            <span className="font-inter text-xs tracking-[0.2em] uppercase">
              Explorer la boutique
            </span>
            <ArrowRight
              size={14}
              className="group-hover:translate-x-1 transition-transform"
            />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
