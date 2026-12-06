"use client";

import { useState } from "react";
import {
  EnvelopeIcon,
  EyeClosedIcon,
  EyeIcon,
  LockKeyIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import Link from "next/link";

import useLogin from "@/features/auth/hooks/useLogin";
import { PASSWORD_REQUIREMENT_HINT } from "@/features/auth/schemas/auth.schemas";
import Button from "@/shared/components/Button";

const baseInputClass =
  "w-full rounded-2xl border bg-background py-4 pl-12 pr-4 text-lg font-normal text-primary placeholder:text-foreground/40 outline-none transition-colors duration-200 focus:ring-2 sm:text-xl";
const validInputClass =
  "border-primary/15 focus:border-[#4c83df] focus:ring-[#4c83df]/20";
const invalidInputClass =
  "border-red-500/60 focus:border-red-500 focus:ring-red-500/20";
const labelClass = "block text-base font-medium leading-snug text-primary sm:text-lg";
const iconClass =
  "pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-foreground/45 transition-colors duration-200 group-focus-within:text-primary";

export default function LoginForm() {
  const {
    formData,
    fieldErrors,
    loading,
    error,
    needsEmailVerification,
    handleChange,
    handleBlur,
    loginUser,
  } = useLogin();
  const [showPassword, setShowPassword] = useState(false);

  const passwordDescribedBy = fieldErrors.password ? "password-error" : "password-hint";

  return (
    <form
      className="w-full space-y-6"
      onSubmit={loginUser}
      noValidate
      aria-describedby={error ? "login-form-error" : undefined}
    >
      <fieldset className="space-y-5" disabled={loading}>
        <legend className="sr-only">Credenciales de acceso</legend>

        <div className="space-y-2">
          <label htmlFor="email" className={labelClass}>
            Correo electrónico
          </label>

          <div className="group relative">
            <EnvelopeIcon className={iconClass} size={22} aria-hidden="true" />

            <input
              id="email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "email-error" : undefined}
              className={`${baseInputClass} ${
                fieldErrors.email ? invalidInputClass : validInputClass
              }`}
              placeholder="ejemplo@correo.com"
            />
          </div>

          {fieldErrors.email && (
            <p id="email-error" role="alert" className="text-sm text-red-600 sm:text-base">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="password" className={labelClass}>
              Contraseña
            </label>
            <Link
              href="/auth/forgot-password"
              className="rounded-sm text-sm font-medium text-[#4c83df] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c83df] sm:text-base"
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </div>

          <div className="group relative">
            <LockKeyIcon className={iconClass} size={22} aria-hidden="true" />

            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={formData.password}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={passwordDescribedBy}
              className={`${baseInputClass} pr-13 ${
                fieldErrors.password ? invalidInputClass : validInputClass
              }`}
              placeholder="••••••••"
            />

            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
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

          {fieldErrors.password ? (
            <p
              id="password-error"
              role="alert"
              className="flex items-center gap-1.5 text-sm text-red-600 sm:text-base"
            >
              <WarningCircleIcon className="size-4 shrink-0" weight="fill" aria-hidden="true" />
              <span>{fieldErrors.password}</span>
            </p>
          ) : (
            <p id="password-hint" className="text-sm leading-relaxed text-foreground/65 sm:text-base">
              {PASSWORD_REQUIREMENT_HINT}
            </p>
          )}
        </div>
      </fieldset>

      {error && (
        <div
          id="login-form-error"
          role="alert"
          aria-live="assertive"
          className="space-y-1.5 text-center"
        >
          <p className="flex items-center justify-center gap-2 text-sm font-medium text-red-600 sm:text-base">
            <WarningCircleIcon className="size-4.5 shrink-0" weight="fill" aria-hidden="true" />
            <span>{error}</span>
          </p>
          {needsEmailVerification && (
            <p className="text-sm sm:text-base">
              <Link
                href={`/auth/verify-email?email=${encodeURIComponent(formData.email)}`}
                className="font-medium text-[#4c83df] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c83df]"
              >
                Verificar mi correo ahora
              </Link>
            </p>
          )}
        </div>
      )}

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
        {loading ? "Accediendo..." : "Iniciar sesión"}
      </Button>

      <p className="border-t border-primary/10 pt-6 text-center text-base font-normal leading-relaxed text-foreground/75 sm:text-lg">
        ¿No tienes cuenta?{" "}
        <Link
          href="/auth/register"
          className="rounded-sm font-medium text-[#4c83df] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c83df]"
        >
          Registra tu negocio
        </Link>
      </p>
    </form>
  );
}
