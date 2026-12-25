import PublicHeader from "@/shared/components/PublicHeader";
import PublicFooter from "@/shared/components/PublicFooter";
import Main from "@/features/help/components/Main/Main";

export default function Help() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PublicHeader />
      <div className="grow">
        <Main />
      </div>
      <PublicFooter />
    </div>
  );
}
