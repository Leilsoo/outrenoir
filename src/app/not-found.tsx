import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <p className="font-cormorant text-[120px] text-blanc/5 font-light leading-none mb-6">
          404
        </p>
        <p className="text-[9px] font-inter tracking-[0.5em] uppercase text-or/60 mb-4">
          Page introuvable
        </p>
        <h1 className="font-cormorant text-display-md text-blanc font-light mb-6">
          Cette page n&apos;existe pas
        </h1>
        <p className="font-inter text-sm text-blanc/40 mb-10">
          La page que vous cherchez a peut-être été déplacée ou supprimée.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/"
            className="font-inter text-xs tracking-widest uppercase text-blanc border border-blanc/30 px-6 py-3 hover:border-blanc transition-colors"
          >
            Accueil
          </Link>
          <Link
            href="/boutique"
            className="font-inter text-xs tracking-widest uppercase text-noir bg-or px-6 py-3 hover:bg-or-clair transition-colors"
          >
            Boutique
          </Link>
        </div>
      </div>
    </div>
  );
}
