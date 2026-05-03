import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import AdminTable from '@/components/admin/AdminTable';
import { formatPrice, formatDate } from '@/lib/utils';
import { OrderStatus } from '@prisma/client';

type PageProps = {
  searchParams?: { status?: string; search?: string; page?: string };
};

const STATUS_META: Record<
  OrderStatus,
  { label: string; textCls: string; borderCls: string; bgCls: string }
> = {
  PENDING:    { label: 'En attente',      textCls: 'text-blanc/40',    borderCls: 'border-blanc/15',   bgCls: 'bg-blanc/5' },
  CONFIRMED:  { label: 'Confirmée',       textCls: 'text-blue-400',    borderCls: 'border-blue-400/30', bgCls: 'bg-blue-400/5' },
  PROCESSING: { label: 'En préparation',  textCls: 'text-amber-400',   borderCls: 'border-amber-400/30',bgCls: 'bg-amber-400/5' },
  SHIPPED:    { label: 'Expédiée',        textCls: 'text-violet-400',  borderCls: 'border-violet-400/30',bgCls: 'bg-violet-400/5' },
  DELIVERED:  { label: 'Livrée',          textCls: 'text-emerald-400', borderCls: 'border-emerald-400/30',bgCls: 'bg-emerald-400/5' },
  CANCELLED:  { label: 'Annulée',         textCls: 'text-red-400',     borderCls: 'border-red-400/30', bgCls: 'bg-red-400/5' },
  REFUNDED:   { label: 'Remboursée',      textCls: 'text-or/70',       borderCls: 'border-or/20',      bgCls: 'bg-or/5' },
};

const PAYMENT_META: Record<string, { label: string; cls: string }> = {
  PENDING:    { label: 'En attente',  cls: 'text-blanc/40' },
  PROCESSING: { label: 'En cours',   cls: 'text-amber-400' },
  SUCCEEDED:  { label: 'Payé',       cls: 'text-emerald-400' },
  FAILED:     { label: 'Échoué',     cls: 'text-red-400' },
  REFUNDED:   { label: 'Remboursé',  cls: 'text-or/70' },
  CANCELLED:  { label: 'Annulé',     cls: 'text-blanc/30' },
};

export default async function AdminCommandesPage({ searchParams }: PageProps) {
  const page = Math.max(1, parseInt(searchParams?.page ?? '1'));
  const limit = 20;
  const statusFilter = searchParams?.status as OrderStatus | undefined;
  const search = searchParams?.search?.trim();

  const where = {
    ...(statusFilter && Object.keys(STATUS_META).includes(statusFilter) && { status: statusFilter }),
    ...(search && {
      OR: [
        { orderNumber: { contains: search, mode: 'insensitive' as const } },
        { user: { email: { contains: search, mode: 'insensitive' as const } } },
      ],
    }),
  };

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { email: true, firstName: true, lastName: true } },
        _count: { select: { items: true } },
        payment: { select: { status: true } },
      },
    }),
    prisma.order.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  const columns = [
    {
      key: 'orderNumber',
      label: 'N° Commande',
      render: (row: Record<string, unknown>) => (
        <span className="font-mono text-xs text-or/80">{row.orderNumber as string}</span>
      ),
    },
    {
      key: 'user',
      label: 'Client',
      render: (row: Record<string, unknown>) => {
        const user = row.user as { email: string; firstName?: string; lastName?: string } | null;
        if (!user) return <span className="text-blanc/30">Invité</span>;
        const name = [user.firstName, user.lastName].filter(Boolean).join(' ');
        return (
          <div>
            {name && <p className="text-blanc/70 text-xs">{name}</p>}
            <p className="text-blanc/40 text-[10px]">{user.email}</p>
          </div>
        );
      },
    },
    {
      key: 'createdAt',
      label: 'Date',
      render: (row: Record<string, unknown>) => (
        <span className="text-blanc/40 text-xs">{formatDate(row.createdAt as Date)}</span>
      ),
    },
    {
      key: '_count',
      label: 'Articles',
      render: (row: Record<string, unknown>) => {
        const c = row._count as { items: number };
        return <span className="text-blanc/50 text-xs">{c.items}</span>;
      },
    },
    {
      key: 'total',
      label: 'Total',
      render: (row: Record<string, unknown>) => (
        <span className="font-inter text-sm text-blanc/80">{formatPrice(Number(row.total))}</span>
      ),
    },
    {
      key: 'status',
      label: 'Statut commande',
      render: (row: Record<string, unknown>) => {
        const meta = STATUS_META[row.status as OrderStatus];
        if (!meta) return null;
        return (
          <span
            className={`font-inter text-[9px] tracking-[0.25em] uppercase px-2 py-0.5 border ${meta.textCls} ${meta.borderCls} ${meta.bgCls}`}
          >
            {meta.label}
          </span>
        );
      },
    },
    {
      key: 'payment',
      label: 'Paiement',
      render: (row: Record<string, unknown>) => {
        const pay = row.payment as { status: string } | null;
        if (!pay) return <span className="text-blanc/20 text-xs">—</span>;
        const meta = PAYMENT_META[pay.status] ?? { label: pay.status, cls: 'text-blanc/40' };
        return <span className={`font-inter text-[10px] ${meta.cls}`}>{meta.label}</span>;
      },
    },
    {
      key: 'actions',
      label: '',
      render: (row: Record<string, unknown>) => (
        <Link
          href={`/admin/commandes/${row.id as string}`}
          className="font-inter text-xs text-or hover:text-or-clair transition-colors"
        >
          Voir détail
        </Link>
      ),
    },
  ];

  const baseUrl = '/admin/commandes';

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-10">
        <div>
          <p className="font-inter text-[9px] uppercase tracking-[0.4em] text-or/60 mb-1">Gestion</p>
          <h1 className="font-cormorant text-display-sm text-blanc font-light">Commandes</h1>
        </div>
        <span className="font-inter text-xs text-blanc/20">{total} commande{total !== 1 ? 's' : ''}</span>
      </div>

      {/* Filtres + Recherche */}
      <form method="GET" className="flex flex-wrap gap-3 mb-6">
        <input
          type="text"
          name="search"
          defaultValue={search}
          placeholder="N° commande ou email…"
          className="h-9 bg-noir border border-blanc/10 text-blanc/80 font-inter text-xs px-3 focus:outline-none focus:border-or/40 placeholder:text-blanc/20 w-64"
        />
        <select
          name="status"
          defaultValue={statusFilter ?? ''}
          className="h-9 bg-noir border border-blanc/10 text-blanc/60 font-inter text-xs px-3 focus:outline-none focus:border-or/40"
        >
          <option value="">Tous les statuts</option>
          {(Object.keys(STATUS_META) as OrderStatus[]).map((s) => (
            <option key={s} value={s}>
              {STATUS_META[s].label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="h-9 px-5 font-inter text-xs tracking-widest uppercase bg-or/10 text-or border border-or/20 hover:bg-or/15 transition-colors"
        >
          Filtrer
        </button>
        {(search || statusFilter) && (
          <a
            href={baseUrl}
            className="h-9 px-4 flex items-center font-inter text-xs text-blanc/30 border border-blanc/10 hover:text-blanc/50 transition-colors"
          >
            Réinitialiser
          </a>
        )}
      </form>

      {/* Tableau */}
      <AdminTable
        columns={columns}
        data={orders as unknown as Record<string, unknown>[]}
        emptyLabel="Aucune commande"
      />

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
            const qs = new URLSearchParams({
              page: String(p),
              ...(statusFilter && { status: statusFilter }),
              ...(search && { search }),
            }).toString();
            return (
              <Link
                key={p}
                href={`${baseUrl}?${qs}`}
                className={`w-8 h-8 flex items-center justify-center font-inter text-xs border transition-colors ${
                  p === page
                    ? 'bg-or/10 text-or border-or/20'
                    : 'text-blanc/30 border-blanc/10 hover:border-blanc/20'
                }`}
              >
                {p}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
