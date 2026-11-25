import GalleryCarousel from '@/features/landing/components/Main/ui/GalleryCarousel';

export default function Gallery() {
  return (
    <section
      id="gallery"
      className="flex min-h-svh items-center overflow-hidden bg-primary/5 px-4 py-12 sm:px-8 lg:px-12"
      aria-labelledby="gallery-heading"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 sm:gap-10">
        <h2 id="gallery-heading" className="text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl">
          Todo en su lugar.
        </h2>
        <GalleryCarousel />
      </div>
    </section>
  );
}
