import LandingPage from "@/features/landing/components/LandingPage";
import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import {
  getDashboardHomeByRole,
  isValidDashboardRole,
} from "@/lib/dashboardRoutes";

export const metadata = {
  title: "KODA — Gestión para tiendas de ropa",
  description: "Plataforma para administrar tiendas de ropa: inventario por talla y color, ventas rápidas, control de fiados, empleados y catálogo público con pedidos por WhatsApp.",
};

export default async function Home() {
  let session = null;
  let clearInvalidSession = false;

  try {
    session = await getServerSession(authOptions);
  } catch (error) {
    console.error("[HOME_SESSION_ERROR]", error);
    clearInvalidSession = true;
  }

  if (session) {
    const role = session.user?.role;
    if (isValidDashboardRole(role)) {
      redirect(getDashboardHomeByRole(role));
    }
    clearInvalidSession = true;
  }

  return <LandingPage clearInvalidSession={clearInvalidSession} />;
}