import Header from "@/features/auth/components/Header/Header";
import Footer from "@/features/auth/components/Footer/Footer";
import MainLogin from "@/features/auth/components/Main/Login";
import MainRegister from "@/features/auth/components/Main/Register";
import MainVerifyEmail from "@/features/auth/components/Main/VerifyEmail";
import MainForgotPassword from "@/features/auth/components/Main/ForgotPassword";

function AuthPageLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground lg:pt-13 max-lg:pb-13">
      <Header />
      <div className="grow">{children}</div>
      <Footer />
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
