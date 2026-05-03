import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Rendu côté serveur : pas de cache statique, toujours fraîchement depuis la DB
export const dynamic = 'force-dynamic';

// GET /api/content/[slug] — contenu public d'une page (sections visibles, triées)
// Pas d'auth requise — utilisé par les Server Components pour le rendu des pages
export async function GET(
  _req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const page = await prisma.pageContent.findUnique({
      where: { slug: params.slug, isPublished: true },
      include: {
        sections: {
          where: { isVisible: true },
          orderBy: { order: 'asc' },
          include: { fields: { orderBy: { order: 'asc' } } },
        },
      },
    });

    if (!page) return NextResponse.json({ error: 'Page introuvable' }, { status: 404 });

    return NextResponse.json({ sections: page.sections });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
