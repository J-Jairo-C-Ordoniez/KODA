import Link from "next/link";

export default function Header() {
  return (
    <header
      aria-label="Navegación de Koda"
      className="fixed inset-x-0 top-0 z-[1001] h-[52px] border-b border-primary/10 bg-background/92 px-4 backdrop-blur-xl sm:px-6 lg:bottom-auto max-lg:top-auto max-lg:bottom-0 max-lg:h-[calc(52px+env(safe-area-inset-bottom))] max-lg:border-t max-lg:border-b-0 max-lg:pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto flex h-full w-full max-w-6xl items-center justify-between">
        <Link
          href="/"
          aria-label="Ir al inicio de Koda"
          className="text-lg font-medium leading-[0.92] tracking-tight text-primary transition-opacity hover:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          Koda
        </Link>
      </div>
    </header>
  );
}
