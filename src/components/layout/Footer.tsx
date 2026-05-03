import Link from 'next/link';
import NewsletterForm from '@/components/layout/NewsletterForm';

const footerLinks = {
  collections: [
    { href: '/boutique?collection=automne-hiver', label: 'Automne / Hiver' },
    { href: '/boutique?collection=signature', label: 'Signature' },
    { href: '/boutique?collection=edition-limitee', label: 'Édition Limitée' },
  ],
  categories: [
    { href: '/boutique?category=manteaux', label: 'Manteaux' },
    { href: '/boutique?category=robes', label: 'Robes' },
    { href: '/boutique?category=chemises', label: 'Chemises' },
    { href: '/boutique?category=pantalons', label: 'Pantalons' },
    { href: '/boutique?category=chaussures', label: 'Chaussures' },
    { href: '/boutique?category=accessoires', label: 'Accessoires' },
  ],
  info: [
    { href: '/compte', label: 'Mon compte' },
    { href: '/compte/commandes', label: 'Mes commandes' },
    { href: '/connexion', label: 'Connexion' },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-noir border-t border-blanc/5 mt-auto">
      <div className="max-w-screen-xl mx-auto px-6 lg:px-10 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link
              href="/"
              className="font-cormorant text-2xl tracking-[0.4em] text-blanc font-light block mb-4"
            >
              OUTRENOIR
            </Link>
            <p className="font-inter text-sm text-blanc/40 leading-relaxed">
              Maison de mode contemporaine de luxe. Pièces artisanales conçues pour transcender le temps.
            </p>
            <div className="flex items-center gap-4 mt-8">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="text-blanc/30 hover:text-or transition-colors"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
              <a
                href="https://pinterest.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Pinterest"
                className="text-blanc/30 hover:text-or transition-colors"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M12 2C6.48 2 2 6.48 2 12c0 4.24 2.65 7.86 6.39 9.29-.09-.78-.17-1.98.04-2.83.18-.76 1.22-5.14 1.22-5.14s-.31-.63-.31-1.56c0-1.46.85-2.55 1.9-2.55.9 0 1.34.67 1.34 1.48 0 .9-.57 2.25-.87 3.5-.25 1.05.52 1.9 1.54 1.9 1.85 0 3.09-2.37 3.09-5.17 0-2.14-1.44-3.64-3.5-3.64-2.38 0-3.78 1.79-3.78 3.64 0 .72.28 1.49.62 1.91.07.08.08.15.06.23-.06.26-.2.83-.23.95-.04.15-.13.19-.3.11-1.12-.52-1.82-2.16-1.82-3.48 0-2.83 2.06-5.43 5.93-5.43 3.11 0 5.53 2.22 5.53 5.18 0 3.09-1.95 5.58-4.65 5.58-.91 0-1.76-.47-2.05-1.03l-.56 2.09c-.2.78-.75 1.75-1.12 2.34.85.26 1.75.4 2.68.4 5.52 0 10-4.48 10-10S17.52 2 12 2z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Collections */}
          <div>
            <p className="text-[9px] font-inter tracking-[0.3em] uppercase text-blanc/30 mb-6">
              Collections
            </p>
            <ul className="space-y-3">
              {footerLinks.collections.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="font-inter text-sm text-blanc/50 hover:text-blanc transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <p className="text-[9px] font-inter tracking-[0.3em] uppercase text-blanc/30 mb-6">
              Catégories
            </p>
            <ul className="space-y-3">
              {footerLinks.categories.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="font-inter text-sm text-blanc/50 hover:text-blanc transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account + Newsletter */}
          <div>
            <p className="text-[9px] font-inter tracking-[0.3em] uppercase text-blanc/30 mb-6">
              Compte
            </p>
            <ul className="space-y-3 mb-10">
              {footerLinks.info.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="font-inter text-sm text-blanc/50 hover:text-blanc transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <p className="text-[9px] font-inter tracking-[0.3em] uppercase text-blanc/30 mb-4">
              Newsletter
            </p>
            <NewsletterForm />
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-blanc/5 mt-16 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="font-inter text-xs text-blanc/20">
            © {new Date().getFullYear()} OUTRENOIR. Tous droits réservés.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/mentions-legales" className="font-inter text-xs text-blanc/20 hover:text-blanc/50 transition-colors">Mentions légales</Link>
            <Link href="/confidentialite" className="font-inter text-xs text-blanc/20 hover:text-blanc/50 transition-colors">Confidentialité</Link>
            <Link href="/cgv" className="font-inter text-xs text-blanc/20 hover:text-blanc/50 transition-colors">CGV</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
