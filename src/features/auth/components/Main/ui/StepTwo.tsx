"use client";

import { useState } from "react";
import {
  ArrowLeftIcon,
  EnvelopeIcon,
  EyeClosedIcon,
  EyeIcon,
  LockKeyIcon,
  UserIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";

import type { RegisterFormData } from "@/features/auth/api/auth.api";
import type { RegisterFieldErrors } from "@/features/auth/hooks/useRegister";
import { PASSWORD_REQUIREMENT_HINT } from "@/features/auth/schemas/auth.schemas";
import {
  baseInputClass,
  iconClass,
  invalidInputClass,
  labelClass,
  validInputClass,
} from "@/features/auth/components/Main/ui/authFormClasses";
import Button from "@/shared/components/Button";

interface StepTwoProps {
  formData: RegisterFormData;
  fieldErrors: RegisterFieldErrors;
  handleChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => void;
  handleBlur: (
    e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>
  ) => void;
  prevStep: () => void;
  loading: boolean;
  error: string | null;
}

export default function StepTwo({
  formData,
  fieldErrors,
  handleChange,
  handleBlur,
  prevStep,
  loading,
  error,
}: StepTwoProps) {
  const [showPassword, setShowPassword] = useState(false);

  const passwordDescribedBy = fieldErrors.password
    ? "register-password-error"
    : "register-password-hint";

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <label htmlFor="name" className={labelClass}>
          Nombre completo
        </label>

        <div className="group relative">
          <UserIcon className={iconClass} size={22} aria-hidden="true" />

          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            value={formData.name}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? "name-error" : undefined}
            className={`${baseInputClass} ${
              fieldErrors.name ? invalidInputClass : validInputClass
            }`}
            placeholder="Ej: Juan Manuel Cárdenas"
          />
        </div>

        {fieldErrors.name && (
          <p
            id="name-error"
            role="alert"
            className="text-sm text-red-600 sm:text-base"
          >
            {fieldErrors.name}
          </p>
        )}
      </div>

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
            aria-describedby={
              fieldErrors.email ? "register-email-error" : undefined
            }
            className={`${baseInputClass} ${
              fieldErrors.email ? invalidInputClass : validInputClass
            }`}
            placeholder="ejemplo@correo.com"
          />
        </div>

        {fieldErrors.email && (
          <p
            id="register-email-error"
            role="alert"
            className="text-sm text-red-600 sm:text-base"
          >
            {fieldErrors.email}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <label htmlFor="password" className={labelClass}>
          Contraseña
        </label>

        <div className="group relative">
          <LockKeyIcon className={iconClass} size={22} aria-hidden="true" />

          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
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

        {fieldErrors.password ? (
          <p
            id="register-password-error"
            role="alert"
            className="flex items-center gap-1.5 text-sm text-red-600 sm:text-base"
          >
            <WarningCircleIcon
              className="size-4 shrink-0"
              weight="fill"
              aria-hidden="true"
            />
            <span>{fieldErrors.password}</span>
          </p>
        ) : (
          <p
            id="register-password-hint"
            className="text-sm leading-relaxed text-foreground/65 sm:text-base"
          >
            {PASSWORD_REQUIREMENT_HINT}
          </p>
        )}
      </div>

      {error && (
        <p
          id="register-form-error"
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

      <div className="flex items-center gap-3 pt-1">
        <Button
          type="button"
          onClick={prevStep}
          disabled={loading}
          variant="outline"
          shape="pill"
          size="xl"
          aria-label="Volver al paso anterior"
          className="shrink-0 px-5 py-4"
        >
          <ArrowLeftIcon size={22} aria-hidden="true" />
        </Button>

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
          {loading ? "Creando cuenta..." : "Completar registro"}
        </Button>
      </div>
    </div>
  );
}
