"use client";

import { useCallback, useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";

import {
  resendVerificationApi,
  verifyEmailApi,
} from "@/features/auth/api/auth.api";
import { consumePendingAuthCredentials } from "@/features/auth/hooks/pendingAuthCredentials";
import {
  resendVerificationSchema,
  verifyEmailSchema,
  type VerifyEmailFormValues,
} from "@/features/auth/schemas/auth.schemas";

export type VerifyEmailField = keyof VerifyEmailFormValues;
export type VerifyEmailFieldErrors = Partial<Record<VerifyEmailField, string>>;

const RESEND_COOLDOWN_SECONDS = 60;

export default function useVerifyEmail() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") ?? "";

  const [formData, setFormData] = useState<VerifyEmailFormValues>({
    email: initialEmail,
    code: "",
  });
  const [fieldErrors, setFieldErrors] = useState<VerifyEmailFieldErrors>({});
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(initialEmail ? RESEND_COOLDOWN_SECONDS : 0);
  const [isVerifiedDone, setIsVerifiedDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const field = e.target.name as VerifyEmailField;
    if (field !== "email" && field !== "code") return;

    const value =
      field === "code" ? e.target.value.replace(/\D/g, "").slice(0, 6) : e.target.value;

    setFormData((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    setError(null);
  }, []);

  const handleBlur = useCallback((e: React.FocusEvent<HTMLInputElement>) => {
    const field = e.target.name as VerifyEmailField;
    if (field !== "email" && field !== "code") return;
    if (!e.target.value) return;

    const parsed = verifyEmailSchema.shape[field].safeParse(e.target.value);
    setFieldErrors((prev) => {
      const next = { ...prev };
      if (parsed.success) {
        delete next[field];
      } else {
        next[field] = parsed.error.issues[0]?.message;
      }
      return next;
    });
  }, []);

  const verifyEmail = useCallback(
    async (e: React.SyntheticEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (loading || isVerifiedDone) return;

      const parsed = verifyEmailSchema.safeParse(formData);
      if (!parsed.success) {
        const errors: VerifyEmailFieldErrors = {};
        for (const issue of parsed.error.issues) {
          const field = issue.path[0] as VerifyEmailField | undefined;
          if (field && !errors[field]) {
            errors[field] = issue.message;
          }
        }
        setFieldErrors(errors);
        return;
      }

      setLoading(true);
      setError(null);
      setSuccessMessage(null);

      try {
        await verifyEmailApi(parsed.data);
      } catch (err: unknown) {
        setError(
          err instanceof Error
            ? err.message
            : "No pudimos verificar tu correo. Intenta de nuevo."
        );
        setLoading(false);
        return;
      }

      setIsVerifiedDone(true);
      const pendingPassword = consumePendingAuthCredentials(parsed.data.email);

      if (pendingPassword) {
        try {
          const loginResult = await signIn("credentials", {
            redirect: false,
            email: parsed.data.email,
            password: pendingPassword,
          });

          if (loginResult && !loginResult.error && loginResult.ok) {
            setSuccessMessage("¡Correo verificado! Entrando a tu tienda...");
            router.replace("/dashboard");
            router.refresh();
            return;
          }
        } catch {
          // Handled below without marking verification as failed
        }

        setSuccessMessage(
          "Tu correo fue verificado correctamente, pero no pudimos iniciar sesión automáticamente. Inicia sesión manualmente para continuar."
        );
        setLoading(false);
        return;
      }

      setSuccessMessage("¡Correo verificado correctamente! Redirigiendo...");
      setLoading(false);
      router.push("/auth/login?verified=1");
    },
    [formData, isVerifiedDone, loading, router]
  );

  const resendCode = useCallback(async () => {
    if (resending || cooldown > 0 || isVerifiedDone) return;

    const parsed = resendVerificationSchema.safeParse({ email: formData.email });
    if (!parsed.success) {
      setFieldErrors((prev) => ({
        ...prev,
        email: parsed.error.issues[0]?.message || "Ingresa un correo válido.",
      }));
      return;
    }

    setResending(true);
    setError(null);
    setSuccessMessage(null);

    try {
      await resendVerificationApi(parsed.data);
      setCooldown(RESEND_COOLDOWN_SECONDS);
      setSuccessMessage("Te enviamos un nuevo código a tu correo.");
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "No pudimos reenviar el código. Intenta de nuevo."
      );
    } finally {
      setResending(false);
    }
  }, [cooldown, formData.email, isVerifiedDone, resending]);

  return {
    formData,
    fieldErrors,
    loading,
    resending,
    cooldown,
    isVerifiedDone,
    error,
    successMessage,
    handleChange,
    handleBlur,
    verifyEmail,
    resendCode,
  };
}
