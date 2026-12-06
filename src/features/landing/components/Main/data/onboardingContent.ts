export type OnboardingMigrationCard = {
  id: string;
  title: string;
  description: string;
  image: {
    src: string;
    alt: string;
  };
};

export const onboardingMethod = {
  intro: {
    prefix: "No tienes que descifrar un sistema difícil solo. ",
    highlight: "Te acompañamos paso a paso",
    suffix: " para que tu tienda pase del cuaderno al orden digital con calma.",
  },
  highlights: {
    leadPrefix: "Acompañamiento real ",
    leadHighlight: "desde el primer día,",
    leadSuffix: " pensado para que tú y tu equipo vendan sin miedo.",
  },
  image: {
    src: "/galleryInventory.png",
    alt: "Vista de KODA en un portátil organizando el inventario inicial de una tienda.",
  },
};

export const onboardingMigration = {
  headingPrefix: "Tu libreta, en ",
  headingHighlight: "KODA.",
  description:
    "No tienes que empezar desde cero ni frenar tus ventas. Pasamos tu información histórica contigo para que arranques con datos reales y tranquilidad.",
  cards: [
    {
      id: "catalog-migration",
      title: "De tu libreta o Excel a KODA.",
      description:
        "Pasamos tus prendas, tallas, colores y precios por ti. No tienes que trasnochar transcribiendo todo tu inventario.",
      image: {
        src: "/gallery2.jpg",
        alt: "Organización del catálogo inicial de productos desde un portátil.",
      },
    },
    {
      id: "credit-migration",
      title: "Tus fiados siempre claros.",
      description:
        "Subimos tus clientes con saldos pendientes y abonos para que no se pierda ni un solo peso durante el cambio.",
      image: {
        src: "/gallery3.jpg",
        alt: "Registro ordenado de clientes y saldos pendientes en KODA.",
      },
    },
    {
      id: "guided-launch",
      title: "Contigo en tus primeras ventas.",
      description:
        "Te acompañamos mientras cobras y cierras el día hasta que tú y tu equipo operen con total confianza.",
      image: {
        src: "/gallerySales.png",
        alt: "Punto de venta KODA listo para registrar ventas rápidas.",
      },
    },
  ] satisfies OnboardingMigrationCard[],
};
