import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";

import { authOptions } from "@/lib/auth";
import { getDashboardHomeByRole } from "@/lib/dashboardRoutes";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect("/auth/login");
  }

  redirect(getDashboardHomeByRole(session.user.role));
}