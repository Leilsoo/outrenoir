import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import ProductForm, { type ReferenceData } from '@/components/admin/ProductForm';

export default async function NouveauProduitPage() {
  const [categories, collections, sizes, colors] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } }),
    prisma.collection.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
      select: { id: true, name: true },
    }),
    prisma.size.findMany({ orderBy: { order: 'asc' }, select: { id: true, name: true, label: true } }),
    prisma.color.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, label: true, hex: true },
    }),
  ]);

  const refData: ReferenceData = { categories, collections, sizes, colors };

  return (
    <div>
      <div className="flex items-center justify-between mb-10">
        <div>
          <p className="font-inter text-[9px] uppercase tracking-[0.4em] text-or/60 mb-1">
            <Link href="/admin/produits" className="hover:text-or transition-colors">
              Produits
            </Link>{' '}
            / Nouveau
          </p>
          <h1 className="font-cormorant text-display-sm text-blanc font-light">Nouveau produit</h1>
        </div>
      </div>

      <ProductForm refData={refData} />
    </div>
  );
}
