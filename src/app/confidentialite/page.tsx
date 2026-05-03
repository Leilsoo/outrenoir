import { prisma } from '@/lib/prisma';
import { getField } from '@/lib/utils';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Politique de confidentialité — OUTRENOIR',
};

export default async function ConfidentialitePage() {
  let title = 'POLITIQUE DE CONFIDENTIALITÉ';
  let content = 'Contenu en cours de rédaction.';
  let published = true;

  try {
    const page = await prisma.pageContent.findUnique({
      where: { slug: 'confidentialite' },
      include: {
        sections: {
          where: { isVisible: true },
          orderBy: { order: 'asc' },
          include: { fields: { orderBy: { order: 'asc' } } },
        },
      },
    });

    if (page) {
      published = page.isPublished;
      const fields = page.sections[0]?.fields ?? [];
      title = getField(fields, 'title', title);
      content = getField(fields, 'content', content);
    }
  } catch {
    // Fallback sur les valeurs par défaut
  }

  if (!published) {
    return (
      <main className="min-h-screen bg-noir flex items-center justify-center px-6">
        <p className="font-inter text-sm text-blanc/30 tracking-[0.2em]">
          Page en cours de rédaction
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-noir px-6 py-24 lg:py-32">
      <div className="max-w-3xl mx-auto">
        <p className="font-inter text-[9px] tracking-[0.5em] uppercase text-or/60 mb-6">
          Protection des données
        </p>
        <h1 className="font-cormorant text-display-md text-blanc font-light mb-12">
          {title}
        </h1>
        <div className="divider-or mb-12" />
        <div className="font-inter text-sm text-blanc/60 leading-relaxed whitespace-pre-line">
          {content || 'Contenu en cours de rédaction.'}
        </div>
      </div>
    </main>
  );
}
