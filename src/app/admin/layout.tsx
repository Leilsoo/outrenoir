import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import AdminSidebar from '@/components/admin/AdminSidebar';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Administration — OUTRENOIR' };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== 'ADMIN') {
    redirect('/connexion?callbackUrl=/admin');
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row pt-16 lg:pt-20">
      <AdminSidebar />
      <main className="flex-1 p-4 md:p-8 bg-noir overflow-y-auto min-w-0">{children}</main>
    </div>
  );
}
