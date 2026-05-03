import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import AdminTable from '@/components/admin/AdminTable';

export default async function AdminContenuPage() {
  const pages = await prisma.pageContent.findMany({
    orderBy: { slug: 'asc' },
    include: { _count: { select: { sections: true } } },
  });

  const columns = [
    { key: 'title', label: 'Nom' },
    { key: 'slug', label: 'Slug' },
    {
      key: '_count',
      label: 'Sections',
      render: (row: Record<string, unknown>) => {
        const c = row._count as { sections: number };
        return c.sections;
      },
    },
    {
      key: 'isPublished',
      label: 'Statut',
      render: (row: Record<string, unknown>) => (
        <span
          className={`font-inter text-[9px] tracking-[0.25em] uppercase px-2 py-0.5 border ${
            row.isPublished
              ? 'text-emerald-400 border-emerald-400/30 bg-emerald-400/5'
              : 'text-blanc/30 border-blanc/10'
          }`}
        >
          {row.isPublished ? 'Publié' : 'Brouillon'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: '',
      render: (row: Record<string, unknown>) => (
        <Link
          href={`/admin/contenu/${row.slug}`}
          className="font-inter text-xs text-or hover:text-or-clair transition-colors"
        >
          Éditer →
        </Link>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-10">
        <div>
          <p className="font-inter text-[9px] uppercase tracking-[0.4em] text-or/60 mb-1">CMS</p>
          <h1 className="font-cormorant text-display-sm text-blanc font-light">
            Contenu des pages
          </h1>
        </div>
        <span className="font-inter text-xs text-blanc/30">{pages.length} pages</span>
      </div>
      <AdminTable
        columns={columns}
        data={pages as unknown as Record<string, unknown>[]}
        emptyLabel="Aucune page configurée"
      />
    </div>
  );
}
