"use client";

import Link from "next/link";
import { useLandingPlansContext } from "@/features/landing/context/LandingPlansContext";

export type FooterLink = {
  name: string;
  href: string;
};

type LinkColumnProps = {
  title: string;
  ariaLabel: string;
  links: FooterLink[];
};

export default function LinkColumn({ title, ariaLabel, links }: LinkColumnProps) {
  const { showPlansLink } = useLandingPlansContext();
  const visibleLinks = showPlansLink
    ? links
    : links.filter((link) => link.href !== "#plans");

  return (
    <nav aria-label={ariaLabel}>
      <h2 className="mb-4 text-sm font-semibold tracking-tight text-primary">
        {title}
      </h2>
      <ul className="space-y-2.5">
        {visibleLinks.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="rounded-sm text-sm font-normal leading-relaxed text-foreground/70 transition-colors duration-200 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:text-base"
            >
              {link.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
