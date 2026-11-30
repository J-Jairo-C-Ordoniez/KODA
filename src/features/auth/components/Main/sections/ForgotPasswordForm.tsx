"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircleIcon,
  EnvelopeIcon,
  EyeClosedIcon,
  EyeIcon,
  KeyIcon,
  LockKeyIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";

import { useForgotPassword } from "@/features/auth/hooks/useForgotPassword";
import { PASSWORD_REQUIREMENT_HINT } from "@/features/auth/schemas/auth.schemas";
import {
  baseInputClass,
  iconClass,
  labelClass,
  validInputClass,
} from "@/features/auth/components/Main/ui/authFormClasses";
import Button from "@/shared/components/Button";

export default function ForgotPasswordForm() {
  const {
    step,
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
  } = useForgotPassword();

  const [showPassword, setShowPassword] = useState(false);

  if (step === "SUCCESS") {
    return (
      <div className="w-full space-y-6 text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#4A7C6F]/10 text-[#4A7C6F]">
          <CheckCircleIcon size={32} weight="fill" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-medium text-primary sm:text-2xl">
            Contraseña actualizada
          </h2>
          <p className="text-base leading-relaxed text-foreground/75 sm:text-lg">
            Ya puedes acceder a tu tienda con tu nueva contraseña.
          </p>
        </div>

        <Button
          href="/auth/login"
          variant="dark"
          shape="pill"
          size="xl"
          fullWidth
          className="py-4"
        >
          Ir a iniciar sesión
        </Button>
      </div>
    );
  }

  const stepIndex = step === "EMAIL" ? 1 : step === "CODE" ? 2 : 3;

  const onSubmit =
    step === "EMAIL"
      ? handleRequestCode
      : step === "CODE"
      ? handleVerifyCode
      : handleResetPassword;

  return (
    <form
      className="w-full space-y-6"
      onSubmit={onSubmit}
      noValidate
      aria-describedby={error ? "forgot-form-error" : undefined}
    >
      <div className="space-y-2.5" aria-label="Progreso de recuperación">
        <div className="flex items-center justify-between text-sm font-medium text-foreground/65 sm:text-base">
          <span>Paso {stepIndex} de 3</span>
          <span>
            {step === "EMAIL"
              ? "Tu correo"
              : step === "CODE"
              ? "Código de verificación"
              : "Nueva contraseña"}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="h-1.5 rounded-full bg-primary" />
          <div
            className={`h-1.5 rounded-full transition-colors duration-200 ${
              stepIndex >= 2 ? "bg-primary" : "bg-primary/15"
            }`}
          />
          <div
            className={`h-1.5 rounded-full transition-colors duration-200 ${
              stepIndex === 3 ? "bg-primary" : "bg-primary/15"
            }`}
          />
        </div>
      </div>

      <fieldset className="space-y-5" disabled={loading}>
        <legend className="sr-only">Recuperación de contraseña</legend>

        {step === "EMAIL" && (
          <div className="space-y-2">
            <label htmlFor="forgot-email" className={labelClass}>
              Correo electrónico
            </label>
            <div className="group relative">
              <EnvelopeIcon className={iconClass} size={22} aria-hidden="true" />
              <input
                id="forgot-email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`${baseInputClass} ${validInputClass}`}
                placeholder="ejemplo@correo.com"
              />
            </div>
          </div>
        )}

        {step === "CODE" && (
          <div className="space-y-2">
            <label htmlFor="forgot-code" className={labelClass}>
              Código de 6 dígitos
            </label>
            <div className="group relative">
              <KeyIcon className={iconClass} size={22} aria-hidden="true" />
              <input
                id="forgot-code"
                name="code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                required
                value={code}
                onChange={(e) => handleCodeChange(e.target.value)}
                className={`${baseInputClass} tracking-[0.35em] ${validInputClass}`}
                placeholder="000000"
              />
            </div>
            <p className="text-sm leading-relaxed text-foreground/65 sm:text-base">
              Enviamos un código a <span className="font-medium text-primary">{email}</span>.
            </p>
          </div>
        )}

        {step === "NEW_PASSWORD" && (
          <>
            <div className="space-y-2">
              <label htmlFor="forgot-password" className={labelClass}>
                Nueva contraseña
              </label>
              <div className="group relative">
                <LockKeyIcon className={iconClass} size={22} aria-hidden="true" />
                <input
                  id="forgot-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${baseInputClass} pr-13 ${validInputClass}`}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                  }
                  aria-pressed={showPassword}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-foreground/45 transition-colors duration-200 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c83df]"
                >
                  {showPassword ? (
                    <EyeClosedIcon size={22} aria-hidden="true" />
                  ) : (
                    <EyeIcon size={22} aria-hidden="true" />
                  )}
                </button>
              </div>
              <p className="text-sm leading-relaxed text-foreground/65 sm:text-base">
                {PASSWORD_REQUIREMENT_HINT}
              </p>
            </div>

            <div className="space-y-2">
              <label htmlFor="forgot-confirm-password" className={labelClass}>
                Confirmar contraseña
              </label>
              <div className="group relative">
                <LockKeyIcon className={iconClass} size={22} aria-hidden="true" />
                <input
                  id="forgot-confirm-password"
                  name="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`${baseInputClass} ${validInputClass}`}
                  placeholder="••••••••"
                />
              </div>
            </div>
          </>
        )}
      </fieldset>

      {error && (
        <div
          id="forgot-form-error"
          role="alert"
          aria-live="assertive"
          className="space-y-1.5 text-center"
        >
          <p className="flex items-center justify-center gap-2 text-sm font-medium text-red-600 sm:text-base">
            <WarningCircleIcon
              className="size-4.5 shrink-0"
              weight="fill"
              aria-hidden="true"
            />
            <span>{error}</span>
          </p>
          {needsEmailVerification && (
            <p className="text-sm sm:text-base">
              <Link
                href={`/auth/verify-email?email=${encodeURIComponent(email)}`}
                className="font-medium text-[#4c83df] hover:underline"
              >
                Verificar mi correo ahora
              </Link>
            </p>
          )}
        </div>
      )}

      <div className="space-y-3">
        <Button
          type="submit"
          disabled={loading}
          isLoading={loading}
          variant="dark"
          shape="pill"
          size="xl"
          fullWidth
          className="py-4"
        >
          {loading
            ? "Procesando..."
            : step === "EMAIL"
            ? "Enviar código"
            : step === "CODE"
            ? "Verificar código"
            : "Restablecer contraseña"}
        </Button>

        {step === "CODE" && (
          <Button
            type="button"
            onClick={handleResendCode}
            disabled={resending || cooldown > 0 || loading}
            isLoading={resending}
            variant="outline"
            shape="pill"
            size="xl"
            fullWidth
            className="py-4"
          >
            {cooldown > 0
              ? `Reenviar código en ${cooldown}s`
              : "Reenviar código"}
          </Button>
        )}
      </div>

      <p className="border-t border-primary/10 pt-6 text-center text-base font-normal leading-relaxed text-foreground/75 sm:text-lg">
        ¿Recordaste tu contraseña?{" "}
        <Link
          href="/auth/login"
          className="rounded-sm font-medium text-[#4c83df] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c83df]"
        >
          Inicia sesión
        </Link>
      </p>
    </form>
  );
}
