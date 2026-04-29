import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import ContentEditor from '@/components/admin/ContentEditor';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Éditeur de contenu — OUTRENOIR' };

export default async function ContentPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== 'ADMIN') {
    redirect('/connexion');
  }

  const items = await prisma.siteContent.findMany({
    orderBy: [{ section: 'asc' }, { order: 'asc' }],
  });

  // Grouper par section
  const sections: Record<string, typeof items> = {};
  for (const item of items) {
    if (!sections[item.section]) sections[item.section] = [];
    sections[item.section].push(item);
  }

  return <ContentEditor sections={sections} />;
}
