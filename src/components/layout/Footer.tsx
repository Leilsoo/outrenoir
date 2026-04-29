import Link from 'next/link';
import NewsletterForm from '@/components/layout/NewsletterForm';

const footerLinks = {
  collections: [
    { href: '/boutique?collection=automne-hiver', label: 'Automne / Hiver' },
    { href: '/boutique?collection=ete', label: 'Printemps / Été' },
    { href: '/boutique?collection=signature', label: 'Signature' },
    { href: '/boutique?collection=edition-limitee', label: 'Édition Limitée' },
  ],
  categories: [
    { href: '/boutique?category=hauts', label: 'Hauts' },
    { href: '/boutique?category=bas', label: 'Bas' },
    { href: '/boutique?category=outerwear', label: 'Outerwear' },
    { href: '/boutique?category=accessoires', label: 'Accessoires' },
  ],
  info: [
    { href: '/compte', label: 'Mon compte' },
    { href: '/compte/commandes', label: 'Mes commandes' },
    { href: '/connexion', label: 'Connexion' },
  ],
  maison: [
    { href: '/histoire', label: 'Histoire' },
    { href: '/boutique', label: 'Boutique' },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-noir border-t border-blanc/5 mt-auto">
      <div className="max-w-screen-xl mx-auto px-6 lg:px-10 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link
              href="/"
              className="font-cormorant text-2xl tracking-[0.4em] text-blanc font-light block mb-4"
            >
              OUTRENOIR
            </Link>
            <p className="font-inter text-sm text-blanc/40 leading-relaxed">
              Maison parisienne fondée en 2023. Construction textile expérimentale à la frontière du vêtement et de la sculpture.
            </p>
            <div className="flex items-center gap-4 mt-8">
              <a
                href="https://instagram.com/0utrenoir"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram @0utrenoir"
                className="text-blanc/30 hover:text-or transition-colors"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
              <a
                href="mailto:contact@outrenoir.eu"
                aria-label="contact@outrenoir.eu"
                className="font-inter text-[10px] tracking-[0.15em] text-blanc/20 hover:text-or transition-colors"
              >
                contact@outrenoir.eu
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

          {/* Catégories */}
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

          {/* Maison */}
          <div>
            <p className="text-[9px] font-inter tracking-[0.3em] uppercase text-blanc/30 mb-6">
              Maison
            </p>
            <ul className="space-y-3">
              {footerLinks.maison.map((link) => (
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
            <span className="font-inter text-xs text-blanc/20">Mentions légales</span>
            <span className="font-inter text-xs text-blanc/20">Confidentialité</span>
            <span className="font-inter text-xs text-blanc/20">CGV</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
