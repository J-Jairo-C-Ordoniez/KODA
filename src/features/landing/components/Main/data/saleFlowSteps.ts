export type SaleStepId = "find" | "variant" | "payment" | "update";

export type SaleStep = {
  id: SaleStepId;
  title: string;
  description: string;
  image: {
    src: string;
    alt: string;
  };
};

export const saleSteps: SaleStep[] = [
  {
    id: "find",
    title: "Encuentra la prenda",
    description:
      "Busca por nombre y agrega lo que el cliente eligió sin perder el ritmo del mostrador.",
    image: {
      src: "/gallerySales.png",
      alt: "Una pantalla de Koda preparada para registrar una venta.",
    },
  },
  {
    id: "variant",
    title: "Elige talla y color",
    description:
      "KODA te muestra las variantes disponibles para que vendas justo lo que el cliente se lleva.",
    image: {
      src: "/galleryInventory.png",
      alt: "Una persona organiza el inventario de su tienda desde Koda en un portátil.",
    },
  },
  {
    id: "payment",
    title: "Cobra o registra el fiado",
    description:
      "Elige efectivo, transferencia o fiado. Si queda pendiente, KODA lo relaciona con el cliente en ese momento.",
    image: {
      src: "/gallery3.jpg",
      alt: "Una persona usa un portátil para gestionar la información de su tienda.",
    },
  },
  {
    id: "update",
    title: "Todo queda actualizado",
    description:
      "Al confirmar, KODA guarda la venta y descuenta esa talla y color del inventario. Nada queda para anotar después.",
    image: {
      src: "/gallery5.jpg",
      alt: "Una persona revisa la información de su tienda en un portátil.",
    },
  },
];
