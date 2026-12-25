import { Login } from "@/features/auth/components/Auth";

export const metadata = {
  title: "Acceder",
  description: "Inicia sesión en KODA para gestionar las ventas, el inventario y los fiados de tu tienda de ropa.",
};

export default function LoginPage() {
  return (
    <Login />
  );
}
