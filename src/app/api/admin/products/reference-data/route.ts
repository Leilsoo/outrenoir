import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/admin/products/reference-data — catégories, collections, tailles, couleurs
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || !['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    const [categories, collections, sizes, colors] = await Promise.all([
      prisma.category.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } }),
      prisma.collection.findMany({
        where: { isActive: true },
        orderBy: { name: 'asc' },
        select: { id: true, name: true },
      }),
      prisma.size.findMany({
        orderBy: { order: 'asc' },
        select: { id: true, name: true, label: true },
      }),
      prisma.color.findMany({
        orderBy: { name: 'asc' },
        select: { id: true, name: true, label: true, hex: true },
      }),
    ]);

    return NextResponse.json({ categories, collections, sizes, colors });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
