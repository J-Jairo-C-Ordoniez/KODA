import RenderVisual from '@/features/landing/components/Main/ui/RenderVisual';
import { GallerySlideId } from '@/features/landing/components/Main/data/gallerySlides';

interface GallerySlideProps {
  slide: {
    id: GallerySlideId;
    message: string;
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
      <header className="mx-auto max-w-2xl text-center">
        <h3 className="text-2xl font-medium leading-tight tracking-tight text-primary sm:text-3xl">
          {slide.message}
        </h3>
      </header>

      <div className="gallery-animation flex min-h-0 flex-1 items-center justify-center pt-4 sm:pt-6">
        {isActive && <RenderVisual id={slide.id} />}
      </div>
    </article>
  );
}
