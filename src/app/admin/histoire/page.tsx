import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import ContentEditor from '@/components/admin/ContentEditor';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: "Page Histoire — OUTRENOIR Admin" };

export default async function AdminHistoirePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== 'ADMIN') {
    redirect('/connexion');
  }

  const items = await prisma.siteContent.findMany({
    where: { section: 'histoire' },
    orderBy: { order: 'asc' },
  });

  return <ContentEditor sections={{ histoire: items }} />;
}
