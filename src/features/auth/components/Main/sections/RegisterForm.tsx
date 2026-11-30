"use client";

import { useState } from "react";
import Link from "next/link";

import useRegister from "@/features/auth/hooks/useRegister";
import StepOne from "@/features/auth/components/Main/ui/StepOne";
import StepTwo from "@/features/auth/components/Main/ui/StepTwo";

export default function RegisterForm() {
  const {
    formData,
    fieldErrors,
    loading,
    error,
    handleChange,
    handleBlur,
    validateStepOne,
    registerUser,
  } = useRegister();
  const [step, setStep] = useState<1 | 2>(1);

  const handleNextStep = () => {
    if (validateStepOne()) {
      setStep(2);
    }
  };

  return (
    <form
      className="w-full space-y-6"
      onSubmit={registerUser}
      noValidate
      aria-describedby={error ? "register-form-error" : undefined}
    >
      <div className="space-y-2.5" aria-label="Progreso del registro">
        <div className="flex items-center justify-between text-sm font-medium text-foreground/65 sm:text-base">
          <span>Paso {step} de 2</span>
          <span>{step === 1 ? "Datos del negocio" : "Tu cuenta"}</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="h-1.5 rounded-full bg-primary transition-colors duration-200" />
          <div
            className={`h-1.5 rounded-full transition-colors duration-200 ${
              step === 2 ? "bg-primary" : "bg-primary/15"
            }`}
          />
        </div>
      </div>

      <fieldset className="space-y-5" disabled={loading}>
        <legend className="sr-only">
          {step === 1 ? "Datos del negocio" : "Credenciales de la cuenta"}
        </legend>

        {step === 1 ? (
          <StepOne
            formData={formData}
            fieldErrors={fieldErrors}
            handleChange={handleChange}
            handleBlur={handleBlur}
            nextStep={handleNextStep}
          />
        ) : (
          <StepTwo
            formData={formData}
            fieldErrors={fieldErrors}
            handleChange={handleChange}
            handleBlur={handleBlur}
            prevStep={() => setStep(1)}
            loading={loading}
            error={error}
          />
        )}
      </fieldset>

      <p className="border-t border-primary/10 pt-6 text-center text-base font-normal leading-relaxed text-foreground/75 sm:text-lg">
        ¿Ya tienes cuenta?{" "}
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
