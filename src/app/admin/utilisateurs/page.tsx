import { prisma } from '@/lib/prisma';
import AdminTable from '@/components/admin/AdminTable';
import { formatDate } from '@/lib/utils';

export default async function AdminUtilisateursPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
      createdAt: true,
      _count: { select: { orders: true } },
    },
  });

  const columns = [
    {
      key: 'name',
      label: 'Nom',
      render: (row: Record<string, unknown>) =>
        `${row.firstName ?? ''} ${row.lastName ?? ''}`.trim() || '—',
    },
    { key: 'email', label: 'Email' },
    {
      key: 'role',
      label: 'Rôle',
      render: (row: Record<string, unknown>) => (
        <span className={row.role === 'ADMIN' ? 'text-or' : 'text-blanc/50'}>
          {String(row.role)}
        </span>
      ),
    },
    {
      key: '_count',
      label: 'Commandes',
      render: (row: Record<string, unknown>) => {
        const count = row._count as { orders: number };
        return count.orders;
      },
    },
    {
      key: 'createdAt',
      label: 'Inscription',
      render: (row: Record<string, unknown>) => formatDate(row.createdAt as Date),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-10">
        <div>
          <p className="font-inter text-[9px] uppercase tracking-[0.4em] text-or/60 mb-1">Gestion</p>
          <h1 className="font-cormorant text-display-sm text-blanc font-light">Utilisateurs</h1>
        </div>
        <span className="font-inter text-xs text-blanc/30">{users.length} utilisateurs</span>
      </div>
      <AdminTable
        columns={columns}
        data={users as unknown as Record<string, unknown>[]}
        emptyLabel="Aucun utilisateur"
      />
    </div>
  );
}
