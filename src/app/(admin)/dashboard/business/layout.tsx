import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";

import { authOptions } from "@/lib/auth";
import { getDashboardHomeByRole } from "@/lib/dashboardRoutes";
import TopNav from "@/features/dashboard/business/components/sidebar/TopNav";
import TabBar from "@/features/dashboard/business/components/sidebar/TabBar";
import MobileUserMenu from "@/features/dashboard/business/components/sidebar/MobileUserMenu";

export default async function BusinessDashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/login");
  }

  if (session.user.role !== "admin") {
    redirect(getDashboardHomeByRole(session.user.role));
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-background">
      <TopNav />
      <div className="flex flex-1 min-h-0 overflow-hidden relative">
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
