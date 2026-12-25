import LandingPage from "@/features/landing/components/LandingPage";
import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { getDashboardHomeByRole } from "@/lib/dashboardRoutes";

export const metadata = {
  title: "KODA — Gestión para tiendas de ropa",
  description: "Plataforma para administrar tiendas de ropa: inventario por talla y color, ventas rápidas, control de fiados, empleados y catálogo público con pedidos por WhatsApp.",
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