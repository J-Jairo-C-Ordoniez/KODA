import Image from "next/image";

import { clarityScreens } from "@/features/landing/components/Main/data/clarityScreens";

export default function ClarityScreens() {
  return (
    <div>
      {clarityScreens.map((screen) => (
        <article
          key={screen.id}
          className="clarity-screen mx-auto flex min-h-svh w-full max-w-7xl items-center px-4 py-12 sm:px-8 lg:px-12"
          aria-labelledby={`clarity-screen-${screen.id}`}
        >
          <div className="grid w-full items-center gap-10 lg:grid-cols-[minmax(16rem,0.72fr)_minmax(0,1.28fr)] lg:gap-16">
            <header className="clarity-screen-copy max-w-md">
              <h3
                id={`clarity-screen-${screen.id}`}
                className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl"
                style={{ color: screen.accent }}
              >
                {screen.label}
              </h3>
              <p className="mt-3 text-lg font-normal leading-relaxed text-foreground/75 sm:text-xl md:text-2xl">
                {screen.description}
              </p>
            </header>

            <figure className="clarity-screen-visual relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-primary/5 shadow-[0_18px_50px_rgba(9,9,11,0.1)] md:rounded-4xl">
              <Image
                src={screen.image.src}
                alt={screen.image.alt}
                fill
                sizes="(max-width: 1023px) 100vw, 54vw"
                className="object-cover object-center"
              />
            </figure>
          </div>
        </article>
      ))}
    </div>
  );
}
