"use client";

import Link from "next/link";
import {
  CheckCircleIcon,
  EnvelopeIcon,
  KeyIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";

import useVerifyEmail from "@/features/auth/hooks/useVerifyEmail";
import {
  baseInputClass,
  iconClass,
  invalidInputClass,
  labelClass,
  validInputClass,
} from "@/features/auth/components/Main/ui/authFormClasses";
import Button from "@/shared/components/Button";

export default function VerifyEmailForm() {
  const {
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
  } = useVerifyEmail();

  return (
    <form
      className="w-full space-y-6"
      onSubmit={verifyEmail}
      noValidate
      aria-describedby={error ? "verify-form-error" : undefined}
    >
      <fieldset className="space-y-5" disabled={loading || isVerifiedDone}>
        <legend className="sr-only">Verificación de correo electrónico</legend>

        <div className="space-y-2">
          <label htmlFor="verify-email" className={labelClass}>
            Correo electrónico
          </label>

          <div className="group relative">
            <EnvelopeIcon className={iconClass} size={22} aria-hidden="true" />

            <input
              id="verify-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={
                fieldErrors.email ? "verify-email-error" : undefined
              }
              className={`${baseInputClass} ${
                fieldErrors.email ? invalidInputClass : validInputClass
              }`}
              placeholder="ejemplo@correo.com"
            />
          </div>

          {fieldErrors.email && (
            <p
              id="verify-email-error"
              role="alert"
              className="text-sm text-red-600 sm:text-base"
            >
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="verify-code" className={labelClass}>
            Código de 6 dígitos
          </label>

          <div className="group relative">
            <KeyIcon className={iconClass} size={22} aria-hidden="true" />

            <input
              id="verify-code"
              name="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              required
              value={formData.code}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(fieldErrors.code)}
              aria-describedby={
                fieldErrors.code ? "verify-code-error" : "verify-code-hint"
              }
              className={`${baseInputClass} tracking-[0.35em] ${
                fieldErrors.code ? invalidInputClass : validInputClass
              }`}
              placeholder="000000"
            />
          </div>

          {fieldErrors.code ? (
            <p
              id="verify-code-error"
              role="alert"
              className="flex items-center gap-1.5 text-sm text-red-600 sm:text-base"
            >
              <WarningCircleIcon
                className="size-4 shrink-0"
                weight="fill"
                aria-hidden="true"
              />
              <span>{fieldErrors.code}</span>
            </p>
          ) : (
            <p
              id="verify-code-hint"
              className="text-sm leading-relaxed text-foreground/65 sm:text-base"
            >
              Ingresa el código que enviamos a tu correo. Vence en 15 minutos.
            </p>
          )}
        </div>
      </fieldset>

      {error && (
        <p
          id="verify-form-error"
          role="alert"
          aria-live="assertive"
          className="flex items-center justify-center gap-2 text-center text-sm font-medium text-red-600 sm:text-base"
        >
          <WarningCircleIcon
            className="size-4.5 shrink-0"
            weight="fill"
            aria-hidden="true"
          />
          <span>{error}</span>
        </p>
      )}

      {successMessage && (
        <p
          role="status"
          className="flex items-center justify-center gap-2 text-center text-sm font-medium text-[#4A7C6F] sm:text-base"
        >
          <CheckCircleIcon
            className="size-4.5 shrink-0"
            weight="fill"
            aria-hidden="true"
          />
          <span>{successMessage}</span>
        </p>
      )}

      <div className="space-y-3">
        {isVerifiedDone ? (
          <Button
            href="/auth/login?verified=1"
            variant="dark"
            shape="pill"
            size="xl"
            fullWidth
            className="py-4"
          >
            Ir a iniciar sesión
          </Button>
        ) : (
          <>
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
              {loading ? "Verificando..." : "Verificar correo"}
            </Button>

            <Button
              type="button"
              onClick={resendCode}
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
          </>
        )}
      </div>

      <p className="border-t border-primary/10 pt-6 text-center text-base font-normal leading-relaxed text-foreground/75 sm:text-lg">
        ¿Ya verificaste tu cuenta?{" "}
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
