"use client";

import AuthWrapper from "@/features/auth/components/Main/ui/AuthWrapper";
import ForgotPasswordForm from "@/features/auth/components/Main/sections/ForgotPasswordForm";

export default function MainForgotPassword() {
  return (
    <AuthWrapper
      title="Recupera tu acceso."
      subtitle="Te enviaremos un código a tu correo verificado para restablecer tu contraseña."
    >
      <ForgotPasswordForm />
    </AuthWrapper>
  );
}
