'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Minus, Plus, Trash2, ArrowLeft, ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { formatPrice } from '@/lib/utils';
import Button from '@/components/ui/Button';

export default function CartPage() {
  const { items, removeItem, updateQuantity, total, clearCart } = useCartStore();

  const subtotal = total();
  const shipping = subtotal >= 200 ? 0 : 12;
  const grandTotal = subtotal + shipping;

  if (items.length === 0) {
    return (
      <div className="pt-28 pb-24 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag size={64} className="text-blanc/10 mx-auto mb-6" />
          <h1 className="font-cormorant text-3xl text-blanc font-light mb-3">
            Votre panier est vide
          </h1>
          <p className="font-inter text-sm text-blanc/40 mb-10">
            Découvrez nos collections pour trouver votre prochaine pièce.
          </p>
          <Button size="lg" variant="outline">
            <Link href="/boutique">Explorer la boutique</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-24 min-h-screen">
      <div className="max-w-screen-xl mx-auto px-6 lg:px-10">
        <div className="flex items-center justify-between mb-12">
          <div>
            <p className="text-[9px] font-inter tracking-[0.4em] uppercase text-or/60 mb-2">
              Mon Panier
            </p>
            <h1 className="font-cormorant text-display-sm text-blanc font-light">
              {items.reduce((s, i) => s + i.quantity, 0)} article{items.length !== 1 ? 's' : ''}
            </h1>
          </div>
          <Link
            href="/boutique"
            className="hidden md:flex items-center gap-2 text-blanc/40 hover:text-blanc transition-colors font-inter text-xs tracking-widest uppercase"
          >
            <ArrowLeft size={14} />
            Continuer les achats
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Items */}
          <div className="lg:col-span-2 space-y-6">
            {items.map((item, i) => (
              <motion.div
                key={`${item.productId}-${item.variantId}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: i * 0.05 }}
                className="flex gap-5 border-b border-blanc/5 pb-6"
              >
                {/* Image */}
                <Link href={`/boutique/${item.product.slug}`} className="flex-shrink-0">
                  <div className="relative w-24 h-32 bg-anthracite overflow-hidden">
                    <Image
                      src={item.product.image}
                      alt={item.product.name}
                      fill
                      className="object-cover"
                      sizes="96px"
                    />
                  </div>
                </Link>

                {/* Info */}
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <Link
                      href={`/boutique/${item.product.slug}`}
                      className="font-cormorant text-lg text-blanc hover:text-or transition-colors block leading-tight mb-1"
                    >
                      {item.product.name}
                    </Link>
                    {(item.product.size || item.product.color) && (
                      <p className="font-inter text-xs text-blanc/40 mb-3">
                        {[item.product.size, item.product.color].filter(Boolean).join(' · ')}
                      </p>
                    )}
                    <p className="font-inter text-base text-blanc">
                      {formatPrice(item.product.price)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center border border-blanc/10">
                      <button
                        onClick={() => updateQuantity(item.productId, item.variantId, item.quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center text-blanc/40 hover:text-blanc transition-colors"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="w-8 text-center font-inter text-sm text-blanc">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.productId, item.variantId, item.quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center text-blanc/40 hover:text-blanc transition-colors"
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="font-inter text-sm text-blanc/60">
                        {formatPrice(item.product.price * item.quantity)}
                      </span>
                      <button
                        onClick={() => removeItem(item.productId, item.variantId)}
                        className="text-blanc/20 hover:text-red-400 transition-colors"
                        aria-label="Supprimer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}

            <button
              onClick={clearCart}
              className="font-inter text-xs text-blanc/20 hover:text-blanc/50 transition-colors tracking-wider"
            >
              Vider le panier
            </button>
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="bg-anthracite/50 border border-blanc/10 p-8 sticky top-28">
              <h2 className="font-cormorant text-xl text-blanc mb-8">
                Résumé de la commande
              </h2>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between font-inter text-sm">
                  <span className="text-blanc/50">Sous-total</span>
                  <span className="text-blanc">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between font-inter text-sm">
                  <span className="text-blanc/50">Livraison</span>
                  <span className={shipping === 0 ? 'text-or' : 'text-blanc'}>
                    {shipping === 0 ? 'Offerte' : formatPrice(shipping)}
                  </span>
                </div>
                {shipping > 0 && (
                  <p className="font-inter text-[10px] text-blanc/30">
                    Livraison offerte dès {formatPrice(200)} d&apos;achat
                  </p>
                )}
              </div>

              <div className="border-t border-blanc/10 pt-6 mb-8">
                <div className="flex justify-between items-center">
                  <span className="font-inter text-sm text-blanc/50">Total</span>
                  <span className="font-cormorant text-2xl text-blanc">
                    {formatPrice(grandTotal)}
                  </span>
                </div>
                <p className="font-inter text-[10px] text-blanc/30 mt-1">
                  TVA incluse
                </p>
              </div>

              <Button size="lg" variant="gold" fullWidth>
                <Link href="/checkout" className="w-full text-center">
                  Commander — {formatPrice(grandTotal)}
                </Link>
              </Button>

              <div className="mt-6 flex items-center justify-center gap-4">
                <svg width="32" height="20" viewBox="0 0 32 20" className="text-blanc/20 fill-current">
                  <rect width="32" height="20" rx="3" />
                </svg>
                <p className="font-inter text-[10px] text-blanc/30">
                  Paiement sécurisé SSL
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
