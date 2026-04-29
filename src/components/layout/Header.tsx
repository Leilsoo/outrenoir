'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, User, Search, Menu, X } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useCartStore } from '@/store/cartStore';
import { cn } from '@/lib/utils';
import MobileMenu from './MobileMenu';
import CartDrawer from '@/components/cart/CartDrawer';
import ThemeToggle from './ThemeToggle';

const navLinks = [
  { href: '/boutique', label: 'Boutique' },
  { href: '/boutique?collection=automne-hiver', label: 'Automne / Hiver' },
  { href: '/boutique?collection=ete', label: 'Printemps / Été' },
  { href: '/boutique?collection=signature', label: 'Signature' },
  { href: '/boutique?collection=edition-limitee', label: 'Édition Limitée' },
  { href: '/histoire', label: 'Histoire' },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const pathname = usePathname();
  const { data: session } = useSession();
  const { itemCount, isOpen, openCart, closeCart } = useCartStore();

  const isHome = pathname === '/';

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const headerBg = isHome && !scrolled
    ? 'bg-transparent'
    : 'bg-noir/95 backdrop-blur-md border-b border-blanc/5';

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-40 transition-all duration-500',
          headerBg
        )}
      >
        <div className="max-w-screen-xl mx-auto px-6 lg:px-10">
          <div className="flex items-center justify-between h-16 lg:h-20">
            {/* Logo */}
            <Link
              href="/"
              className="font-cormorant text-xl lg:text-2xl tracking-[0.3em] text-blanc font-light"
            >
              OUTRENOIR
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-10">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'text-[10px] font-inter tracking-[0.2em] uppercase transition-colors duration-200',
                    pathname === link.href
                      ? 'text-or'
                      : 'text-blanc/60 hover:text-blanc'
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-4 lg:gap-6">
              {/* Search */}
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="text-blanc/60 hover:text-blanc transition-colors"
                aria-label="Recherche"
              >
                <Search size={18} />
              </button>

              {/* Theme toggle */}
              <ThemeToggle />

              {/* Admin shortcut */}
              {session?.user?.role === 'ADMIN' && (
                <Link
                  href="/admin/produits"
                  className="hidden md:flex items-center font-inter text-[9px] uppercase tracking-[0.2em] bg-or text-noir px-3 py-1.5 hover:bg-or-clair transition-colors"
                >
                  Admin
                </Link>
              )}

              {/* Account */}
              <Link
                href={session ? '/compte' : '/connexion'}
                className="hidden md:flex text-blanc/60 hover:text-blanc transition-colors"
                aria-label="Mon compte"
              >
                <User size={18} />
              </Link>

              {/* Cart */}
              <button
                onClick={openCart}
                className="relative text-blanc/60 hover:text-blanc transition-colors"
                aria-label="Panier"
              >
                <ShoppingBag size={18} />
                {itemCount() > 0 && (
                  <motion.span
                    key={itemCount()}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-or text-noir text-[9px] font-bold rounded-full flex items-center justify-center"
                  >
                    {itemCount() > 9 ? '9+' : itemCount()}
                  </motion.span>
                )}
              </button>

              {/* Mobile menu toggle */}
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden text-blanc/60 hover:text-blanc transition-colors ml-1"
                aria-label="Menu"
              >
                <Menu size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* Search bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="border-t border-blanc/10 bg-noir/95 backdrop-blur-md overflow-hidden"
            >
              <div className="max-w-screen-xl mx-auto px-6 lg:px-10 py-4">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (searchQuery.trim()) {
                      window.location.href = `/boutique?search=${encodeURIComponent(searchQuery)}`;
                    }
                  }}
                  className="flex items-center gap-4"
                >
                  <Search size={16} className="text-blanc/40 flex-shrink-0" />
                  <input
                    type="text"
                    placeholder="Rechercher un produit, une collection…"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoFocus
                    className="flex-1 bg-transparent font-inter text-sm text-blanc placeholder:text-blanc/30 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => { setSearchOpen(false); setSearchQuery(''); }}
                    className="text-blanc/40 hover:text-blanc transition-colors"
                  >
                    <X size={16} />
                  </button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <MobileMenu isOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <CartDrawer isOpen={isOpen} onClose={closeCart} />
    </>
  );
}
