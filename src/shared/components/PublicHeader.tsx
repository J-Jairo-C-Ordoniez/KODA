import Link from "next/link";

export default function PublicHeader() {
  return (
    <header
      aria-label="Navegación de KODA"
      className="sticky top-0 z-50 h-13 w-full border-b border-primary/10 bg-background/92 px-4 backdrop-blur-xl sm:px-6"
    >
      <div className="mx-auto flex h-full w-full max-w-6xl items-center justify-between">
        <Link
          href="/"
          aria-label="Ir al inicio de KODA"
          className="text-lg font-medium leading-[0.92] tracking-tight text-primary transition-opacity hover:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          Koda
        </Link>
      </div>
    </header>
  );
}
