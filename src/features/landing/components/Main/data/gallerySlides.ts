export type GallerySlideId = 'inventory' | 'credit' | 'whatsapp' | 'metrics';

export const GALLERY_SLIDE_DURATION = 10_000;

export const gallerySlides: Array<{
  id: GallerySlideId;
  title: string;
  description: string;
}> = [
  { id: 'inventory', title: 'Inventario al día', description: 'Todo bajo control.' },
  { id: 'credit', title: 'Cobra con calma', description: 'Tus cuentas siempre claras.' },
  { id: 'whatsapp', title: 'Vende por WhatsApp', description: 'Convierte conversaciones en ventas.' },
  { id: 'metrics', title: 'Mide lo importante', description: 'Decide con datos reales.' },
];
