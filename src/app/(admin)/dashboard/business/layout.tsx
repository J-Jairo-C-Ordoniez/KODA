import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";

import { authOptions } from "@/lib/auth";
import { getDashboardHomeByRole } from "@/lib/dashboardRoutes";
import prisma from "@/infrastructure/db/client";
import Sidebar from "@/features/dashboard/business/components/sidebar/Sidebar";
import TabBar from "@/features/dashboard/business/components/sidebar/TabBar";
import MobileUserMenu from "@/features/dashboard/business/components/sidebar/MobileUserMenu";

export default async function BusinessDashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/login");
  }

  if (session.user.suspended) {
    redirect("/suspended");
  }

  if (session.user.role !== "admin") {
    redirect(getDashboardHomeByRole(session.user.role));
  }

  const tenant = session.user.tenantId
    ? await prisma.tenant.findUnique({
        where: { tenantId: session.user.tenantId },
        select: {
          status: true,
          subscription: {
            select: {
              plan: {
                select: { name: true },
              },
            },
          },
        },
      })
    : null;

  if (tenant?.status === "suspended") {
    redirect("/suspended");
  }

  const planName = tenant?.subscription?.plan?.name ?? "Sin plan";

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-background">
      <div className="flex flex-1 overflow-hidden relative h-full">
        <Sidebar planName={planName} />
        <div
          id="dashboard-scroll-container"
          className="flex-1 overflow-y-auto custom-scrollbar bg-background pb-30 lg:pb-0"
        >
          {children}
        </div>
      </div>
      <MobileUserMenu planName={planName} />
      <TabBar />
    </div>
  );
}
