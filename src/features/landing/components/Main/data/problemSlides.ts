export type ProblemSlide = {
  id: "cierre" | "fiados" | "inventario";
  menuLabel: string;
  title: string;
  description: string;
  image: {
    src: string;
    alt: string;
  };
};

export const problemSlides: ProblemSlide[] = [
  {
    id: "cierre",
    menuLabel: "Cierre",
    title: "Al final del día quedan más preguntas que respuestas.",
    description:
      "Terminaste de vender, atendiste clientes y resolviste lo urgente. Pero al cerrar empieza otro trabajo: reconstruir el día. Revisas cuánto entró, qué salió, qué se pagó y lo pendiente. Después de tanto esfuerzo, mereces cerrar tranquilo, sin dudas dando vueltas.",
    image: {
      src: "/problem.jpg",
      alt: "Una tienda de ropa al final de su jornada.",
    },
  },
  {
    id: "fiados",
    menuLabel: "Fiados",
    title: "Los fiados no deberían depender de la memoria.",
    description:
      "Un cliente abona, otro promete volver y una venta queda anotada donde no debería. Poco a poco, cobrar deja de ser claro y se vuelve una búsqueda entre recuerdos, mensajes y papeles. Mereces saber quién debe, cuánto debe y cuándo abonó.",
    image: {
      src: "/problem.jpg",
      alt: "Una tienda de ropa al final de su jornada.",
    },
  },
  {
    id: "inventario",
    menuLabel: "Inventario",
    title: "Tu inventario no puede ser una adivinanza.",
    description:
      "No tendría que sorprenderte que falte una talla cuando alguien la pide. Tampoco comprar de más mientras hay prendas olvidadas en bodega. Cada prenda inmovilizada es dinero. Con claridad en tu inventario vendes mejor y compras con intención y confianza.",
    image: {
      src: "/problem.jpg",
      alt: "Una tienda de ropa al final de su jornada.",
    },
  },
];
