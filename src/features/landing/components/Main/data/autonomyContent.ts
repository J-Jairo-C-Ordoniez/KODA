export type AutonomyCard = {
  id: string;
  title: string;
  description: string;
  image: {
    src: string;
    alt: string;
  };
};

export const autonomyIntro = {
  highlight: "Tu tienda sigue avanzando, aunque no estés.",
  description:
    "Tus prendas se muestran fuera del local y tu equipo atiende con reglas claras, sin perder el control.",
  image: {
    src: "/gallery2.jpg",
    alt: "Dueña de tienda gestionando su catálogo y ventas desde un portátil.",
  },
};

export const autonomyCards: AutonomyCard[] = [
  {
    id: "catalog-stock",
    title: "Catálogo conectado al stock.",
    description:
      "Lo que cargas en KODA aparece en tu catálogo web. Si una talla se agota, se oculta sola para no prometer de más.",
    image: {
      src: "/galleryInventory.png",
      alt: "Catálogo conectado en tiempo real al inventario de la tienda.",
    },
  },
  {
    id: "whatsapp-orders",
    title: "Pedidos directo a tu WhatsApp.",
    description:
      "Tus clientes eligen prenda, talla y color desde el celular y te escriben con el mensaje listo para cerrar la venta.",
    image: {
      src: "/gallery4.jpg",
      alt: "Atención de pedidos por WhatsApp desde el catálogo público.",
    },
  },
  {
    id: "team-roles",
    title: "Tu equipo vende y cobra abonos.",
    description:
      "Cada vendedor entra rápido a cobrar y registrar abonos de fiados, sin ver tus costos ni las cuentas del negocio.",
    image: {
      src: "/gallerySales.png",
      alt: "Terminal de ventas ágil para empleados.",
    },
  },
  {
    id: "movement-signature",
    title: "Cada movimiento con su firma.",
    description:
      "Sabes exactamente quién hizo cada venta y cada abono del día. Delegas con respaldo y cierras caja sin dudas.",
    image: {
      src: "/gallery6.jpg",
      alt: "Registro de actividad por cada integrante del equipo.",
    },
  },
];
