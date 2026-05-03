import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import ConfirmationPoller from '@/components/checkout/ConfirmationPoller';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Commande confirmée' };

type Props = {
  searchParams?: { orderId?: string };
};

export default async function ConfirmationPage({ searchParams }: Props) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect('/connexion');

  const orderId = searchParams?.orderId;
  if (!orderId) redirect('/compte/commandes');

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { payment: { select: { status: true } } },
  });

  // Vérifie que la commande appartient à l'utilisateur connecté
  if (!order || order.userId !== session.user.id) {
    redirect('/compte/commandes');
  }

  const paymentStatus = order.payment?.status ?? 'PENDING';

  return (
    <div className="pt-28 pb-24 min-h-screen">
      <div className="max-w-screen-sm mx-auto px-6">
        <ConfirmationPoller
          orderId={order.id}
          initialPaymentStatus={paymentStatus}
          order={{
            id: order.id,
            orderNumber: order.orderNumber,
            createdAt: order.createdAt.toISOString(),
            total: Number(order.total),
          }}
        />
      </div>
    </div>
  );
}
