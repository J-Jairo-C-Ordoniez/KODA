import Link from "next/link";
import { CaretRightIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";

interface HelpCardProps {
  title: string;
  description: string;
  href: string;
  icon: ReactNode;
  isExternal?: boolean;
}

export default function HelpCard({
  title,
  description,
  href,
  icon,
  isExternal = false,
}: HelpCardProps) {
  const cardClasses =
    "group flex h-full flex-col items-start rounded-3xl border border-primary/10 bg-primary/5 p-8 text-left transition-colors duration-200 hover:border-primary/20 hover:bg-primary/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:p-10 md:rounded-4xl";

  const content = (
    <>
      <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-background text-primary ring-1 ring-primary/10">
        {icon}
      </div>

      <h3 className="inline-flex items-center gap-1.5 text-2xl font-semibold leading-[1.08] tracking-[-0.035em] text-primary sm:text-3xl">
        <span>{title}</span>
        <CaretRightIcon
          size={18}
          weight="bold"
          aria-hidden="true"
          className="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
        />
      </h3>

      <p className="mt-3 text-pretty text-lg font-normal leading-relaxed text-primary/75 sm:text-xl">
        {description}
      </p>
    </>
  );

  if (isExternal) {
    return (
      <Link href={href} className={cardClasses}>
        {content}
      </Link>
    );
  }

  return (
    <Link href={href} className={cardClasses}>
      {content}
    </Link>
  );
}