"use client";

import { Suspense } from "react";

import AuthWrapper from "@/features/auth/components/Main/ui/AuthWrapper";
import VerifyEmailForm from "@/features/auth/components/Main/sections/VerifyEmailForm";

export default function MainVerifyEmail() {
  return (
    <AuthWrapper
      title="Verifica tu correo."
      subtitle="Ingresa el código de 6 dígitos que enviamos para activar tu cuenta."
    >
      <Suspense fallback={null}>
        <VerifyEmailForm />
      </Suspense>
    </AuthWrapper>
  );
}
