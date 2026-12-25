import Link from "next/link";
import Logo from "@/shared/components/Logo";

export type PublicFooterLink = {
  name: string;
  href: string;
};

interface PublicFooterProps {
  navigationLinks?: PublicFooterLink[];
}

const DEFAULT_NAVIGATION_LINKS: PublicFooterLink[] = [
  { name: "Inicio", href: "/" },
  { name: "Iniciar sesión", href: "/auth/login" },
  { name: "Registrar tienda", href: "/auth/register" },
];

const LEGAL_LINKS: PublicFooterLink[] = [
  { name: "Términos y Condiciones", href: "/legal/termsAndConditions" },
  { name: "Política de Privacidad", href: "/legal/privacyPolicy" },
  { name: "Política de Cookies", href: "/legal/cookiesPolicy" },
];

export default function PublicFooter({
  navigationLinks = DEFAULT_NAVIGATION_LINKS,
}: PublicFooterProps) {
  return (
    <footer className="border-t border-primary/10 bg-primary/2 text-foreground">
      <div className="mx-auto w-full max-w-7xl px-6 py-14 sm:px-8 sm:py-16 lg:px-12">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-12">
          <div className="space-y-4">
            <Logo />
            <p className="max-w-xs text-sm font-normal leading-relaxed text-foreground/70 sm:text-base">
              Orden, ventas, fiados y catálogo en un solo lugar para tu tienda de ropa.
            </p>
          </div>

          <nav aria-label="Navegación del pie de página">
            <h2 className="mb-4 text-sm font-semibold tracking-tight text-primary">
              Navegación
            </h2>
            <ul className="space-y-2.5">
              {navigationLinks.map((link) => (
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

          <nav aria-label="Enlaces legales">
            <h2 className="mb-4 text-sm font-semibold tracking-tight text-primary">
              Legal
            </h2>
            <ul className="space-y-2.5">
              {LEGAL_LINKS.map((link) => (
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

          <div>
            <h2 className="mb-4 text-sm font-semibold tracking-tight text-primary">
              Ubicación
            </h2>
            <address className="not-italic space-y-1 text-sm font-normal leading-relaxed text-foreground/70 sm:text-base">
              <p>La Unión, Nariño</p>
              <p>Colombia</p>
            </address>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-primary/10 pt-8 sm:flex-row sm:items-center">
          <p className="text-sm font-normal leading-relaxed text-foreground/65">
            © {new Date().getFullYear()} KODA. Todos los derechos reservados.
          </p>
          <Link
            href="/help"
            className="rounded-sm text-sm font-normal leading-relaxed text-foreground/70 transition-colors duration-200 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Centro de ayuda
          </Link>
        </div>
      </div>
    </footer>
  );
}
