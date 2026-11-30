"use client";

import {
  CaretDownIcon,
  PhoneIcon,
  StorefrontIcon,
  TagIcon,
} from "@phosphor-icons/react";

import type { RegisterFormData } from "@/features/auth/api/auth.api";
import type { RegisterFieldErrors } from "@/features/auth/hooks/useRegister";
import {
  baseInputClass,
  iconClass,
  invalidInputClass,
  labelClass,
  validInputClass,
} from "@/features/auth/components/Main/ui/authFormClasses";
import Button from "@/shared/components/Button";

interface StepOneProps {
  formData: RegisterFormData;
  fieldErrors: RegisterFieldErrors;
  handleChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => void;
  handleBlur: (
    e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>
  ) => void;
  nextStep: () => void;
}

export default function StepOne({
  formData,
  fieldErrors,
  handleChange,
  handleBlur,
  nextStep,
}: StepOneProps) {
  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <label htmlFor="businessName" className={labelClass}>
          Nombre del negocio
        </label>

        <div className="group relative">
          <StorefrontIcon className={iconClass} size={22} aria-hidden="true" />

          <input
            id="businessName"
            name="businessName"
            type="text"
            autoComplete="organization"
            required
            value={formData.businessName}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={Boolean(fieldErrors.businessName)}
            aria-describedby={
              fieldErrors.businessName ? "businessName-error" : undefined
            }
            className={`${baseInputClass} ${
              fieldErrors.businessName ? invalidInputClass : validInputClass
            }`}
            placeholder="Ej: Moda Stilos"
          />
        </div>

        {fieldErrors.businessName && (
          <p
            id="businessName-error"
            role="alert"
            className="text-sm text-red-600 sm:text-base"
          >
            {fieldErrors.businessName}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <label htmlFor="type" className={labelClass}>
          Tipo de tienda
        </label>

        <div className="group relative">
          <TagIcon className={iconClass} size={22} aria-hidden="true" />

          <select
            id="type"
            name="type"
            value={formData.type}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={Boolean(fieldErrors.type)}
            aria-describedby={fieldErrors.type ? "type-error" : undefined}
            className={`${baseInputClass} appearance-none pr-12 ${
              fieldErrors.type ? invalidInputClass : validInputClass
            }`}
          >
            <option value="ropa">Ropa</option>
            <option value="calzado">Calzado</option>
            <option value="accesorios">Accesorios</option>
          </select>

          <CaretDownIcon
            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-foreground/45 transition-colors duration-200 group-focus-within:text-primary"
            size={20}
            aria-hidden="true"
          />
        </div>

        {fieldErrors.type && (
          <p
            id="type-error"
            role="alert"
            className="text-sm text-red-600 sm:text-base"
          >
            {fieldErrors.type}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <label htmlFor="whatsApp" className={labelClass}>
          Número de WhatsApp
        </label>

        <div className="group relative">
          <PhoneIcon className={iconClass} size={22} aria-hidden="true" />

          <input
            id="whatsApp"
            name="whatsApp"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            value={formData.whatsApp}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={Boolean(fieldErrors.whatsApp)}
            aria-describedby={
              fieldErrors.whatsApp ? "whatsApp-error" : undefined
            }
            className={`${baseInputClass} ${
              fieldErrors.whatsApp ? invalidInputClass : validInputClass
            }`}
            placeholder="300 123 4567"
          />
        </div>

        {fieldErrors.whatsApp && (
          <p
            id="whatsApp-error"
            role="alert"
            className="text-sm text-red-600 sm:text-base"
          >
            {fieldErrors.whatsApp}
          </p>
        )}
      </div>

      <div className="pt-1">
        <Button
          type="button"
          onClick={nextStep}
          variant="dark"
          shape="pill"
          size="xl"
          fullWidth
          className="py-4"
        >
          Continuar
        </Button>
      </div>
    </div>
  );
}
