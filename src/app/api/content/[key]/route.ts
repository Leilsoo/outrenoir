import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// GET /api/content/[key] — valeur d'une clé spécifique
export async function GET(
  _req: NextRequest,
  { params }: { params: { key: string } }
) {
  try {
    const item = await prisma.siteContent.findUnique({
      where: { key: params.key },
    });
    if (!item) return NextResponse.json({ error: 'Clé introuvable' }, { status: 404 });
    return NextResponse.json(item);
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// PUT /api/content/[key] — mise à jour (admin seulement)
export async function PUT(
  req: NextRequest,
  { params }: { params: { key: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { value } = body;

    if (typeof value !== 'string') {
      return NextResponse.json({ error: 'Valeur invalide' }, { status: 400 });
    }

    // Limite la taille pour éviter les abus
    if (value.length > 10000) {
      return NextResponse.json({ error: 'Valeur trop longue' }, { status: 400 });
    }

    const item = await prisma.siteContent.update({
      where: { key: params.key },
      data: { value },
    });

    return NextResponse.json(item);
  } catch {
    return NextResponse.json({ error: 'Clé introuvable ou erreur serveur' }, { status: 500 });
  }
}
