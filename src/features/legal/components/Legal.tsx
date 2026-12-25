import PublicHeader from "@/shared/components/PublicHeader";
import PublicFooter from "@/shared/components/PublicFooter";
import Main from "@/features/legal/components/Main/Main";

function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PublicHeader />
      <div className="grow">{children}</div>
      <PublicFooter />
    </div>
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
