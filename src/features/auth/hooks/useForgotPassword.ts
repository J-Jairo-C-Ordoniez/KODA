"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";

import {
  requestPasswordResetApi,
  resetPasswordApi,
  verifyPasswordResetCodeApi,
} from "@/features/auth/api/auth.api";
import {
  forgotPasswordRequestSchema,
  forgotPasswordResetSchema,
  forgotPasswordVerifySchema,
} from "@/features/auth/schemas/auth.schemas";

export type ResetStep = "EMAIL" | "CODE" | "NEW_PASSWORD" | "SUCCESS";

const RESEND_COOLDOWN_SECONDS = 60;

export function useForgotPassword() {
  const [step, setStep] = useState<ResetStep>("EMAIL");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [needsEmailVerification, setNeedsEmailVerification] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleCodeChange = useCallback((value: string) => {
    setCode(value.replace(/\D/g, "").slice(0, 6));
    setError(null);
  }, []);

  const runRequest = useCallback(async (callback: () => Promise<void>) => {
    setLoading(true);
    setError(null);
    setNeedsEmailVerification(false);
    try {
      await callback();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Ocurrió un error inesperado.";
      setError(message);
      if (message.toLowerCase().includes("verificar tu correo")) {
        setNeedsEmailVerification(true);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const handleRequestCode = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (loading) return;

      const parsed = forgotPasswordRequestSchema.safeParse({ email });
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message || "Ingresa un correo válido.");
        return;
      }

      return runRequest(async () => {
        await requestPasswordResetApi(parsed.data);
        setEmail(parsed.data.email);
        setCooldown(RESEND_COOLDOWN_SECONDS);
        setStep("CODE");
      });
    },
    [email, loading, runRequest]
  );

  const handleResendCode = useCallback(async () => {
    if (resending || cooldown > 0 || loading) return;

    const parsed = forgotPasswordRequestSchema.safeParse({ email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Ingresa un correo válido.");
      return;
    }

    setResending(true);
    setError(null);
    try {
      await requestPasswordResetApi(parsed.data);
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "No pudimos reenviar el código. Intenta de nuevo."
      );
    } finally {
      setResending(false);
    }
  }, [cooldown, email, loading, resending]);

  const handleVerifyCode = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (loading) return;

      const parsed = forgotPasswordVerifySchema.safeParse({ email, code });
      if (!parsed.success) {
        setError(
          parsed.error.issues[0]?.message || "Ingresa el código de 6 dígitos."
        );
        return;
      }

      return runRequest(async () => {
        await verifyPasswordResetCodeApi(parsed.data);
        setStep("NEW_PASSWORD");
      });
    },
    [code, email, loading, runRequest]
  );

  const handleResetPassword = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (loading) return;

      const parsed = forgotPasswordResetSchema.safeParse({
        email,
        code,
        password,
      });
      if (!parsed.success) {
        setError(
          parsed.error.issues[0]?.message ||
            "Verifica la contraseña ingresada."
        );
        return;
      }

      if (password !== confirmPassword) {
        setError("Las contraseñas no coinciden.");
        return;
      }

      return runRequest(async () => {
        await resetPasswordApi(parsed.data);
        setStep("SUCCESS");
      });
    },
    [code, confirmPassword, email, loading, password, runRequest]
  );

  return {
    step,
    setStep,
    email,
    setEmail,
    code,
    handleCodeChange,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    error,
    needsEmailVerification,
    loading,
    resending,
    cooldown,
    handleRequestCode,
    handleResendCode,
    handleVerifyCode,
    handleResetPassword,
  };
}
