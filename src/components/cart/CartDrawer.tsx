'use client';

import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { X, ShoppingBag, Minus, Plus, Trash2 } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { formatPrice } from '@/lib/utils';
import Button from '@/components/ui/Button';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, removeItem, updateQuantity, total } = useCartStore();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-50 bg-noir/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-noir border-l border-blanc/10 flex flex-col"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-blanc/10">
              <div className="flex items-center gap-3">
                <ShoppingBag size={16} className="text-blanc/60" />
                <span className="font-cormorant text-lg text-blanc">
                  Votre Panier
                </span>
                {items.length > 0 && (
                  <span className="text-[10px] font-inter text-blanc/40">
                    ({items.reduce((s, i) => s + i.quantity, 0)} articles)
                  </span>
                )}
              </div>
              <button
                onClick={onClose}
                className="text-blanc/40 hover:text-blanc transition-colors"
                aria-label="Fermer le panier"
              >
                <X size={18} />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-6 text-center">
                  <ShoppingBag size={48} className="text-blanc/10" />
                  <div>
                    <p className="font-cormorant text-xl text-blanc/40 mb-2">
                      Votre panier est vide
                    </p>
                    <p className="font-inter text-xs text-blanc/30">
                      Découvrez nos collections
                    </p>
                  </div>
                  <Button variant="outline" onClick={onClose} size="sm">
                    <Link href="/boutique">Explorer la boutique</Link>
                  </Button>
                </div>
              ) : (
                <ul className="space-y-6">
                  {items.map((item) => (
                    <li
                      key={`${item.productId}-${item.variantId}`}
                      className="flex gap-4"
                    >
                      <div className="relative w-20 h-24 bg-anthracite flex-shrink-0 overflow-hidden">
                        <Image
                          src={item.product.image}
                          alt={item.product.name}
                          fill
                          className="object-cover"
                          sizes="80px"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link
                          href={`/boutique/${item.product.slug}`}
                          onClick={onClose}
                          className="font-cormorant text-sm text-blanc hover:text-or transition-colors block mb-1 leading-tight"
                        >
                          {item.product.name}
                        </Link>
                        {(item.product.size || item.product.color) && (
                          <p className="font-inter text-xs text-blanc/40 mb-2">
                            {[item.product.size, item.product.color].filter(Boolean).join(' / ')}
                          </p>
                        )}
                        <p className="font-inter text-sm text-or mb-3">
                          {formatPrice(item.product.price)}
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center border border-blanc/10">
                            <button
                              onClick={() =>
                                updateQuantity(item.productId, item.variantId, item.quantity - 1)
                              }
                              className="w-7 h-7 flex items-center justify-center text-blanc/50 hover:text-blanc transition-colors"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="w-8 text-center font-inter text-xs text-blanc">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                updateQuantity(item.productId, item.variantId, item.quantity + 1)
                              }
                              className="w-7 h-7 flex items-center justify-center text-blanc/50 hover:text-blanc transition-colors"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                          <button
                            onClick={() => removeItem(item.productId, item.variantId)}
                            className="text-blanc/30 hover:text-red-400 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-blanc/10 px-6 py-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-inter text-xs text-blanc/50 tracking-wider">
                    Sous-total
                  </span>
                  <span className="font-cormorant text-xl text-blanc">
                    {formatPrice(total())}
                  </span>
                </div>
                <p className="font-inter text-[10px] text-blanc/30">
                  Livraison offerte dès 200 € d&apos;achat. Taxes incluses.
                </p>
                <Button
                  fullWidth
                  size="lg"
                  variant="gold"
                  onClick={onClose}
                >
                  <Link href="/checkout" className="w-full text-center">
                    Commander
                  </Link>
                </Button>
                <Button
                  fullWidth
                  size="md"
                  variant="outline"
                  onClick={onClose}
                >
                  <Link href="/panier" className="w-full text-center">
                    Voir le panier
                  </Link>
                </Button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
