import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const putSchema = z.object({
  sectionId: z.string(),
  fields: z.array(z.object({ key: z.string(), value: z.string() })).min(1),
});

const patchSchema = z.object({
  sections: z.array(
    z.object({
      id: z.string(),
      order: z.number().int().min(0),
      isVisible: z.boolean().optional(),
    })
  ).min(1),
});

// Vérifie que le rôle est ADMIN ou SUPER_ADMIN
function isAdmin(role: string) {
  return ['ADMIN', 'SUPER_ADMIN'].includes(role);
}

// GET /api/admin/content/[slug] — page complète avec sections et champs triés
export async function GET(
  _req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || !isAdmin(session.user.role)) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    const page = await prisma.pageContent.findUnique({
      where: { slug: params.slug },
      include: {
        sections: {
          orderBy: { order: 'asc' },
          include: { fields: { orderBy: { order: 'asc' } } },
        },
      },
    });

    if (!page) return NextResponse.json({ error: 'Page introuvable' }, { status: 404 });

    return NextResponse.json({ page });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// PUT /api/admin/content/[slug] — met à jour les champs d'une section (upsert)
// Body : { sectionId: string, fields: { key: string, value: string }[] }
export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || !isAdmin(session.user.role)) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    const body = await req.json();
    const parsed = putSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Données invalides' }, { status: 400 });
    }

    const { sectionId, fields } = parsed.data;

    // Upsert chaque champ dans une transaction atomique
    await prisma.$transaction(
      fields.map(({ key, value }) =>
        prisma.sectionField.upsert({
          where: { sectionId_key: { sectionId, key } },
          update: { value },
          // Si le champ n'existe pas encore (cas rare), on le crée avec des métadonnées minimales
          create: { sectionId, key, value, type: 'text', label: key, order: 0 },
        })
      )
    );

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// PATCH /api/admin/content/[slug] — réordonne les sections d'une page
// Body : { sections: { id: string, order: number }[] }
export async function PATCH(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || !isAdmin(session.user.role)) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Données invalides' }, { status: 400 });
    }

    await prisma.$transaction(
      parsed.data.sections.map(({ id, order, isVisible }) =>
        prisma.section.update({
          where: { id },
          data: { order, ...(isVisible !== undefined && { isVisible }) },
        })
      )
    );

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
