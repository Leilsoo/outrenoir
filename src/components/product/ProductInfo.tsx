'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Share2, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { useCartStore } from '@/store/cartStore';
import { formatPrice, getDiscountPercentage } from '@/lib/utils';
import type { Product, ProductVariant } from '@/types';
import { cn } from '@/lib/utils';

interface ProductInfoProps {
  product: Product;
}

export default function ProductInfo({ product }: ProductInfoProps) {
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [careOpen, setCareOpen] = useState(false);
  const { addItem } = useCartStore();

  const availableSizes = Array.from(
    new Set(
      product.variants
        .filter((v) => !selectedColor || v.color?.name === selectedColor)
        .filter((v) => v.size)
        .map((v) => v.size!)
    )
  ).sort((a, b) => a.order - b.order);

  const availableColors = Array.from(
    new Map(
      product.variants
        .filter((v) => v.color)
        .map((v) => [v.color!.name, v.color!])
    ).values()
  );

  const selectedVariant: ProductVariant | undefined = product.variants.find(
    (v) =>
      (selectedSize ? v.size?.name === selectedSize : true) &&
      (selectedColor ? v.color?.name === selectedColor : true)
  );

  const stock = selectedVariant?.inventory?.[0]
    ? selectedVariant.inventory[0].quantity - selectedVariant.inventory[0].reserved
    : 0;

  const isOutOfStock = selectedVariant ? stock <= 0 : false;
  const isLowStock = selectedVariant ? stock > 0 && stock <= 5 : false;
  const needsSize = availableSizes.length > 0;
  const needsColor = availableColors.length > 0;

  const discount = product.comparePrice
    ? getDiscountPercentage(product.price, product.comparePrice)
    : null;

  const handleAddToCart = () => {
    if (needsSize && !selectedSize) {
      toast.error('Veuillez sélectionner une taille');
      return;
    }
    if (needsColor && !selectedColor) {
      toast.error('Veuillez sélectionner une couleur');
      return;
    }
    if (isOutOfStock) {
      toast.error('Ce produit est en rupture de stock');
      return;
    }

    addItem({
      productId: product.id,
      variantId: selectedVariant?.id ?? null,
      quantity,
      product: {
        id: product.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        image: product.images[0]?.url ?? '',
        size: selectedSize,
        color: availableColors.find((c) => c.name === selectedColor)?.label,
      },
    });

    toast.success(`${product.name} ajouté au panier`, {
      style: {
        background: '#1E1E1E',
        color: '#FAFAF8',
        border: '1px solid rgba(255,255,255,0.1)',
        fontFamily: 'Inter, sans-serif',
        fontSize: '12px',
        letterSpacing: '0.05em',
      },
    });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Category + collection */}
      <div className="flex items-center gap-3">
        <span className="text-[9px] font-inter tracking-[0.3em] uppercase text-blanc/30">
          {product.category.name}
        </span>
        {product.collection && (
          <>
            <span className="text-blanc/20">—</span>
            <span className="text-[9px] font-inter tracking-[0.3em] uppercase text-or/60">
              {product.collection.name}
            </span>
          </>
        )}
      </div>

      {/* Name */}
      <div>
        <h1 className="font-cormorant text-display-sm text-blanc font-light leading-none mb-2">
          {product.name}
        </h1>
        <div className="flex items-center gap-3">
          {product.isNew && <Badge variant="new">Nouveau</Badge>}
          {product.collection?.slug === 'edition-limitee' && (
            <Badge variant="limited">Édition Limitée</Badge>
          )}
        </div>
      </div>

      {/* Price */}
      <div className="flex items-center gap-3">
        <span className="font-cormorant text-2xl text-blanc">
          {formatPrice(product.price)}
        </span>
        {product.comparePrice && (
          <>
            <span className="font-inter text-sm text-blanc/30 line-through">
              {formatPrice(product.comparePrice)}
            </span>
            <Badge variant="sale">-{discount}%</Badge>
          </>
        )}
      </div>

      {/* Short description */}
      {product.shortDesc && (
        <p className="font-inter text-sm text-blanc/60 leading-relaxed">
          {product.shortDesc}
        </p>
      )}

      <div className="border-t border-blanc/10" />

      {/* Color selector */}
      {availableColors.length > 0 && (
        <div>
          <p className="text-[9px] font-inter tracking-[0.25em] uppercase text-blanc/40 mb-3">
            Couleur{selectedColor && (
              <span className="ml-2 text-blanc/60 normal-case tracking-normal">
                — {availableColors.find((c) => c.name === selectedColor)?.label}
              </span>
            )}
          </p>
          <div className="flex gap-2">
            {availableColors.map((color) => (
              <button
                key={color.name}
                onClick={() => setSelectedColor(selectedColor === color.name ? null : color.name)}
                title={color.label}
                className={cn(
                  'w-8 h-8 rounded-full border-2 transition-all',
                  selectedColor === color.name ? 'border-or scale-110' : 'border-transparent hover:border-blanc/40'
                )}
                style={{ backgroundColor: color.hex }}
                aria-label={color.label}
                aria-pressed={selectedColor === color.name}
              />
            ))}
          </div>
        </div>
      )}

      {/* Size selector */}
      {availableSizes.length > 0 && (
        <div>
          <p className="text-[9px] font-inter tracking-[0.25em] uppercase text-blanc/40 mb-3">
            Taille
          </p>
          <div className="flex flex-wrap gap-2">
            {availableSizes.map((size) => {
              const variantForSize = product.variants.find(
                (v) =>
                  v.size?.name === size.name &&
                  (selectedColor ? v.color?.name === selectedColor : true)
              );
              const sizeStock = variantForSize?.inventory?.[0]
                ? variantForSize.inventory[0].quantity - variantForSize.inventory[0].reserved
                : 0;
              const unavailable = sizeStock <= 0;

              return (
                <button
                  key={size.name}
                  onClick={() => !unavailable && setSelectedSize(selectedSize === size.name ? null : size.name)}
                  disabled={unavailable}
                  className={cn(
                    'min-w-[3rem] h-10 px-3 border font-inter text-xs tracking-wider transition-all',
                    unavailable
                      ? 'border-blanc/5 text-blanc/15 cursor-not-allowed line-through'
                      : selectedSize === size.name
                      ? 'border-or bg-or/10 text-or'
                      : 'border-blanc/20 text-blanc/60 hover:border-blanc/50 hover:text-blanc'
                  )}
                  aria-pressed={selectedSize === size.name}
                >
                  {size.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Stock status */}
      {isLowStock && (
        <motion.p
          className="text-[10px] font-inter tracking-[0.15em] text-amber-400"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          Plus que {stock} en stock
        </motion.p>
      )}
      {isOutOfStock && (
        <p className="text-[10px] font-inter tracking-[0.15em] text-blanc/40">
          Rupture de stock pour cette sélection
        </p>
      )}

      {/* Quantity + Add to cart */}
      <div className="flex gap-3">
        <div className="flex items-center border border-blanc/20">
          <button
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="w-10 h-12 flex items-center justify-center text-blanc/50 hover:text-blanc transition-colors"
          >
            −
          </button>
          <span className="w-10 text-center font-inter text-sm text-blanc">
            {quantity}
          </span>
          <button
            onClick={() => setQuantity((q) => Math.min(10, q + 1))}
            className="w-10 h-12 flex items-center justify-center text-blanc/50 hover:text-blanc transition-colors"
          >
            +
          </button>
        </div>
        <Button
          size="lg"
          variant={isOutOfStock ? 'secondary' : 'gold'}
          fullWidth
          disabled={isOutOfStock}
          onClick={handleAddToCart}
        >
          {isOutOfStock ? 'Indisponible' : 'Ajouter au panier'}
        </Button>
      </div>

      {/* Wishlist + Share */}
      <div className="flex items-center gap-4">
        <button className="flex items-center gap-2 text-blanc/30 hover:text-blanc transition-colors text-xs font-inter tracking-widest uppercase">
          <Heart size={14} />
          Favoris
        </button>
        <button className="flex items-center gap-2 text-blanc/30 hover:text-blanc transition-colors text-xs font-inter tracking-widest uppercase">
          <Share2 size={14} />
          Partager
        </button>
      </div>

      <div className="border-t border-blanc/10" />

      {/* Material + Care */}
      {product.material && (
        <div className="space-y-2">
          <p className="text-[9px] font-inter tracking-[0.25em] uppercase text-blanc/40">
            Matière
          </p>
          <p className="font-inter text-sm text-blanc/70">{product.material}</p>
        </div>
      )}

      {product.care && (
        <button
          onClick={() => setCareOpen(!careOpen)}
          className="flex items-center justify-between w-full text-left"
        >
          <span className="text-[9px] font-inter tracking-[0.25em] uppercase text-blanc/40 flex items-center gap-2">
            <Info size={12} />
            Entretien
          </span>
          <motion.span
            animate={{ rotate: careOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
            className="text-blanc/30 text-lg"
          >
            ›
          </motion.span>
        </button>
      )}

      {careOpen && product.care && (
        <motion.p
          className="font-inter text-sm text-blanc/60"
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {product.care}
        </motion.p>
      )}

      {/* SKU */}
      <p className="text-[10px] font-inter text-blanc/20">
        Réf. {product.sku}
      </p>
    </div>
  );
}
