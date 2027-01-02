import Image from "next/image";

import { autonomyIntro } from "@/features/landing/components/Main/data/autonomyContent";

export default function AutonomyFrame() {
  return (
    <article className="mx-auto flex min-h-svh w-full max-w-7xl flex-col items-center justify-center px-6 py-16 sm:px-8 lg:px-12">
      <h2
        id="autonomy-heading"
        className="autonomy-intro-copy w-full max-w-2xl text-left text-xl font-medium leading-snug tracking-tight sm:text-2xl md:text-3xl"
      >
        <span className="text-editorial-blue">{autonomyIntro.highlight}</span>{" "}
        <span id="autonomy-description" className="text-foreground">
          {autonomyIntro.description}
        </span>
      </h2>

      <figure className="autonomy-intro-visual relative mt-8 aspect-16/10 w-full max-w-4xl overflow-hidden rounded-3xl bg-primary/5 shadow-[0_18px_50px_rgba(9,9,11,0.08)] sm:mt-10 md:rounded-4xl">
        <Image
          src={autonomyIntro.image.src}
          alt={autonomyIntro.image.alt}
          fill
          sizes="(max-width: 1023px) 100vw, 896px"
          className="object-cover object-center"
        />
      </figure>
    </article>
  );
}
