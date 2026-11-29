"use client";

import Image from "next/image";
import { PlusIcon } from "@phosphor-icons/react";
import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";

type SaleStep = {
  id: "find" | "variant" | "payment" | "update";
  title: string;
  description: string;
  image: {
    src: string;
    alt: string;
  };
};

const saleSteps: SaleStep[] = [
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

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function SaleFlowSteps() {
  const componentRef = useRef<HTMLElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [activeStepId, setActiveStepId] = useState<SaleStep["id"] | null>(null);
  const activeStep = saleSteps.find((step) => step.id === activeStepId) ?? saleSteps[0];

  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const select = gsap.utils.selector(componentRef);
    const heading = select(".sale-flow-steps-heading");
    const controls = select(".sale-flow-step-control");
    const visual = select(".sale-flow-steps-visual");

    gsap.set([heading, controls, visual], { autoAlpha: 0, y: 24 });

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: componentRef.current,
        start: "top 72%",
        once: true,
      },
      defaults: { ease: "power2.out" },
    });

    timeline
      .to(heading, { autoAlpha: 1, y: 0, duration: 0.45 })
      .to(controls, { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.08 }, "-=0.2")
      .to(visual, { autoAlpha: 1, y: 0, duration: 0.65 }, "-=0.35");

    return () => timeline.kill();
  }, { scope: componentRef });

  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timeline = gsap.fromTo(
      visualRef.current,
      { autoAlpha: 0.3, clipPath: "inset(8% round 1.5rem)", filter: "blur(6px)", scale: 1.08 },
      { autoAlpha: 1, clipPath: "inset(0% round 0rem)", filter: "blur(0px)", scale: 1, duration: 0.75, ease: "power3.out" }
    );

    return () => timeline.kill();
  }, { scope: componentRef, dependencies: [activeStepId], revertOnUpdate: true });

  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!panelRef.current) return;

    const timeline = gsap.fromTo(
      panelRef.current,
      { autoAlpha: 0, height: 0, y: -14, scale: 0.97 },
      { autoAlpha: 1, height: "auto", y: 0, scale: 1, duration: 0.7, ease: "power3.out" }
    );

    return () => timeline.kill();
  }, { scope: componentRef, dependencies: [activeStepId], revertOnUpdate: true });

  return (
    <article
      ref={componentRef}
      className="flex min-h-svh w-full items-center overflow-hidden px-4 py-12 sm:px-8 lg:px-12"
      aria-labelledby="sale-flow-steps-heading"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 sm:gap-10">
        <h3
          id="sale-flow-steps-heading"
          className="sale-flow-steps-heading text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl"
        >
          Así de fácil es vender.
        </h3>

        <div className="mx-auto grid w-full max-w-6xl items-center gap-8 overflow-hidden rounded-3xl border border-primary/10 bg-primary/5 p-5 shadow-sm md:h-[68svh] md:min-h-135 md:max-h-175 md:rounded-4xl sm:p-8 lg:grid-cols-[minmax(17rem,0.72fr)_minmax(0,1.28fr)] lg:gap-12 lg:p-10">
          <div className="flex flex-col items-start gap-2" aria-label="Pasos para registrar una venta">
            {saleSteps.map((step) => {
              const isActive = step.id === activeStepId;

              return (
                <div key={step.id} className="sale-flow-step-control w-full">
                  {isActive && (
                    <div
                      ref={panelRef}
                      id={`sale-flow-panel-${step.id}`}
                      role="region"
                      aria-label={step.title}
                      className="max-w-sm overflow-hidden rounded-3xl bg-primary/7 px-5 py-4 shadow-sm"
                    >
                      <p className="text-base font-normal leading-relaxed text-foreground/75 sm:text-lg md:text-xl">
                        <strong className="font-semibold text-primary">{step.title}.</strong>{" "}
                        {step.description}
                      </p>
                    </div>
                  )}

                  {!isActive && (
                    <button
                      type="button"
                      onClick={() => setActiveStepId(step.id)}
                      className="inline-flex items-center gap-2 rounded-full bg-primary/7 px-4 py-3 text-left text-base font-medium leading-tight text-primary transition-colors hover:bg-primary/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 sm:text-lg"
                    >
                      <PlusIcon size={19} aria-hidden="true" />
                      {step.title}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <figure className="sale-flow-steps-visual relative aspect-[4/3] min-h-72 overflow-hidden rounded-3xl bg-background shadow-[0_18px_50px_rgba(9,9,11,0.08)]">
            <div ref={visualRef} className="absolute inset-0">
              <Image
                key={activeStep.id}
                src={activeStep.image.src}
                alt={activeStep.image.alt}
                fill
                sizes="(max-width: 1023px) 100vw, 54vw"
                className="object-cover object-center"
              />
            </div>
          </figure>
        </div>
      </div>
    </article>
  );
}
