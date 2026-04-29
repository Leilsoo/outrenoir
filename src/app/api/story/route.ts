import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// ─── Types ────────────────────────────────────────────────────────────────────

export type StorySection = {
  number: string;
  label: string;
  title: string;
  content: string;
};

export type StoryData = {
  overline: string;
  title: string;
  image: string;
  quote: string;
  sections: [StorySection, StorySection, StorySection, StorySection];
  contactEmail: string;
  contactSocial: string;
  ctaLabel: string;
  ctaHref: string;
};

// ─── Defaults ─────────────────────────────────────────────────────────────────

const DEFAULTS: StoryData = {
  overline: 'La maison',
  title: 'Histoire',
  image: '',
  quote: '',
  sections: [
    {
      number: '01',
      label: 'Origine',
      title: "L'outrenoir",
      content:
        "Le nom vient de Pierre Soulages — peintre français, l'un des plus grands. Dans ses toiles, Soulages découvre que le noir n'est pas une couleur mais une surface. Il capte, réfléchit, transforme la lumière. Il l'appelle l'outrenoir : au-delà du noir.\n\nC'est depuis ce territoire que la maison opère. Pas un noir uniforme, pas une absence — mais un noir vivant, multiple, qui change selon la matière, la coupe, le corps qui le porte.",
    },
    {
      number: '02',
      label: 'Fondation',
      title: 'Paris, fin 2023',
      content:
        "OUTRENOIR est fondée à Paris fin 2023 par Aristote Luciani. La direction créative repose sur un constat simple : la mode contemporaine a perdu sa tension. Elle s'est ramollie dans l'excès décoratif ou dans la sobriété sans chair.\n\nOUTRENOIR cherche l'entre-deux. Des vêtements qui ont une présence physique — des objets textiles pensés comme des sculptures portées.\n\nLa marque naît à la frontière entre couture et prêt-à-porter, entre underground et luxe silencieux. Elle n'appartient pas à une catégorie. Elle construit la sienne.",
    },
    {
      number: '03',
      label: 'Esthétique',
      title: 'Structured silence.',
      content:
        "Les silhouettes sont structurées. Les coupes, architecturales. Le volume est contrôlé, jamais accidentel.\n\nL'influence de l'Art déco et de la modernité radicale traverse chaque pièce — une géométrie discrète, une rigueur dans le détail. Les matières sont choisies pour leur comportement face à la lumière : ce qui absorbe, ce qui révèle, ce qui crée une surface habitée.\n\nLa tension est centrale. Un tee-shirt barbelés n'est pas un tee-shirt imprimé — c'est une position. Un denim flare texturé n'est pas un jean — c'est une silhouette affirmée. Le vêtement comme objet, entre fonction et présence.",
    },
    {
      number: '04',
      label: 'Présence',
      title: 'Scène & vêtement',
      content:
        "Dès ses premiers mois, OUTRENOIR s'est imposé dans des espaces où la présence physique compte — scènes, performances, moments qui demandent un vêtement qui tient debout seul.\n\nPas de communication forcée. Une présence discrète, organique, qui s'installe dans les interstices de la culture contemporaine.",
    },
  ],
  contactEmail: 'contact@outrenoir.eu',
  contactSocial: '@0utrenoir',
  ctaLabel: 'Explorer la collection',
  ctaHref: '/boutique',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function buildStoryData(raw: Record<string, string>): StoryData {
  const g = (k: string, fallback: string) => raw[k] ?? fallback;

  return {
    overline: g('histoire.overline', DEFAULTS.overline),
    title: g('histoire.title', DEFAULTS.title),
    image: g('histoire.image', DEFAULTS.image),
    quote: g('histoire.quote', DEFAULTS.quote),
    sections: [1, 2, 3, 4].map((n) => ({
      number: g(`histoire.section${n}_number`, DEFAULTS.sections[n - 1].number),
      label: g(`histoire.section${n}_label`, DEFAULTS.sections[n - 1].label),
      title: g(`histoire.section${n}_title`, DEFAULTS.sections[n - 1].title),
      content: g(`histoire.section${n}_content`, DEFAULTS.sections[n - 1].content),
    })) as StoryData['sections'],
    contactEmail: g('histoire.contact_email', DEFAULTS.contactEmail),
    contactSocial: g('histoire.contact_social', DEFAULTS.contactSocial),
    ctaLabel: g('histoire.cta_label', DEFAULTS.ctaLabel),
    ctaHref: g('histoire.cta_href', DEFAULTS.ctaHref),
  };
}

// ─── GET /api/story ───────────────────────────────────────────────────────────

export async function GET() {
  try {
    const items = await prisma.siteContent.findMany({
      where: { section: 'histoire' },
      orderBy: { order: 'asc' },
    });

    const raw: Record<string, string> = {};
    for (const item of items) raw[item.key] = item.value;

    return NextResponse.json(buildStoryData(raw), {
      headers: { 'Cache-Control': 's-maxage=60, stale-while-revalidate=300' },
    });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// ─── PUT /api/story — admin uniquement ────────────────────────────────────────

const KEY_MAP: Record<string, string> = {
  overline: 'histoire.overline',
  title: 'histoire.title',
  image: 'histoire.image',
  quote: 'histoire.quote',
  section1_number: 'histoire.section1_number',
  section1_label: 'histoire.section1_label',
  section1_title: 'histoire.section1_title',
  section1_content: 'histoire.section1_content',
  section2_number: 'histoire.section2_number',
  section2_label: 'histoire.section2_label',
  section2_title: 'histoire.section2_title',
  section2_content: 'histoire.section2_content',
  section3_number: 'histoire.section3_number',
  section3_label: 'histoire.section3_label',
  section3_title: 'histoire.section3_title',
  section3_content: 'histoire.section3_content',
  section4_number: 'histoire.section4_number',
  section4_label: 'histoire.section4_label',
  section4_title: 'histoire.section4_title',
  section4_content: 'histoire.section4_content',
  contact_email: 'histoire.contact_email',
  contact_social: 'histoire.contact_social',
  cta_label: 'histoire.cta_label',
  cta_href: 'histoire.cta_href',
};

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }

  try {
    const body = await req.json();

    if (typeof body !== 'object' || body === null) {
      return NextResponse.json({ error: 'Corps invalide' }, { status: 400 });
    }

    const updates: Array<{ key: string; value: string }> = [];

    for (const [field, dbKey] of Object.entries(KEY_MAP)) {
      if (field in body) {
        const value = body[field];
        if (typeof value !== 'string') continue;
        if (value.length > 10000) {
          return NextResponse.json({ error: `Champ '${field}' trop long (max 10 000 caractères)` }, { status: 400 });
        }
        updates.push({ key: dbKey, value });
      }
    }

    if (updates.length === 0) {
      return NextResponse.json({ error: 'Aucun champ valide fourni' }, { status: 400 });
    }

    await Promise.all(
      updates.map(({ key, value }) =>
        prisma.siteContent.update({ where: { key }, data: { value } })
      )
    );

    return NextResponse.json({ updated: updates.length });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
