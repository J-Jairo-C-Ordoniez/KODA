import Link from 'next/link';

interface Props {
  businessName?: string;
  slug?: string;
  whatsApp?: string;
}

export default function Footer({ businessName, slug, whatsApp }: Props) {
  const storeName = businessName || 'KODA Store';

  return (
    <footer className="border-t border-primary/10 bg-primary/2 text-foreground">
      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-12">
          <div className="space-y-3">
            <Link
              href={slug ? `/${slug}` : '/'}
              className="inline-block text-xl font-semibold tracking-[-0.03em] text-primary transition-opacity hover:opacity-75"
            >
              {storeName}
            </Link>
            <p className="max-w-xs text-sm font-normal leading-relaxed text-foreground/70 sm:text-base">
              Catálogo en línea impulsado por KODA. Consulta tallas, colores y disponibilidad al instante.
            </p>
          </div>

          <nav aria-label="Navegación de la tienda">
            <h2 className="mb-4 text-sm font-semibold tracking-tight text-primary">
              Tienda
            </h2>
            <ul className="space-y-2.5">
              {slug && (
                <>
                  <li>
                    <Link
                      href={`/${slug}`}
                      className="rounded-sm text-sm font-normal leading-relaxed text-foreground/70 transition-colors hover:text-primary sm:text-base"
                    >
                      Catálogo
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={`/${slug}/search`}
                      className="rounded-sm text-sm font-normal leading-relaxed text-foreground/70 transition-colors hover:text-primary sm:text-base"
                    >
                      Buscar prendas
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={`/${slug}/about`}
                      className="rounded-sm text-sm font-normal leading-relaxed text-foreground/70 transition-colors hover:text-primary sm:text-base"
                    >
                      Información
                    </Link>
                  </li>
                </>
              )}
              <li>
                <Link
                  href="/"
                  className="rounded-sm text-sm font-normal leading-relaxed text-foreground/70 transition-colors hover:text-primary sm:text-base"
                >
                  Plataforma KODA
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Enlaces legales">
            <h2 className="mb-4 text-sm font-semibold tracking-tight text-primary">
              Legal
            </h2>
            <ul className="space-y-2.5">
              <li>
                <Link
                  href="/legal/termsAndConditions"
                  className="rounded-sm text-sm font-normal leading-relaxed text-foreground/70 transition-colors hover:text-primary sm:text-base"
                >
                  Términos y Condiciones
                </Link>
              </li>
              <li>
                <Link
                  href="/legal/privacyPolicy"
                  className="rounded-sm text-sm font-normal leading-relaxed text-foreground/70 transition-colors hover:text-primary sm:text-base"
                >
                  Política de Privacidad
                </Link>
              </li>
              <li>
                <Link
                  href="/legal/cookiesPolicy"
                  className="rounded-sm text-sm font-normal leading-relaxed text-foreground/70 transition-colors hover:text-primary sm:text-base"
                >
                  Política de Cookies
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <h2 className="mb-4 text-sm font-semibold tracking-tight text-primary">
              Contacto
            </h2>
            <div className="space-y-2 text-sm font-normal leading-relaxed text-foreground/70 sm:text-base">
              {whatsApp ? (
                <a
                  href={`https://wa.me/57${whatsApp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block transition-colors hover:text-primary"
                >
                  WhatsApp directo
                </a>
              ) : (
                <p>Atención directa en tienda</p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-primary/10 pt-8 sm:flex-row sm:items-center">
          <p className="text-sm font-normal leading-relaxed text-foreground/65">
            © {new Date().getFullYear()} {storeName}. Todos los derechos reservados.
          </p>
          <Link
            href="/"
            className="rounded-sm text-sm font-normal leading-relaxed text-foreground/65 transition-colors hover:text-primary"
          >
            Creado con KODA
          </Link>
        </div>
      </div>
    </footer>
  );
}
