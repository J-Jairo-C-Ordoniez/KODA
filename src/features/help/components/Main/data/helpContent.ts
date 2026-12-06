export const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_EMAIL_HELP ?? "";

export function buildSupportMailto(subject: string, body?: string): string {
  const queryParts = [`subject=${encodeURIComponent(subject)}`];
  if (body) {
    queryParts.push(`body=${encodeURIComponent(body)}`);
  }
  return `mailto:${SUPPORT_EMAIL}?${queryParts.join("&")}`;
}

export type HelpTopicId = "ventas" | "inventario" | "fiados" | "catalogo" | "cuenta";

export interface HelpTopic {
  id: HelpTopicId;
  label: string;
  title: string;
  summary: string;
  emailSubject: string;
  actionLabel: string;
  image: {
    src: string;
    alt: string;
  };
}

export const helpTopics: HelpTopic[] = [
  {
    id: "ventas",
    label: "Ventas y POS",
    title: "Cobra y cierra tu día sin dudas.",
    summary:
      "Te ayudamos con dudas al registrar ventas, aplicar variantes o revisar el cierre de tu jornada.",
    emailSubject: "Ayuda con Ventas y POS en KODA",
    actionLabel: "Escribir sobre ventas y POS",
    image: {
      src: "/gallerySales.png",
      alt: "Pantalla de KODA preparada para registrar una venta en mostrador.",
    },
  },
  {
    id: "inventario",
    label: "Inventario",
    title: "Tus tallas y colores siempre claros.",
    summary:
      "Resolvemos dudas al cargar prendas, ajustar stock o migrar tu catálogo desde Excel o libreta.",
    emailSubject: "Ayuda con Inventario en KODA",
    actionLabel: "Escribir sobre inventario",
    image: {
      src: "/galleryInventory.png",
      alt: "Gestión ordenada del inventario de prendas en KODA.",
    },
  },
  {
    id: "fiados",
    label: "Fiados",
    title: "Cuentas por cobrar en orden.",
    summary:
      "Te guiamos para registrar ventas fiadas, anotar abonos parciales y mantener tus saldos al día.",
    emailSubject: "Ayuda con Fiados y Clientes en KODA",
    actionLabel: "Escribir sobre fiados",
    image: {
      src: "/gallery3.jpg",
      alt: "Seguimiento de clientes y saldos pendientes en KODA.",
    },
  },
  {
    id: "catalogo",
    label: "Catálogo web",
    title: "Tu tienda visible en línea.",
    summary:
      "Te ayudamos a personalizar tu enlace público para que tus clientes vean tus prendas disponibles.",
    emailSubject: "Ayuda con mi Catálogo Web en KODA",
    actionLabel: "Escribir sobre catálogo web",
    image: {
      src: "/gallery4.jpg",
      alt: "Vista del catálogo en línea de una tienda en KODA.",
    },
  },
  {
    id: "cuenta",
    label: "Cuenta y plan",
    title: "Tu equipo, acceso y suscripción.",
    summary:
      "Soporte directo para verificación de correo, permisos de vendedores o cambios en tu plan.",
    emailSubject: "Ayuda con mi Cuenta o Plan en KODA",
    actionLabel: "Escribir sobre cuenta y plan",
    image: {
      src: "/gallery5.jpg",
      alt: "Administración de cuenta y equipo de trabajo en KODA.",
    },
  },
];

export interface SupportFeatureCard {
  id: string;
  title: string;
  description: string;
  actionLabel: string;
  href: string;
  isExternal?: boolean;
  image: {
    src: string;
    alt: string;
  };
}

export const supportFeatureCards: SupportFeatureCard[] = [
  {
    id: "onboarding-migration",
    title: "De tu libreta o Excel a KODA.",
    description:
      "Pasamos tus prendas, tallas, colores y saldos de fiados contigo para que arranques con datos reales.",
    actionLabel: "Solicitar acompañamiento",
    href: buildSupportMailto("Acompañamiento inicial en KODA"),
    isExternal: true,
    image: {
      src: "/galleryInventory.png",
      alt: "Organización del inventario inicial de una tienda en KODA",
    },
  },
  {
    id: "direct-support",
    title: "Soporte directo, sin tickets.",
    description:
      "Si algo falla en mostrador, inventario o fiados, escríbenos directo y te respondemos en menos de 24 horas.",
    actionLabel: "Escribir a soporte ahora",
    href: buildSupportMailto("Soporte técnico KODA"),
    isExternal: true,
    image: {
      src: "/gallerySales.png",
      alt: "Punto de venta KODA preparado para registrar ventas rápidas",
    },
  },
  {
    id: "catalog-and-team",
    title: "Tu catálogo y equipo al día.",
    description:
      "¿Dudas configurando tu enlace público o permisos de vendedores? Te guiamos paso a paso por correo.",
    actionLabel: "Consultar sobre mi tienda",
    href: buildSupportMailto("Duda sobre catálogo o equipo en KODA"),
    isExternal: true,
    image: {
      src: "/gallery2.jpg",
      alt: "Gestión del catálogo de productos y equipo desde KODA",
    },
  },
];
