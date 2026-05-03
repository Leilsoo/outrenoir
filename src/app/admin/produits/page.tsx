import Link from 'next/link';
import Image from 'next/image';
import { prisma } from '@/lib/prisma';
import AdminTable from '@/components/admin/AdminTable';
import { formatPrice } from '@/lib/utils';
import { toggleProductStatus } from './actions';

type PageProps = {
  searchParams?: { filter?: string; page?: string };
};

export default async function AdminProduitsPage({ searchParams }: PageProps) {
  const filter = searchParams?.filter;
  const page = Math.max(1, parseInt(searchParams?.page ?? '1'));
  const limit = 20;

  const where =
    filter === 'active' ? { isActive: true }
    : filter === 'inactive' ? { isActive: false }
    : {};

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        images: { where: { position: 0 }, take: 1 },
        category: { select: { name: true } },
        inventory: { select: { quantity: true } },
      },
    }),
    prisma.product.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  const columns = [
    {
      key: 'image',
      label: '',
      render: (row: Record<string, unknown>) => {
        const imgs = row.images as { url: string; alt?: string | null }[];
        return imgs[0] ? (
          <div className="relative w-9 h-11 overflow-hidden bg-anthracite flex-shrink-0">
            <Image src={imgs[0].url} alt={imgs[0].alt ?? ''} fill className="object-cover" sizes="36px" />
          </div>
        ) : (
          <div className="w-9 h-11 bg-anthracite" />
        );
      },
    },
    {
      key: 'name',
      label: 'Produit',
      render: (row: Record<string, unknown>) => (
        <div>
          <p className="text-blanc/80">{row.name as string}</p>
          <p className="text-[10px] text-blanc/30 font-mono mt-0.5">{row.sku as string}</p>
        </div>
      ),
    },
    {
      key: 'category',
      label: 'Catégorie',
      render: (row: Record<string, unknown>) => {
        const cat = row.category as { name: string } | null;
        return <span className="text-blanc/50">{cat?.name ?? '—'}</span>;
      },
    },
    {
      key: 'price',
      label: 'Prix',
      render: (row: Record<string, unknown>) => formatPrice(Number(row.price)),
    },
    {
      key: 'inventory',
      label: 'Stock',
      render: (row: Record<string, unknown>) => {
        const inv = row.inventory as { quantity: number }[];
        const total = inv.reduce((s, i) => s + i.quantity, 0);
        return (
          <span className={total === 0 ? 'text-red-400' : total < 5 ? 'text-amber-400' : 'text-blanc/60'}>
            {total}
          </span>
        );
      },
    },
    {
      key: 'isActive',
      label: 'Statut',
      render: (row: Record<string, unknown>) => (
        <span
          className={`font-inter text-[9px] tracking-[0.25em] uppercase px-2 py-0.5 border ${
            row.isActive
              ? 'text-emerald-400 border-emerald-400/30 bg-emerald-400/5'
              : 'text-blanc/20 border-blanc/10'
          }`}
        >
          {row.isActive ? 'Actif' : 'Inactif'}
        </span>
      ),
    },
    {
      key: 'badges',
      label: 'Tags',
      render: (row: Record<string, unknown>) => (
        <div className="flex gap-1">
          {!!row.isNew && (
            <span className="text-[8px] font-inter tracking-widest uppercase text-or/70 border border-or/20 px-1.5 py-0.5">
              Nouveau
            </span>
          )}
          {!!row.isFeatured && (
            <span className="text-[8px] font-inter tracking-widest uppercase text-blanc/40 border border-blanc/10 px-1.5 py-0.5">
              Vedette
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      label: '',
      render: (row: Record<string, unknown>) => {
        const id = row.id as string;
        const isActive = row.isActive as boolean;
        const boundToggle = toggleProductStatus.bind(null, id, isActive);
        return (
          <div className="flex items-center gap-3">
            <Link
              href={`/admin/produits/${id}/modifier`}
              className="font-inter text-xs text-or hover:text-or-clair transition-colors"
            >
              Éditer
            </Link>
            <form action={boundToggle}>
              <button
                type="submit"
                className="font-inter text-xs text-blanc/30 hover:text-blanc/60 transition-colors"
              >
                {isActive ? 'Désactiver' : 'Activer'}
              </button>
            </form>
          </div>
        );
      },
    },
  ];

  const filterBase = '/admin/produits';
  const filters = [
    { label: 'Tous', href: filterBase, active: !filter },
    { label: 'Actifs', href: `${filterBase}?filter=active`, active: filter === 'active' },
    { label: 'Inactifs', href: `${filterBase}?filter=inactive`, active: filter === 'inactive' },
  ];

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-10">
        <div>
          <p className="font-inter text-[9px] uppercase tracking-[0.4em] text-or/60 mb-1">Catalogue</p>
          <h1 className="font-cormorant text-display-sm text-blanc font-light">Produits</h1>
        </div>
        <Link
          href="/admin/produits/nouveau"
          className="inline-flex items-center gap-2 h-10 px-6 font-inter text-xs tracking-widest uppercase bg-or text-noir hover:bg-or-clair transition-colors"
        >
          + Ajouter
        </Link>
      </div>

      {/* Filtres */}
      <div className="flex gap-1 mb-6">
        {filters.map((f) => (
          <Link
            key={f.href}
            href={f.href}
            className={`px-4 py-2 font-inter text-xs tracking-[0.2em] uppercase border transition-colors ${
              f.active
                ? 'bg-or/10 text-or border-or/20'
                : 'text-blanc/30 border-blanc/10 hover:text-blanc/60 hover:border-blanc/20'
            }`}
          >
            {f.label}
          </Link>
        ))}
        <span className="ml-auto font-inter text-xs text-blanc/20 flex items-center">
          {total} produit{total !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Tableau */}
      <AdminTable
        columns={columns}
        data={products as unknown as Record<string, unknown>[]}
        emptyLabel="Aucun produit"
      />

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
            const filterParam = filter ? `&filter=${filter}` : '';
            return (
              <Link
                key={p}
                href={`/admin/produits?page=${p}${filterParam}`}
                className={`w-8 h-8 flex items-center justify-center font-inter text-xs border transition-colors ${
                  p === page
                    ? 'bg-or/10 text-or border-or/20'
                    : 'text-blanc/30 border-blanc/10 hover:border-blanc/20'
                }`}
              >
                {p}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
