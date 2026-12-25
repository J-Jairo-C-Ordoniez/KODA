import PublicHeader from "@/shared/components/PublicHeader";
import PublicFooter from "@/shared/components/PublicFooter";
import MainLogin from "@/features/auth/components/Main/Login";
import MainRegister from "@/features/auth/components/Main/Register";
import MainVerifyEmail from "@/features/auth/components/Main/VerifyEmail";
import MainForgotPassword from "@/features/auth/components/Main/ForgotPassword";

const AUTH_FOOTER_LINKS = [{ name: "Inicio", href: "/" }];

function AuthPageLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PublicHeader />
      <div className="grow">{children}</div>
      <PublicFooter navigationLinks={AUTH_FOOTER_LINKS} />
    </div>
  );
}

export function Login() {
  return (
    <AuthPageLayout>
      <MainLogin />
    </AuthPageLayout>
  );
}

export function Register() {
  return (
    <AuthPageLayout>
      <MainRegister />
    </AuthPageLayout>
  );
}

export function VerifyEmail() {
  return (
    <AuthPageLayout>
      <MainVerifyEmail />
    </AuthPageLayout>
  );
}

export function ForgotPassword() {
  return (
    <AuthPageLayout>
      <MainForgotPassword />
    </AuthPageLayout>
  );
}
