import RenderVisual from '@/features/landing/components/Main/ui/RenderVisual';
import { GallerySlideId } from '@/features/landing/components/Main/data/gallerySlides';

interface GallerySlideProps {
  slide: {
    id: GallerySlideId;
    title: string;
    description: string;
  };
  isActive: boolean;
  onHoverChange: (isHovered: boolean) => void;
}

export default function GallerySlide({ slide, isActive, onHoverChange }: GallerySlideProps) {
  return (
    <article
      className={`absolute inset-0 flex flex-col overflow-hidden rounded-3xl border border-primary/10 bg-background p-6 shadow-sm transition-all duration-700 sm:p-10 md:rounded-4xl ${isActive ? 'translate-x-0 opacity-100' : 'pointer-events-none translate-x-8 opacity-0'}`}
      aria-hidden={!isActive}
      role="group"
      aria-roledescription="slide"
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
    >
      <header className="mx-auto max-w-md text-center">
        <h3 className="text-2xl font-bold leading-tight tracking-tight text-primary sm:text-3xl">
          {slide.title}
        </h3>
        <p className="mt-1 text-2xl font-bold leading-tight tracking-tight text-foreground/50 sm:text-3xl">
          {slide.description}
        </p>
      </header>

      <div className="gallery-animation flex min-h-0 flex-1 items-center justify-center pt-4 sm:pt-6">
        {isActive && <RenderVisual id={slide.id} />}
      </div>
    </article>
  );
}
