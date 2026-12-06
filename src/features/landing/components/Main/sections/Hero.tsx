"use client";

import { useState } from "react";

import HeroContent from "@/features/landing/components/Main/ui/HeroContent";
import HeroIntroSequence from "@/features/landing/components/Main/ui/HeroIntroSequence";

export default function Hero() {
  const [isContentReady, setIsContentReady] = useState(false);

  return (
    <section
      className="relative flex min-h-svh items-center justify-center overflow-hidden bg-background px-6 sm:px-8 lg:px-20"
      aria-labelledby="hero-heading"
      aria-describedby="hero-description"
    >
      <HeroContent isReady={isContentReady} />
      <HeroIntroSequence onExitStart={() => setIsContentReady(true)} />
    </section>
  );
}
