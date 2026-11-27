"use client";

import { useEffect, useState } from 'react';
import Main from '@/features/landing/components/Main/Main';
import Footer from '@/features/landing/components/Footer/Footer';
import IntroSequence from '@/features/landing/components/Main/sections/IntroSequence';

export default function LandingPage() {
  const [isIntroVisible, setIsIntroVisible] = useState(true);
  const [isHeroReady, setIsHeroReady] = useState(false);

  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = isIntroVisible ? 'hidden' : originalOverflow;

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isIntroVisible]);

  return (
    <div className="bg-background text-foreground min-h-screen selection:bg-accent/25 selection:text-foreground relative font-sans overflow-x-hidden">
      {isIntroVisible && (
        <IntroSequence
          onExitStart={() => setIsHeroReady(true)}
          onComplete={() => setIsIntroVisible(false)}
        />
      )}
      <Main heroReady={isHeroReady} />
      <Footer />
    </div>
  );
}
