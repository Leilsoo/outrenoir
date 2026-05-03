'use server';

import { revalidatePath } from 'next/cache';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function toggleProductStatus(id: string, currentIsActive: boolean): Promise<void> {
  const session = await getServerSession(authOptions);
  if (!session?.user || !['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)) {
    throw new Error('Non autorisé');
  }
  await prisma.product.update({
    where: { id },
    data: { isActive: !currentIsActive },
  });
  revalidatePath('/admin/produits');
}
