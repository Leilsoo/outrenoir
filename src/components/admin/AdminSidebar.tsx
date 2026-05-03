'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Package, ShoppingBag, Users, ArrowLeft, LayoutTemplate } from 'lucide-react';

const navItems = [
  { href: '/admin', label: 'Tableau de bord', icon: LayoutDashboard },
  { href: '/admin/produits', label: 'Produits', icon: Package },
  { href: '/admin/commandes', label: 'Commandes', icon: ShoppingBag },
  { href: '/admin/utilisateurs', label: 'Utilisateurs', icon: Users },
  { href: '/admin/contenu', label: 'Contenu', icon: LayoutTemplate },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-56 flex-shrink-0 border-r border-blanc/10 min-h-screen flex flex-col">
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
  );
}
