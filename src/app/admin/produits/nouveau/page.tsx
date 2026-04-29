import type { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import ProductForm from '@/components/admin/ProductForm';

export const metadata: Metadata = { title: 'Nouveau produit — Admin OUTRENOIR' };

export default async function AdminNouveauProduitPage() {
  const [categories, collections] = await Promise.all([
    prisma.category.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } }),
    prisma.collection.findMany({
      where: { isActive: true },
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    }),
  ]);

  return (
    <div>
      <div className="mb-10">
        <p className="font-inter text-[9px] uppercase tracking-[0.4em] text-or/60 mb-1">
          Catalogue — Nouveau
        </p>
        <h1 className="font-cormorant text-display-sm text-blanc font-light">
          Ajouter un produit
        </h1>
        <p className="font-inter text-xs text-blanc/30 mt-2">
          Remplissez les informations du produit. Les champs marqués * sont obligatoires.
        </p>
      </div>

      <ProductForm categories={categories} collections={collections} />
    </div>
  );
}
