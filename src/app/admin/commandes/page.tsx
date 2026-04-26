import { prisma } from '@/lib/prisma';
import AdminTable from '@/components/admin/AdminTable';
import { formatPrice, formatDate } from '@/lib/utils';

const statusLabels: Record<string, { label: string; color: string }> = {
  PENDING: { label: 'En attente', color: 'text-blanc/40' },
  PROCESSING: { label: 'En traitement', color: 'text-or' },
  SHIPPED: { label: 'Expédiée', color: 'text-blue-400' },
  DELIVERED: { label: 'Livrée', color: 'text-emerald-400' },
  CANCELLED: { label: 'Annulée', color: 'text-red-400' },
  REFUNDED: { label: 'Remboursée', color: 'text-blanc/30' },
};

export default async function AdminCommandesPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { firstName: true, lastName: true, email: true } },
      _count: { select: { items: true } },
    },
  });

  const columns = [
    { key: 'orderNumber', label: 'Numéro' },
    {
      key: 'user',
      label: 'Client',
      render: (row: Record<string, unknown>) => {
        const user = row.user as { firstName?: string; lastName?: string; email: string } | null;
        return user ? `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || user.email : 'Invité';
      },
    },
    {
      key: '_count',
      label: 'Articles',
      render: (row: Record<string, unknown>) => {
        const count = row._count as { items: number };
        return count.items;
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
      render: (row: Record<string, unknown>) => {
        const s = statusLabels[row.status as string] ?? { label: String(row.status), color: 'text-blanc' };
        return <span className={s.color}>{s.label}</span>;
      },
    },
    {
      key: 'createdAt',
      label: 'Date',
      render: (row: Record<string, unknown>) => formatDate(row.createdAt as Date),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-10">
        <div>
          <p className="font-inter text-[9px] uppercase tracking-[0.4em] text-or/60 mb-1">Gestion</p>
          <h1 className="font-cormorant text-display-sm text-blanc font-light">Commandes</h1>
        </div>
        <span className="font-inter text-xs text-blanc/30">{orders.length} commandes</span>
      </div>
      <AdminTable
        columns={columns}
        data={orders as unknown as Record<string, unknown>[]}
        emptyLabel="Aucune commande"
      />
    </div>
  );
}
