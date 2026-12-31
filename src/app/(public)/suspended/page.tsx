"use client";

import { useEffect } from "react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { ShieldWarningIcon } from "@phosphor-icons/react";
import Button from "@/shared/components/Button";

export default function SuspendedPage() {
  useEffect(() => {
    void signOut({ redirect: false });
  }, []);

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-background px-4 py-16 sm:px-6">
      <section
        aria-labelledby="suspended-title"
        className="w-full max-w-lg rounded-[2rem] border border-primary/[0.08] bg-background p-8 text-center shadow-[0_20px_60px_rgba(9,9,11,0.08)] sm:p-10"
      >
        <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full bg-red-500/12 text-red-600">
          <ShieldWarningIcon size={34} weight="regular" aria-hidden="true" />
        </div>

        <h1
          id="suspended-title"
          className="text-2xl font-semibold leading-tight tracking-[-0.03em] text-primary sm:text-3xl"
        >
          Cuenta suspendida temporalmente
        </h1>

        <p className="mt-3 text-base leading-relaxed text-foreground/65 sm:text-lg">
          El acceso a este negocio ha sido pausado y las sesiones activas se cerraron por seguridad.
          Comunícate con soporte para revisar el estado de tu cuenta y reactivar el servicio.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button
            type="button"
            variant="dark"
            shape="pill"
            size="lg"
            onClick={() => void signOut({ callbackUrl: "/auth/login" })}
          >
            Ir a iniciar sesión
          </Button>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-primary/15 px-6 py-3 text-sm font-semibold text-primary transition-colors hover:bg-primary/5"
          >
            Volver al inicio
          </Link>
        </div>
      </section>
    </main>
  );
}
