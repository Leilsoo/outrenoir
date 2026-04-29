'use client';

import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { X, ChevronRight, User, ShoppingBag } from 'lucide-react';
import { useSession, signOut } from 'next-auth/react';
import { useCartStore } from '@/store/cartStore';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

const menuLinks = [
  { href: '/boutique', label: 'Boutique' },
  { href: '/boutique?collection=automne-hiver', label: 'Automne / Hiver' },
  { href: '/boutique?collection=ete', label: 'Printemps / Été' },
  { href: '/boutique?collection=signature', label: 'Signature' },
  { href: '/boutique?collection=edition-limitee', label: 'Édition Limitée' },
  { href: '/boutique?category=manteaux', label: 'Manteaux' },
  { href: '/boutique?category=robes', label: 'Robes' },
  { href: '/boutique?category=chaussures', label: 'Chaussures' },
  { href: '/boutique?category=accessoires', label: 'Accessoires' },
];

const containerVariants = {
  hidden: { x: '100%' },
  visible: {
    x: 0,
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  },
  exit: {
    x: '100%',
    transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
  },
};

const itemVariants = {
  hidden: { opacity: 0, x: 20 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { delay: i * 0.06, duration: 0.4, ease: [0.16, 1, 0.3, 1] },
  }),
};

export default function MobileMenu({ isOpen, onClose }: MobileMenuProps) {
  const { data: session } = useSession();
  const { itemCount } = useCartStore();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-50 bg-noir/70 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="fixed right-0 top-0 bottom-0 z-50 w-80 bg-noir border-l border-blanc/10 flex flex-col lg:hidden"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-blanc/10">
              <span className="font-cormorant text-lg tracking-[0.3em] text-blanc">
                OUTRENOIR
              </span>
              <button
                onClick={onClose}
                className="text-blanc/50 hover:text-blanc transition-colors"
                aria-label="Fermer le menu"
              >
                <X size={20} />
              </button>
            </div>

            {/* Nav links */}
            <nav className="flex-1 overflow-y-auto px-6 py-8">
              <p className="text-[9px] font-inter tracking-[0.3em] uppercase text-blanc/30 mb-6">
                Navigation
              </p>
              <ul className="space-y-1">
                {menuLinks.map((link, i) => (
                  <motion.li
                    key={link.href}
                    custom={i}
                    variants={itemVariants}
                    initial="hidden"
                    animate="visible"
                  >
                    <Link
                      href={link.href}
                      onClick={onClose}
                      className="flex items-center justify-between py-3 border-b border-blanc/5 text-blanc/70 hover:text-blanc transition-colors group"
                    >
                      <span className="font-inter text-sm tracking-wide">
                        {link.label}
                      </span>
                      <ChevronRight
                        size={14}
                        className="text-blanc/20 group-hover:text-or transition-colors"
                      />
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </nav>

            {/* Footer */}
            <div className="border-t border-blanc/10 px-6 py-6 space-y-3">
              {session ? (
                <>
                  {session.user?.role === 'ADMIN' && (
                    <Link
                      href="/admin/produits"
                      onClick={onClose}
                      className="flex items-center justify-center bg-or text-noir py-2 font-inter text-[10px] uppercase tracking-[0.2em] font-semibold hover:bg-or-clair transition-colors"
                    >
                      Administration
                    </Link>
                  )}
                  <Link
                    href="/compte"
                    onClick={onClose}
                    className="flex items-center gap-3 text-blanc/60 hover:text-blanc transition-colors"
                  >
                    <User size={16} />
                    <span className="font-inter text-sm">Mon compte</span>
                  </Link>
                  <Link
                    href="/panier"
                    onClick={onClose}
                    className="flex items-center gap-3 text-blanc/60 hover:text-blanc transition-colors"
                  >
                    <ShoppingBag size={16} />
                    <span className="font-inter text-sm">
                      Panier {itemCount() > 0 ? `(${itemCount()})` : ''}
                    </span>
                  </Link>
                  <button
                    onClick={() => { signOut({ callbackUrl: '/' }); onClose(); }}
                    className="text-blanc/30 hover:text-blanc/60 transition-colors font-inter text-xs tracking-wider"
                  >
                    Déconnexion
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/connexion"
                    onClick={onClose}
                    className="flex items-center gap-3 text-blanc/60 hover:text-blanc transition-colors"
                  >
                    <User size={16} />
                    <span className="font-inter text-sm">Connexion</span>
                  </Link>
                  <Link
                    href="/inscription"
                    onClick={onClose}
                    className="flex items-center gap-3 text-blanc/60 hover:text-blanc transition-colors"
                  >
                    <span className="font-inter text-sm">Créer un compte</span>
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
