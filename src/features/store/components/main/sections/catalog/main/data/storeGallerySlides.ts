export const STORE_GALLERY_DURATION = 6_000;

export type StoreGalleryItem =
  | {
      id: string;
      kind: 'image';
      label: string;
      image: {
        src: string;
        alt: string;
      };
    }
  | {
      id: string;
      kind: 'text';
      variant: 'solid' | 'gradient';
      title: string;
    };

// Ritmo en bucle: 2 imágenes + 1 texto, 2 imágenes + 1 texto (6 items).
export const storeGalleryItems: StoreGalleryItem[] = [
  {
    id: 'look-1',
    kind: 'image',
    label: 'Look urbano diario',
    image: {
      src: '/gallery2.jpg',
      alt: 'Prenda casual y cómoda para el día a día.',
    },
  },
  {
    id: 'look-2',
    kind: 'image',
    label: 'Estilo versátil',
    image: {
      src: '/gallery3.jpg',
      alt: 'Chaqueta y camiseta de corte relajado.',
    },
  },
  {
    id: 'story-1',
    kind: 'text',
    variant: 'solid',
    title: 'Cada prenda, tu estilo.',
  },
  {
    id: 'look-3',
    kind: 'image',
    label: 'Texturas y detalle',
    image: {
      src: '/gallery5.jpg',
      alt: 'Suéter tejido con textura y acabado detallado.',
    },
  },
  {
    id: 'look-4',
    kind: 'image',
    label: 'Esencia cotidiana',
    image: {
      src: '/gallery2.jpg',
      alt: 'Prenda casual y cómoda para el día a día.',
    },
  },
  {
    id: 'story-2',
    kind: 'text',
    variant: 'gradient',
    title: 'Diseño. Calidad. Confianza.',
  },
];
