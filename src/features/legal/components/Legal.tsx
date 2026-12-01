import Header from "@/features/legal/components/Header/Header";
import Footer from "@/features/legal/components/Footer/Footer";
import Main from "@/features/legal/components/Main/Main";

function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      {children}
      <Footer />
    </>
  );
}

export function TermsAndCondition() {
  return (
    <LegalLayout>
      <Main documentKey="terms" />
    </LegalLayout>
  );
}

export function PrivacyPolicy() {
  return (
    <LegalLayout>
      <Main documentKey="privacy" />
    </LegalLayout>
  );
}

export function CookiePolicy() {
  return (
    <LegalLayout>
      <Main documentKey="cookies" />
    </LegalLayout>
  );
}