import { ForgotPassword } from "@/features/auth/components/Auth";

export const metadata = {
  title: "Recuperar contraseña",
  description: "Restablece tu contraseña en KODA.",
};

export default function ForgotPasswordPage() {
  return <ForgotPassword />;
}
