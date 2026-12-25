import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'KODA',
    short_name: 'KODA',
    description: 'Plataforma de gestión para tiendas de ropa: inventario por talla y color, ventas, fiados, empleados y catálogo por WhatsApp.',
    start_url: '/',
    display: 'standalone',
    background_color: '#FAFAF9',
    theme_color: '#09090B',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
