import Link from "next/link";

export default function Rights() {
  return (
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
  );
}
