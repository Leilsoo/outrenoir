import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/content — retourne tout le contenu du site (public)
export async function GET() {
  try {
    const items = await prisma.siteContent.findMany({
      orderBy: [{ section: 'asc' }, { order: 'asc' }],
    });

    // Transforme en objet key→value pour usage frontend
    const content: Record<string, string> = {};
    for (const item of items) {
      content[item.key] = item.value;
    }

    return NextResponse.json(content, {
      headers: { 'Cache-Control': 's-maxage=60, stale-while-revalidate=300' },
    });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
