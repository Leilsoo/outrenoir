import { prisma } from '@/lib/prisma';
import AdminTable from '@/components/admin/AdminTable';
import { formatPrice } from '@/lib/utils';
import Image from 'next/image';
import Link from 'next/link';
import DeleteProductButton from '@/components/admin/DeleteProductButton';

export default async function AdminProduitsPage() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      images: { take: 1 },
      category: true,
      _count: { select: { variants: true } },
    },
  });

  const columns = [
    {
      key: 'image',
      label: '',
      render: (row: Record<string, unknown>) => {
        const images = row.images as { url: string; alt?: string }[];
        return images[0] ? (
          <div className="relative w-10 h-12 bg-anthracite overflow-hidden">
            <Image src={images[0].url} alt={images[0].alt ?? ''} fill className="object-cover" sizes="40px" />
          </div>
        ) : (
          <div className="w-10 h-12 bg-anthracite" />
        );
      },
    },
    { key: 'name', label: 'Produit' },
    {
      key: 'category',
      label: 'Catégorie',
      render: (row: Record<string, unknown>) => {
        const cat = row.category as { name: string } | null;
        return cat?.name ?? '—';
      },
    },
    {
      key: 'price',
      label: 'Prix',
      render: (row: Record<string, unknown>) => formatPrice(Number(row.price)),
    },
    {
      key: '_count',
      label: 'Variantes',
      render: (row: Record<string, unknown>) => {
        const count = row._count as { variants: number };
        return count.variants;
      },
    },
    {
      key: 'isActive',
      label: 'Statut',
      render: (row: Record<string, unknown>) => (
        <span className={row.isActive ? 'text-emerald-400' : 'text-blanc/30'}>
          {row.isActive ? 'Actif' : 'Inactif'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: '',
      render: (row: Record<string, unknown>) => (
        <div className="flex items-center gap-4">
          <a
            href={`/admin/produits/${row.id}/editer`}
            className="font-inter text-xs text-blanc/40 hover:text-blanc transition-colors"
          >
            Éditer
          </a>
          <a
            href={`/boutique/${row.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-inter text-xs text-or hover:text-or-clair transition-colors"
          >
            Voir →
          </a>
          <DeleteProductButton
            productId={String(row.id)}
            productName={String(row.name)}
          />
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-10">
        <div>
          <p className="font-inter text-[9px] uppercase tracking-[0.4em] text-or/60 mb-1">Catalogue</p>
          <h1 className="font-cormorant text-display-sm text-blanc font-light">Produits</h1>
        </div>
        <div className="flex items-center gap-4">
          <span className="font-inter text-xs text-blanc/30">{products.length} produits</span>
          <Link
            href="/admin/produits/nouveau"
            className="flex items-center gap-2 bg-or text-noir px-5 py-2.5 font-inter text-[10px] font-semibold uppercase tracking-[0.2em] hover:bg-or-clair transition-colors"
          >
            + Nouveau produit
          </Link>
        </div>
      </div>
      <AdminTable
        columns={columns}
        data={products as unknown as Record<string, unknown>[]}
        emptyLabel="Aucun produit"
      />
    </div>
  );
}
