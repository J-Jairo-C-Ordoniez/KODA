import Image from "next/image";

export default function ProblemFrame() {
  return (
    <div className="mx-auto flex h-full w-full max-w-7xl flex-col items-center justify-center py-10 text-center sm:py-12 lg:py-14">
      <header className="shrink-0">
        <hgroup className="flex flex-col items-center">
          <p className="problem-kicker text-3xl font-bold leading-tight tracking-tight text-foreground/50 sm:text-4xl">
            Tu tienda crece.
          </p>
          <h2
            id="problem-heading"
            className="problem-title mt-2 max-w-5xl font-sans text-5xl font-medium leading-none tracking-tight text-primary sm:text-6xl md:text-7xl lg:text-8xl"
          >
            Pero el control no.
          </h2>
        </hgroup>

        <p className="problem-description mx-auto mt-6 max-w-2xl text-base font-normal leading-relaxed text-foreground/75 sm:text-lg md:text-xl">
          Cada día pasan muchas cosas: entra dinero, salen prendas, alguien queda debiendo,
          llega mercancía y tu equipo atiende clientes.
        </p>
      </header>

      <div className="problem-visual relative mt-10 h-48 w-full max-w-4xl overflow-hidden rounded-t-3xl bg-primary/5 sm:mt-12 sm:h-56 sm:rounded-t-4xl md:h-64 lg:h-72">
        <Image
          src="/gallerySales.png"
          alt="Una vendedora atiende a un cliente durante una venta de ropa."
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 88vw, 1152px"
          className="object-cover object-center"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-linear-to-t from-primary/10 via-transparent to-transparent"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
