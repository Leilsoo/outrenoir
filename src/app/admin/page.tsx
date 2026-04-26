import { prisma } from '@/lib/prisma';
import StatsCard from '@/components/admin/StatsCard';
import AdminTable from '@/components/admin/AdminTable';
import { formatPrice, formatDate } from '@/lib/utils';
import { ShoppingBag, Users, TrendingUp, AlertTriangle } from 'lucide-react';

async function getDashboardStats() {
  const [totalOrders, totalUsers, revenue, recentOrders, lowStock, pendingOrders] = await Promise.all([
    prisma.order.count(),
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    prisma.order.aggregate({
      _sum: { total: true },
      where: { status: { in: ['DELIVERED', 'SHIPPED'] } },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      take: 8,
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

  return {
    totalOrders,
    totalUsers,
    totalRevenue: Number(revenue._sum.total ?? 0),
    recentOrders,
    lowStock,
    pendingOrders,
  };
}

const statusColors: Record<string, string> = {
  PENDING: 'text-blanc/40',
  PROCESSING: 'text-or',
  SHIPPED: 'text-blue-400',
  DELIVERED: 'text-emerald-400',
  CANCELLED: 'text-red-400',
};

const statusLabels: Record<string, string> = {
  PENDING: 'En attente',
  PROCESSING: 'En traitement',
  SHIPPED: 'Expédiée',
  DELIVERED: 'Livrée',
  CANCELLED: 'Annulée',
};

export default async function AdminDashboard() {
  const stats = await getDashboardStats();

  const orderColumns = [
    { key: 'orderNumber', label: 'Commande' },
    {
      key: 'user',
      label: 'Client',
      render: (row: Record<string, unknown>) => {
        const user = row.user as { firstName?: string; lastName?: string; email?: string } | null;
        return user ? `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || user.email : 'Invité';
      },
    },
    {
      key: 'total',
      label: 'Montant',
      render: (row: Record<string, unknown>) => formatPrice(Number(row.total)),
    },
    {
      key: 'status',
      label: 'Statut',
      render: (row: Record<string, unknown>) => (
        <span className={statusColors[row.status as string] ?? 'text-blanc/40'}>
          {statusLabels[row.status as string] ?? String(row.status)}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Date',
      render: (row: Record<string, unknown>) => formatDate(row.createdAt as Date),
    },
  ];

  return (
    <div>
      <div className="mb-10">
        <p className="font-inter text-[9px] uppercase tracking-[0.4em] text-or/60 mb-1">Administration</p>
        <h1 className="font-cormorant text-display-sm text-blanc font-light">Tableau de bord</h1>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <StatsCard
          title="Chiffre d'affaires"
          value={formatPrice(stats.totalRevenue)}
          icon={TrendingUp}
          accent
        />
        <StatsCard
          title="Commandes"
          value={stats.totalOrders}
          subtitle={`${stats.pendingOrders} en attente`}
          icon={ShoppingBag}
        />
        <StatsCard
          title="Clients"
          value={stats.totalUsers}
          icon={Users}
        />
        <StatsCard
          title="Stocks faibles"
          value={stats.lowStock}
          subtitle="produits < 3 unités"
          icon={AlertTriangle}
        />
      </div>

      <div>
        <h2 className="font-cormorant text-xl text-blanc mb-4">Dernières commandes</h2>
        <AdminTable
          columns={orderColumns}
          data={stats.recentOrders as unknown as Record<string, unknown>[]}
          emptyLabel="Aucune commande"
        />
      </div>
    </div>
  );
}
