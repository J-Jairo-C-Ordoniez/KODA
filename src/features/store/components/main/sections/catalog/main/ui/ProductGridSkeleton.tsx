'use client';

interface Props {
  count?: number;
}

export default function ProductGridSkeleton({ count = 4 }: Props) {
  return (
    <section
      aria-busy="true"
      aria-label="Cargando prendas del catálogo"
      className="mx-auto w-full max-w-6xl px-4 pt-8 pb-4 sm:px-6 sm:pt-10"
    >
      <div className="grid grid-cols-1 gap-7 md:grid-cols-2 md:gap-8 lg:gap-10">
        {Array.from({ length: count }, (_, idx) => (
          <div
            key={idx}
            className="flex h-[31rem] flex-col justify-between overflow-hidden rounded-3xl bg-primary/5 p-6 sm:h-[34rem] sm:p-8 md:h-[36rem] lg:h-[38rem] md:rounded-4xl"
          >
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-3">
                <div className="h-7 w-3/4 animate-pulse rounded-full bg-primary/10 sm:h-8" />
                <div className="h-6 w-28 shrink-0 animate-pulse rounded-full bg-primary/8" />
              </div>
              <div className="h-6 w-1/3 animate-pulse rounded-full bg-primary/10 sm:h-7" />
              <div className="h-3 w-20 animate-pulse rounded-full bg-primary/8" />
            </div>

            <div className="my-5 flex-1 animate-pulse rounded-2xl bg-primary/6 sm:my-6" />

            <div className="flex items-center justify-between gap-3">
              <div className="h-8 w-20 animate-pulse rounded-full bg-primary/10" />
              <div className="flex items-center gap-2 md:hidden">
                <div className="size-10 animate-pulse rounded-full bg-primary/10" />
                <div className="size-10 animate-pulse rounded-full bg-primary/10" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
