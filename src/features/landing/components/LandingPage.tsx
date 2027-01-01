import Main from '@/features/landing/components/Main/Main';
import Footer from '@/features/landing/components/Footer/Footer';
import ClearInvalidSession from '@/features/landing/components/ClearInvalidSession';
import { LandingPlansProvider } from '@/features/landing/context/LandingPlansContext';

export default function LandingPage({
  clearInvalidSession = false,
}: {
  clearInvalidSession?: boolean;
}) {
  return (
    <LandingPlansProvider>
      {clearInvalidSession && <ClearInvalidSession />}
      <div className="bg-background text-foreground min-h-screen selection:bg-accent/25 selection:text-foreground relative font-sans overflow-x-clip">
        <Main />
        <Footer />
      </div>
    </LandingPlansProvider>
  );
}