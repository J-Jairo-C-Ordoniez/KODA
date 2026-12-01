import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";

import { authOptions } from "@/lib/auth";
import { getDashboardHomeByRole } from "@/lib/dashboardRoutes";

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/login");
  }

  if (session.user.role !== "superAdmin") {
    redirect(getDashboardHomeByRole(session.user.role));
  }

  return <>{children}</>;
}
