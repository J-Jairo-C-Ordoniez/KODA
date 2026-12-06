export type GallerySlideId = 'inventory' | 'sales' | 'credit' | 'whatsapp' | 'sync' | 'team';
export type GallerySlideLayout = 'inventory' | 'overlay' | 'device';

export type GallerySlide = {
  id: GallerySlideId;
  message: string;
  layout: GallerySlideLayout;
  image: {
    src: string;
    alt: string;
  };
};

export const GALLERY_SLIDE_DURATION = 6_000;

export const gallerySlides: GallerySlide[] = [
  {
    id: 'inventory',
    message: 'Inventario por talla y color, siempre claro.',
    layout: 'inventory',
    image: {
      src: '/galleryInventory.png',
      alt: 'Una persona organiza el inventario de su tienda desde Koda en un portátil.',
    },
  },
  {
    id: 'sales',
    message: 'Registra ventas rápidas sin perder el ritmo.',
    layout: 'overlay',
    image: {
      src: '/gallery2.jpg',
      alt: 'Una persona trabaja con un portátil desde su habitación.',
    },
  },
  {
    id: 'credit',
    message: 'Fiados y abonos claros para cuidar tu dinero.',
    layout: 'overlay',
    image: {
      src: '/gallery3.jpg',
      alt: 'Una persona usa un portátil sentada en las gradas de una cancha de baloncesto.',
    },
  },
  {
    id: 'whatsapp',
    message: 'Tu catálogo vende por WhatsApp sin trabajo extra.',
    layout: 'device',
    image: {
      src: '/gallery4.jpg',
      alt: 'Una videollamada abierta en la pantalla de un portátil.',
    },
  },
  {
    id: 'sync',
    message: 'El stock se actualiza con cada venta.',
    layout: 'overlay',
    image: {
      src: '/gallery5.jpg',
      alt: 'Una estudiante utiliza un portátil durante una clase.',
    },
  },
  {
    id: 'team',
    message: 'Delega ventas sabiendo quién hizo cada movimiento.',
    layout: 'device',
    image: {
      src: '/gallery6.jpg',
      alt: 'Una imagen colorida abierta en la pantalla de un portátil.',
    },
  },
];
