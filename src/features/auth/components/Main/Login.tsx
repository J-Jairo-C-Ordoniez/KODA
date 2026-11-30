"use client";

import AuthWrapper from "@/features/auth/components/Main/ui/AuthWrapper";
import LoginForm from "@/features/auth/components/Main/sections/LoginForm";

export default function MainLogin() {
  return (
    <AuthWrapper
      title="Inicia sesión."
      subtitle="Accede a tu tienda y retoma tus ventas, inventario y fiados en segundos."
    >
      <LoginForm />
    </AuthWrapper>
  );
}
