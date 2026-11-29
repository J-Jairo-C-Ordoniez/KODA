export default function SaleFlowFrame() {
  return (
    <div className="flex min-h-svh w-full flex-col items-center justify-center px-6 text-center sm:px-8 lg:px-20">
      <h2
        id="sale-flow-heading"
        className="sale-flow-title max-w-5xl text-[clamp(3.2rem,8vw,7.5rem)] font-medium leading-[0.92] tracking-tight text-primary"
      >
        Vendes. Todo queda en orden.
      </h2>

      <p
        id="sale-flow-description"
        className="sale-flow-description mt-4 max-w-2xl text-base font-normal leading-relaxed text-foreground/75 sm:mt-5 sm:text-lg md:text-xl"
      >
        Cada cliente merece tu atención, no que vuelvas a la libreta después. Eliges la talla y el color, cobras o registras el fiado; KODA actualiza el stock y guarda cada detalle al instante.
      </p>
    </div>
  );
}
