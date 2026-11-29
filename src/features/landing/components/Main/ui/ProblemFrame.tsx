import Image from "next/image";

export default function ProblemFrame() {
  return (
    <div className="mx-auto flex h-svh w-full max-w-7xl flex-col items-center justify-center px-4 py-8 text-center sm:px-6 sm:py-10 lg:px-12">
      <header className="shrink-0">
        <hgroup className="flex flex-col items-center">
          <p className="problem-kicker text-2xl font-semibold leading-[1.08] tracking-[-0.035em] text-primary/80 sm:text-3xl">
            Tu tienda crece.
          </p>
          <h2
            id="problem-heading"
            className="problem-title mt-2 max-w-5xl text-[clamp(3.2rem,8vw,7.5rem)] font-medium leading-[0.92] tracking-tight text-primary"
          >
            Pero el control no.
          </h2>
        </hgroup>

        <p className="problem-description mx-auto mt-5 max-w-xl text-base font-normal leading-relaxed text-foreground/75 sm:mt-6 sm:text-lg md:text-xl">
          Cada día pasan muchas cosas: entra dinero, salen prendas, alguien queda debiendo,
          llega mercancía y tu equipo atiende clientes.
        </p>
      </header>

      <div className="problem-visual relative mt-8 h-[clamp(13rem,43svh,30rem)] w-full max-w-5xl sm:mt-10">
        <Image
          src="/problemFrame1.png"
          alt="Una pantalla de portátil con una conexión inalámbrica activa."
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 88vw, 1024px"
          className="object-contain object-center"
        />
      </div>
    </div>
  );
}
