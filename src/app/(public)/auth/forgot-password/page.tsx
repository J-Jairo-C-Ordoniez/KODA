import { ForgotPassword } from "@/features/auth/components/Auth";

export const metadata = {
  title: "Recuperar contraseña",
  description: "Restablece la contraseña de tu cuenta en KODA para seguir gestionando tu tienda de ropa.",
};

export default function ForgotPasswordPage() {
  return <ForgotPassword />;
}
