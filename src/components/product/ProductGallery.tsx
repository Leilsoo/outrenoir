'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import type { ProductImage } from '@/types';
import Modal from '@/components/ui/Modal';

interface ProductGalleryProps {
  images: ProductImage[];
  productName: string;
}

export default function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const prev = useCallback(() => {
    setActiveIndex((i) => (i === 0 ? images.length - 1 : i - 1));
  }, [images.length]);

  const next = useCallback(() => {
    setActiveIndex((i) => (i === images.length - 1 ? 0 : i + 1));
  }, [images.length]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [prev, next]);

  if (!images.length) {
    return (
      <div className="relative aspect-[3/4] bg-anthracite flex items-center justify-center">
        <span className="font-cormorant text-3xl tracking-[0.3em] text-blanc/10">OUTRENOIR</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Main image */}
      <div className="relative aspect-[3/4] bg-anthracite overflow-hidden group">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeIndex}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Image
              src={images[activeIndex].url}
              alt={images[activeIndex].alt ?? productName}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
              priority={activeIndex === 0}
            />
          </motion.div>
        </AnimatePresence>

        {/* Controls */}
        {images.length > 1 && (
          <>
            <button
              onClick={prev}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-9 h-9 bg-noir/60 text-blanc flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-noir/80"
              aria-label="Image précédente"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={next}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-9 h-9 bg-noir/60 text-blanc flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-noir/80"
              aria-label="Image suivante"
            >
              <ChevronRight size={18} />
            </button>
          </>
        )}

        {/* Zoom */}
        <button
          onClick={() => setZoomOpen(true)}
          className="absolute top-4 right-4 w-8 h-8 bg-noir/60 text-blanc flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-noir/80"
          aria-label="Agrandir l'image"
        >
          <ZoomIn size={14} />
        </button>

        {/* Counter */}
        {images.length > 1 && (
          <div className="absolute bottom-4 right-4 text-[10px] font-inter text-blanc/60 bg-noir/50 px-2 py-1">
            {activeIndex + 1} / {images.length}
          </div>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={img.id}
              onClick={() => setActiveIndex(i)}
              className={`relative flex-shrink-0 w-20 h-24 bg-anthracite overflow-hidden border-2 transition-all ${
                activeIndex === i ? 'border-or' : 'border-transparent'
              }`}
            >
              <Image
                src={img.url}
                alt={img.alt ?? `${productName} ${i + 1}`}
                fill
                className="object-cover"
                sizes="80px"
              />
            </button>
          ))}
        </div>
      )}

      {/* Zoom modal */}
      <Modal
        isOpen={zoomOpen}
        onClose={() => setZoomOpen(false)}
        size="xl"
        className="!p-0"
      >
        <div className="relative aspect-[3/4] w-full">
          <Image
            src={images[activeIndex].url}
            alt={images[activeIndex].alt ?? productName}
            fill
            className="object-contain"
            sizes="90vw"
          />
        </div>
      </Modal>
    </div>
  );
}
