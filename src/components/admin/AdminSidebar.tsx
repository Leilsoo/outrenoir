'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Package, ShoppingBag, Users, ArrowLeft, FileEdit, BookOpen } from 'lucide-react';

const navItems = [
  { href: '/admin', label: 'Tableau de bord', icon: LayoutDashboard },
  { href: '/admin/produits', label: 'Produits', icon: Package },
  { href: '/admin/commandes', label: 'Commandes', icon: ShoppingBag },
  { href: '/admin/utilisateurs', label: 'Utilisateurs', icon: Users },
  { href: '/admin/contenu', label: 'Contenu du site', icon: FileEdit },
  { href: '/admin/histoire', label: 'Page Histoire', icon: BookOpen },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <>
      {/* Sidebar — desktop uniquement */}
      <aside className="hidden md:flex w-56 flex-shrink-0 border-r border-blanc/10 min-h-screen flex-col">
        <div className="p-6 border-b border-blanc/10">
          <Link href="/" className="font-cormorant text-lg tracking-[0.3em] text-blanc">
            OUTRENOIR
          </Link>
          <p className="font-inter text-[9px] text-or/60 tracking-[0.3em] uppercase mt-1">
            Administration
          </p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== '/admin' && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-4 py-3 text-sm transition-colors font-inter ${
                  active
                    ? 'bg-or/10 text-or border border-or/20'
                    : 'text-blanc/40 hover:text-blanc hover:bg-blanc/5 border border-transparent'
                }`}
              >
                <Icon size={14} />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-blanc/10">
          <Link
            href="/"
            className="flex items-center gap-2 font-inter text-xs text-blanc/30 hover:text-blanc transition-colors"
          >
            <ArrowLeft size={12} />
            Retour au site
          </Link>
        </div>
      </aside>

      {/* Nav horizontale — mobile uniquement */}
      <nav className="md:hidden flex overflow-x-auto border-b border-blanc/10 bg-noir flex-shrink-0 px-2">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== '/admin' && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2 px-3 py-3 font-inter text-[10px] uppercase tracking-[0.15em] whitespace-nowrap flex-shrink-0 border-b-2 transition-colors ${
                active
                  ? 'border-or text-or'
                  : 'border-transparent text-blanc/40 hover:text-blanc'
              }`}
            >
              <Icon size={13} />
              {label}
            </Link>
          );
        })}
        <Link
          href="/"
          className="flex items-center gap-2 px-3 py-3 font-inter text-[10px] uppercase tracking-[0.15em] whitespace-nowrap flex-shrink-0 border-b-2 border-transparent text-blanc/20 hover:text-blanc transition-colors ml-auto"
        >
          <ArrowLeft size={13} />
          Site
        </Link>
      </nav>
    </>
  );
}
