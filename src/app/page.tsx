import LandingPage from "@/features/landing/components/LandingPage";
import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { getDashboardHomeByRole } from "@/lib/dashboardRoutes";

export const metadata = {
  title: "KODA",
  description: "Koda es una plataforma integral para administrar tiendas de ropa: ventas, inventario, fiados y empleados.",
};

export default async function Home() {
  const session = await getServerSession(authOptions);

  if (session?.user?.role) {
    const dashboardHome = getDashboardHomeByRole(session.user.role);
    if (dashboardHome !== "/auth/login") {
      redirect(dashboardHome);
    }
  }

  return (
    <LandingPage />
  );
}