export type GallerySlideId = 'inventory' | 'sales' | 'credit' | 'whatsapp' | 'sync' | 'team';

export const GALLERY_SLIDE_DURATION = 6_000;

export const gallerySlides: Array<{
  id: GallerySlideId;
  message: string;
}> = [
  { id: 'inventory', message: 'Inventario por talla y color, siempre claro.' },
  { id: 'sales', message: 'Registra ventas rápidas sin perder el ritmo.' },
  { id: 'credit', message: 'Fiados y abonos claros para cuidar tu dinero.' },
  { id: 'whatsapp', message: 'Tu catálogo vende por WhatsApp sin trabajo extra.' },
  { id: 'sync', message: 'El stock se actualiza con cada venta.' },
  { id: 'team', message: 'Delega ventas sabiendo quién hizo cada movimiento.' },
];
