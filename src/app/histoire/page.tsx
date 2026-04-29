import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export const metadata: Metadata = {
  title: 'Histoire',
  description:
    "OUTRENOIR — Maison parisienne fondée en 2023. Construction textile expérimentale. Direction créative Aristote Luciani. L'outrenoir comme matière de lumière.",
};

// ─── Defaults ─────────────────────────────────────────────────────────────────

const SECTION_DEFAULTS = [
  {
    number: '01', label: 'Origine', title: "L'outrenoir",
    content: "Le nom vient de Pierre Soulages — peintre français, l'un des plus grands. Dans ses toiles, Soulages découvre que le noir n'est pas une couleur mais une surface. Il capte, réfléchit, transforme la lumière. Il l'appelle l'outrenoir : au-delà du noir.\n\nC'est depuis ce territoire que la maison opère. Pas un noir uniforme, pas une absence — mais un noir vivant, multiple, qui change selon la matière, la coupe, le corps qui le porte.",
  },
  {
    number: '02', label: 'Fondation', title: 'Paris, fin 2023',
    content: "OUTRENOIR est fondée à Paris fin 2023 par Aristote Luciani. La direction créative repose sur un constat simple : la mode contemporaine a perdu sa tension. Elle s'est ramollie dans l'excès décoratif ou dans la sobriété sans chair.\n\nOUTRENOIR cherche l'entre-deux. Des vêtements qui ont une présence physique — des objets textiles pensés comme des sculptures portées.\n\nLa marque naît à la frontière entre couture et prêt-à-porter, entre underground et luxe silencieux. Elle n'appartient pas à une catégorie. Elle construit la sienne.",
  },
  {
    number: '03', label: 'Esthétique', title: 'Structured silence.',
    content: "Les silhouettes sont structurées. Les coupes, architecturales. Le volume est contrôlé, jamais accidentel.\n\nL'influence de l'Art déco et de la modernité radicale traverse chaque pièce — une géométrie discrète, une rigueur dans le détail. Les matières sont choisies pour leur comportement face à la lumière : ce qui absorbe, ce qui révèle, ce qui crée une surface habitée.\n\nLa tension est centrale. Un tee-shirt barbelés n'est pas un tee-shirt imprimé — c'est une position. Un denim flare texturé n'est pas un jean — c'est une silhouette affirmée. Le vêtement comme objet, entre fonction et présence.",
  },
  {
    number: '04', label: 'Présence', title: 'Scène & vêtement',
    content: "Dès ses premiers mois, OUTRENOIR s'est imposé dans des espaces où la présence physique compte — scènes, performances, moments qui demandent un vêtement qui tient debout seul.\n\nPas de communication forcée. Une présence discrète, organique, qui s'installe dans les interstices de la culture contemporaine.",
  },
];

// ─── Data fetching ────────────────────────────────────────────────────────────

async function getHistoireContent(): Promise<Record<string, string>> {
  try {
    const items = await prisma.siteContent.findMany({
      where: { section: 'histoire' },
      orderBy: { order: 'asc' },
    });
    const map: Record<string, string> = {};
    for (const item of items) map[item.key] = item.value;
    return map;
  } catch {
    return {};
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

export default async function HistoirePage() {
  const cms = await getHistoireContent();

  const g = (k: string, fallback = '') => cms[k] ?? fallback;

  const overline = g('histoire.overline', 'La maison');
  const title = g('histoire.title', 'Histoire');
  const image = g('histoire.image');
  const quote = g('histoire.quote');
  const contactEmail = g('histoire.contact_email', 'contact@outrenoir.eu');
  const contactSocial = g('histoire.contact_social', '@0utrenoir');
  const ctaLabel = g('histoire.cta_label', 'Explorer la collection');
  const ctaHref = g('histoire.cta_href', '/boutique');

  const sections = SECTION_DEFAULTS.map((def, i) => ({
    number: g(`histoire.section${i + 1}_number`, def.number),
    label: g(`histoire.section${i + 1}_label`, def.label),
    title: g(`histoire.section${i + 1}_title`, def.title),
    content: g(`histoire.section${i + 1}_content`, def.content),
  }));

  return (
    <div className="pt-28 pb-32 min-h-screen bg-noir">
      <div className="max-w-screen-md mx-auto px-6 lg:px-10">

        {/* Header */}
        <div className="mb-24">
          <p className="text-[9px] font-inter tracking-[0.5em] uppercase text-or/60 mb-6">
            {overline}
          </p>
          <h1 className="font-cormorant text-display-lg text-blanc font-light leading-none mb-8">
            {title}
          </h1>
          <div className="w-12 h-px bg-or/40" />
        </div>

        {/* Image principale (optionnelle) */}
        {image && (
          <div className="relative w-full aspect-[16/7] mb-20 overflow-hidden">
            <Image
              src={image}
              alt={title}
              fill
              className="object-cover"
              priority
              unoptimized={image.startsWith('http')}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-noir/40 to-transparent" />
          </div>
        )}

        {/* Sections de contenu */}
        {sections.map((section, index) => (
          <div key={section.number}>
            <section className="mb-20">
              <p className="text-[9px] font-inter tracking-[0.4em] uppercase text-blanc/30 mb-6">
                {section.number} — {section.label}
              </p>
              <h2 className="font-cormorant text-2xl text-blanc font-light mb-6 italic">
                {section.title}
              </h2>
              <div className="space-y-5 font-inter text-sm text-blanc/60 leading-relaxed">
                {section.content.split('\n\n').map((paragraph, pIdx) => (
                  <p key={pIdx}>{paragraph}</p>
                ))}
              </div>
            </section>

            {/* Citation intercalée après la section 2 (optionnelle) */}
            {index === 1 && quote && (
              <blockquote className="border-l-2 border-or/40 pl-6 mb-20">
                <p className="font-cormorant text-xl text-blanc/70 font-light italic leading-relaxed">
                  &ldquo;{quote}&rdquo;
                </p>
              </blockquote>
            )}

            {index < sections.length - 1 && (
              <div className="border-t border-blanc/5 mb-20" />
            )}
          </div>
        ))}

        <div className="border-t border-blanc/5 mb-20" />

        {/* CTA + contact */}
        <section className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-8">
          <div>
            <p className="text-[9px] font-inter tracking-[0.4em] uppercase text-blanc/30 mb-3">
              Contact
            </p>
            <a
              href={`mailto:${contactEmail}`}
              className="font-inter text-sm text-blanc/50 hover:text-or transition-colors"
            >
              {contactEmail}
            </a>
            <p className="font-inter text-xs text-blanc/20 mt-1">
              {contactSocial}
            </p>
          </div>
          <Link
            href={ctaHref}
            className="group flex items-center gap-4 border border-blanc/20 px-8 py-4 hover:border-or/50 transition-colors"
          >
            <span className="font-inter text-xs tracking-[0.2em] uppercase text-blanc/60 group-hover:text-blanc transition-colors">
              {ctaLabel}
            </span>
            <span className="text-blanc/20 group-hover:text-or transition-colors">→</span>
          </Link>
        </section>

      </div>
    </div>
  );
}
