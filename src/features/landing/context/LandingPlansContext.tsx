"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Plan } from "@/features/landing/api/landing.api";
import useLandingPlans from "@/features/landing/hooks/useLandingPlans";

type LandingPlansContextValue = {
  plans: Plan[];
  isLoading: boolean;
  error: string | null;
  hasConfirmedNoPlans: boolean;
  showPlansLink: boolean;
};

const LandingPlansContext = createContext<LandingPlansContextValue | null>(null);

export function LandingPlansProvider({ children }: { children: ReactNode }) {
  const { plans, isLoading, error } = useLandingPlans();
  const hasConfirmedNoPlans = !isLoading && !error && plans.length === 0;
  const showPlansLink = !hasConfirmedNoPlans;

  return (
    <LandingPlansContext.Provider
      value={{
        plans,
        isLoading,
        error,
        hasConfirmedNoPlans,
        showPlansLink,
      }}
    >
      {children}
    </LandingPlansContext.Provider>
  );
}

export function useLandingPlansContext(): LandingPlansContextValue {
  const context = useContext(LandingPlansContext);
  if (!context) {
    throw new Error("useLandingPlansContext debe usarse dentro de LandingPlansProvider");
  }
  return context;
}
