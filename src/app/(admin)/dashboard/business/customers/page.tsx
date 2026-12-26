import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import prisma from '@/infrastructure/db/client';
import Customers from '@/features/dashboard/business/components/main/sections/customers/Customers';

export const metadata = { title: 'Clientes' };

export default async function CustomersPage() {
  const session = await getServerSession(authOptions);
  const tenant = session?.user?.tenantId
    ? await prisma.tenant.findUnique({
        where: { tenantId: session.user.tenantId },
        select: { businessName: true },
      })
    : null;

  return <Customers businessName={tenant?.businessName} />;
}
