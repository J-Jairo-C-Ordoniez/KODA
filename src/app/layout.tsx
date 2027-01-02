import Providers from "@/shared/components/Providers";
import { Metadata } from "next";

import "../styles/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://kodaebon.vercel.app/'),
  title: {
    default: "KODA",
    template: "%s | KODA"
  },
  description: "KODA es una plataforma de gestión para tiendas de ropa: inventario por talla y color, ventas, fiados, empleados y catálogo en línea con pedidos por WhatsApp.",
  keywords: [
    "software para tiendas de ropa",
    "gestión de tiendas de ropa",
    "inventario por talla y color",
    "control de fiados",
    "punto de venta ropa",
    "catálogo por WhatsApp",
    "POS moda",
    "KODA",
  ],
  authors: [{ name: "KODA Team" }],
  creator: "KODA",
  publisher: "KODA",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "es_CO",
    url: "/",
    title: "KODA — Gestión para tiendas de ropa",
    description: "Administra tu tienda de ropa con orden: ventas, inventario por talla y color, fiados, empleados y catálogo público por WhatsApp.",
    siteName: "KODA",
  },
  twitter: {
    card: "summary_large_image",
    title: "KODA — Gestión para tiendas de ropa",
    description: "Administra tu tienda de ropa con orden: ventas, inventario por talla y color, fiados, empleados y catálogo público por WhatsApp.",
  },
  icons: {
    icon: '/icon.svg',
    apple: '/icon.svg',
  },
  manifest: '/manifest.webmanifest',
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="es"
      className="font-vars selection:bg-accent/25 selection:text-foreground"
    >
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
