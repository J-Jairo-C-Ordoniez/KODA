import Image from "next/image";

export default function ClarityFrame() {
  return (
    <div className="mx-auto flex min-h-svh w-full max-w-7xl flex-col justify-center px-4 py-12 sm:px-8 lg:px-12">
      <div className="mx-auto w-full max-w-6xl">
        <h2
          id="clarity-heading"
          className="max-w-5xl text-6xl font-bold leading-tight tracking-tight text-foreground sm:text-7xl"
        >
          <span
            className="clarity-lead"
            style={{
              backgroundImage: "linear-gradient(90deg, #df764c 0%, #b780bd 31%, #6f85e3 55%, #4c83df 72%, #142936 100%)",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              color: "transparent",
              WebkitTextFillColor: "transparent",
            }}
          >
            Cierras el día con claridad.
          </span>{" "}
          <span className="clarity-lead">Todo lo importante queda a la vista.</span>
        </h2>

        <figure className="clarity-visual relative mt-12 aspect-video w-full overflow-hidden rounded-3xl bg-primary/5 shadow-[0_18px_50px_rgba(9,9,11,0.08)] sm:mt-16 md:rounded-4xl">
          <Image
            src="/galleryInventory.png"
            alt="Una persona revisa el inventario de su tienda desde Koda."
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 88vw, 1152px"
            className="object-cover object-center"
          />
        </figure>
      </div>
    </div>
  );
}
