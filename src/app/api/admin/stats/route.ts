import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    const [
      totalOrders,
      totalUsers,
      totalRevenue,
      recentOrders,
      lowStockCount,
      pendingOrders,
    ] = await Promise.all([
      prisma.order.count(),
      prisma.user.count({ where: { role: 'CUSTOMER' } }),
      prisma.order.aggregate({
        _sum: { total: true },
        where: { status: { in: ['DELIVERED', 'SHIPPED'] } },
      }),
      prisma.order.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: {
          orderNumber: true,
          total: true,
          status: true,
          createdAt: true,
          user: { select: { firstName: true, lastName: true, email: true } },
        },
      }),
      prisma.inventory.count({ where: { quantity: { lte: 3 } } }),
      prisma.order.count({ where: { status: 'PENDING' } }),
    ]);

    return NextResponse.json({
      totalOrders,
      totalUsers,
      totalRevenue: Number(totalRevenue._sum.total ?? 0),
      recentOrders,
      lowStockCount,
      pendingOrders,
    });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
