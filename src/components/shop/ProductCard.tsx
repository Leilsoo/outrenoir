'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, Heart } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import { formatPrice, getDiscountPercentage } from '@/lib/utils';
import type { ProductCardProps } from '@/types';

interface Props {
  product: ProductCardProps;
}

export default function ProductCard({ product }: Props) {
  const [hovered, setHovered] = useState(false);
  const [currentImage, setCurrentImage] = useState(0);
  const discount =
    product.comparePrice
      ? getDiscountPercentage(product.price, product.comparePrice)
      : null;

  const images = product.images.slice(0, 2);

  return (
    <article
      className="group relative flex flex-col"
      onMouseEnter={() => { setHovered(true); setCurrentImage(1); }}
      onMouseLeave={() => { setHovered(false); setCurrentImage(0); }}
    >
      {/* Image container */}
      <Link href={`/boutique/${product.slug}`} className="relative block overflow-hidden bg-anthracite aspect-[3/4]">
        {images.length === 0 ? (
          /* Fallback placeholder */
          <div className="absolute inset-0 flex items-center justify-center bg-anthracite">
            <span className="font-cormorant text-2xl tracking-[0.3em] text-blanc/10">
              OUTRENOIR
            </span>
          </div>
        ) : (
          images.map((img, i) => (
            <motion.div
              key={img.id}
              className="absolute inset-0"
              initial={{ opacity: i === 0 ? 1 : 0 }}
              animate={{ opacity: currentImage === i ? 1 : 0 }}
              transition={{ duration: 0.5 }}
            >
              <Image
                src={img.url}
                alt={img.alt ?? product.name}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              />
            </motion.div>
          ))
        )}

        {/* Overlay on hover */}
        <motion.div
          className="absolute inset-0 bg-noir/20"
          animate={{ opacity: hovered ? 1 : 0 }}
          transition={{ duration: 0.3 }}
        />

        {/* Quick add button */}
        <motion.div
          className="absolute bottom-0 left-0 right-0 flex justify-center pb-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: hovered ? 1 : 0, y: hovered ? 0 : 10 }}
          transition={{ duration: 0.3 }}
        >
          <button
            className="flex items-center gap-2 bg-blanc text-noir px-5 py-2.5 text-[10px] font-inter font-semibold tracking-[0.2em] uppercase hover:bg-or transition-colors"
            onClick={(e) => {
              e.preventDefault();
              window.location.href = `/boutique/${product.slug}`;
            }}
          >
            <ShoppingBag size={12} />
            Sélectionner
          </button>
        </motion.div>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.isNew && <Badge variant="new">Nouveau</Badge>}
          {discount && <Badge variant="sale">-{discount}%</Badge>}
          {product.collection?.slug === 'edition-limitee' && (
            <Badge variant="limited">Limité</Badge>
          )}
        </div>

        {/* Wishlist */}
        <motion.button
          className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center text-blanc/60 hover:text-blanc transition-colors"
          animate={{ opacity: hovered ? 1 : 0 }}
          transition={{ duration: 0.2 }}
          aria-label="Ajouter aux favoris"
          onClick={(e) => e.preventDefault()}
        >
          <Heart size={16} />
        </motion.button>
      </Link>

      {/* Info */}
      <div className="pt-4">
        <p className="text-[9px] font-inter tracking-[0.25em] uppercase text-blanc/30 mb-1">
          {product.category.name}
        </p>
        <Link
          href={`/boutique/${product.slug}`}
          className="font-cormorant text-base text-blanc hover:text-or transition-colors block leading-tight mb-2"
        >
          {product.name}
        </Link>
        <div className="flex items-center gap-2">
          <span className="font-inter text-sm text-blanc">
            {formatPrice(product.price)}
          </span>
          {product.comparePrice && (
            <span className="font-inter text-xs text-blanc/30 line-through">
              {formatPrice(product.comparePrice)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
