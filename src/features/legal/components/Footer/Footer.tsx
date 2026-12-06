import Brand from "@/features/legal/components/Footer/ui/Brand";
import LinkColumn, { type FooterLink } from "@/features/legal/components/Footer/ui/LinkColumn";
import Location from "@/features/legal/components/Footer/ui/Location";
import Rights from "@/features/legal/components/Footer/ui/Rights";

const linkColumns: { title: string; ariaLabel: string; links: FooterLink[] }[] = [
  {
    title: "Navegación",
    ariaLabel: "Navegación del pie de página",
    links: [
      { name: "Inicio", href: "/" },
      { name: "Iniciar sesión", href: "/auth/login" },
      { name: "Registrar negocio", href: "/auth/register" },
    ],
  },
  {
    title: "Legal",
    ariaLabel: "Enlaces legales",
    links: [
      { name: "Términos y Condiciones", href: "/legal/termsAndConditions" },
      { name: "Política de Privacidad", href: "/legal/privacyPolicy" },
      { name: "Política de Cookies", href: "/legal/cookiesPolicy" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-primary/10 bg-primary/2 text-foreground">
      <div className="mx-auto w-full max-w-7xl px-6 py-14 sm:px-8 sm:py-16 lg:px-12">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-12">
          <Brand />
          {linkColumns.map((column) => (
            <LinkColumn
              key={column.title}
              title={column.title}
              ariaLabel={column.ariaLabel}
              links={column.links}
            />
          ))}
          <Location />
        </div>

        <Rights />
      </div>
    </footer>
  );
}
