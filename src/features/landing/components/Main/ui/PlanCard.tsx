import { CheckIcon } from "@phosphor-icons/react";
import { formatCurrency, formatPlanInterval } from "@/lib/formatters";
import { Plan } from "@/features/landing/api/landing.api";

import Button from "@/shared/components/Button";

export default function PlanCard({ plan, isPopular }: { plan: Plan; isPopular?: boolean }) {
  return (
    <article
      className={`flex h-full w-full flex-col rounded-3xl p-8 transition-colors duration-300 sm:p-10 md:rounded-4xl ${
        isPopular
          ? "border-2 border-editorial-blue/45 bg-background shadow-[0_18px_50px_rgba(9,9,11,0.08)]"
          : "border border-primary/10 bg-primary/5 hover:border-primary/20"
      }`}
    >
      <header>
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-2xl font-semibold leading-[1.08] tracking-[-0.03em] text-primary sm:text-3xl">
            {plan.name}
          </h3>
          {isPopular && (
            <span className="rounded-full bg-editorial-blue/12 px-3 py-1 text-xs font-semibold text-editorial-blue">
              Popular
            </span>
          )}
        </div>
        <p className="mt-2.5 text-pretty text-base font-normal leading-relaxed text-foreground/75 sm:text-lg">
          {plan.description}
        </p>
      </header>

      <p className="mt-6 flex items-baseline gap-1.5">
        <span className="text-4xl font-semibold tracking-tight text-primary sm:text-5xl">
          {formatCurrency(Number(plan.price))}
        </span>
        <span className="text-base font-normal text-foreground/60">
          {formatPlanInterval(plan.interval)}
        </span>
      </p>

      <ul className="mt-6 mb-8 flex-1 space-y-3 border-t border-primary/10 pt-6">
        {plan.feature.map((feature) => (
          <li
            key={feature}
            className="flex items-start gap-3 text-base font-normal leading-snug text-foreground/80"
          >
            <CheckIcon
              className="mt-1 size-4 shrink-0 text-editorial-blue"
              weight="bold"
              aria-hidden="true"
            />
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      <Button
        href="/auth/register"
        variant={isPopular ? "dark" : "outline"}
        shape="pill"
        size="lg"
        fullWidth
      >
        Elegir {plan.name}
      </Button>
    </article>
  );
}
