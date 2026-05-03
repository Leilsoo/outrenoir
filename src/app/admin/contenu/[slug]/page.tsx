import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import ContentEditor from '@/components/admin/ContentEditor';

export default async function AdminContenuSlugPage({
  params,
}: {
  params: { slug: string };
}) {
  const page = await prisma.pageContent.findUnique({
    where: { slug: params.slug },
    include: {
      sections: {
        orderBy: { order: 'asc' },
        include: { fields: { orderBy: { order: 'asc' } } },
      },
    },
  });

  if (!page) notFound();

  // Sérialise en objets simples pour le Client Component (pas de Date/Decimal)
  const data = {
    id: page.id,
    slug: page.slug,
    title: page.title,
    isPublished: page.isPublished,
    sections: page.sections.map((s) => ({
      id: s.id,
      type: s.type,
      title: s.title,
      order: s.order,
      isVisible: s.isVisible,
      fields: s.fields.map((f) => ({
        id: f.id,
        key: f.key,
        value: f.value,
        type: f.type,
        label: f.label,
        order: f.order,
      })),
    })),
  };

  return <ContentEditor page={data} />;
}
