import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import OrderDetail, { type OrderDetailData } from '@/components/admin/OrderDetail';

type Props = { params: { id: string } };

export default async function AdminCommandeDetailPage({ params }: Props) {
  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: {
      user: { select: { id: true, email: true, firstName: true, lastName: true } },
      items: {
        include: {
          product: {
            select: {
              name: true,
              images: { where: { position: 0 }, take: 1 },
            },
          },
          variant: {
            select: {
              size: { select: { label: true } },
              color: { select: { label: true, hex: true } },
            },
          },
        },
      },
      payment: true,
      shippingAddress: true,
    },
  });

  if (!order) notFound();

  // Serialize — strip Date/Decimal before sending to Client Component
  const data: OrderDetailData = {
    id: order.id,
    orderNumber: order.orderNumber,
    createdAt: order.createdAt.toISOString(),
    status: order.status,
    trackingNumber: order.trackingNumber,
    notes: order.notes,
    shippingMethod: order.shippingMethod,
    subtotal: Number(order.subtotal),
    shippingCost: Number(order.shippingCost),
    total: Number(order.total),
    user: order.user,
    items: order.items.map((item) => ({
      id: item.id,
      productName: item.productName,
      variantInfo: item.variantInfo,
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice),
      total: Number(item.total),
      product: item.product
        ? { name: item.product.name, images: item.product.images }
        : null,
      variant: item.variant ?? null,
    })),
    payment: order.payment
      ? {
          id: order.payment.id,
          status: order.payment.status,
          provider: order.payment.provider,
          providerPaymentId: order.payment.providerPaymentId,
          amount: Number(order.payment.amount),
        }
      : null,
    shippingAddress: order.shippingAddress ?? null,
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-10">
        <div>
          <p className="font-inter text-[9px] uppercase tracking-[0.4em] text-or/60 mb-1">
            <Link href="/admin/commandes" className="hover:text-or transition-colors">
              Commandes
            </Link>{' '}
            / Détail
          </p>
          <h1 className="font-cormorant text-display-sm text-blanc font-light">
            {order.orderNumber}
          </h1>
        </div>
        <Link
          href="/admin/commandes"
          className="font-inter text-xs text-blanc/30 hover:text-blanc/60 transition-colors"
        >
          ← Retour à la liste
        </Link>
      </div>

      <OrderDetail order={data} />
    </div>
  );
}
