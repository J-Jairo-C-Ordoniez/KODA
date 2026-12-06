export type ClarityScreen = {
  id: "summary" | "products" | "sales" | "customers" | "team";
  label: string;
  description: string;
  accent: string;
  image: {
    src: string;
    alt: string;
  };
};

export const clarityScreens: ClarityScreen[] = [
  {
    id: "summary",
    label: "Resumen del día.",
    description:
      "Termina la jornada viendo lo que entró, los abonos recibidos y las alertas que requieren atención. Ya no necesitas reconstruir el día desde la libreta: sabes dónde poner la mirada.",
    accent: "#df764c",
    image: {
      src: "/galleryInventory.png",
      alt: "Vista previa del resumen diario de Koda.",
    },
  },
  {
    id: "products",
    label: "Productos bajo control.",
    description:
      "Cada prenda conserva su talla, color, precio y stock disponible. Puedes reponer a tiempo y evitar vender algo que ya no tienes en el local.",
    accent: "#b780bd",
    image: {
      src: "/gallery2.jpg",
      alt: "Vista previa de la gestión de productos de Koda.",
    },
  },
  {
    id: "sales",
    label: "Ventas sin frenar el ritmo.",
    description:
      "Busca la prenda, agrégala al ticket y cobra desde una misma pantalla. Cada venta queda registrada en el momento para que puedas atender sin distraerte.",
    accent: "#6f85e3",
    image: {
      src: "/gallerySales.png",
      alt: "Vista previa del punto de venta de Koda.",
    },
  },
  {
    id: "customers",
    label: "Fiados claros y cercanos.",
    description:
      "Consulta quién debe, cuánto debe y cada abono recibido. Cobrar conserva la confianza de siempre, pero deja de depender de la memoria.",
    accent: "#4c83df",
    image: {
      src: "/gallery3.jpg",
      alt: "Vista previa de clientes y fiados en Koda.",
    },
  },
  {
    id: "team",
    label: "Tu equipo, con respaldo.",
    description:
      "Cada movimiento queda asociado a quien lo realizó. Delegas ventas con tranquilidad, reconoces el trabajo de tu equipo y cierras caja con más confianza.",
    accent: "#c9963a",
    image: {
      src: "/gallery6.jpg",
      alt: "Vista previa de la gestión del equipo en Koda.",
    },
  },
];
