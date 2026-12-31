import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";

import { authOptions } from "@/lib/auth";
import { getDashboardHomeByRole } from "@/lib/dashboardRoutes";
import prisma from "@/infrastructure/db/client";
import Sidebar from "@/features/dashboard/employee/components/sidebar/Sidebar";
import TabBar from "@/features/dashboard/employee/components/sidebar/TabBar";
import MobileUserMenu from "@/features/dashboard/employee/components/sidebar/MobileUserMenu";

export default async function EmployeeDashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/login");
  }

  if (session.user.suspended) {
    redirect("/suspended");
  }

  if (session.user.role !== "employee") {
    redirect(getDashboardHomeByRole(session.user.role));
  }

  if (session.user.tenantId) {
    const tenant = await prisma.tenant.findUnique({
      where: { tenantId: session.user.tenantId },
      select: { status: true },
    });

    if (tenant?.status === "suspended") {
      redirect("/suspended");
    }
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-background">
      <div className="flex flex-1 overflow-hidden relative h-full">
        <Sidebar />
        <div
          id="dashboard-scroll-container"
          className="flex-1 overflow-y-auto custom-scrollbar bg-background pb-30 lg:pb-0"
        >
          {children}
        </div>
      </div>
      <MobileUserMenu />
      <TabBar />
    </div>
  );
}
