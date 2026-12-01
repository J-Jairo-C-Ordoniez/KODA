import { EnvelopeSimpleIcon } from "@phosphor-icons/react";
import Link from "next/link";
import {
  buildSupportMailto,
  SUPPORT_EMAIL,
} from "@/features/help/components/Main/data/helpContent";

export default function ContactCard() {
  const mailtoHref = buildSupportMailto(
    "Soporte técnico KODA",
    "Hola equipo KODA,\n\nNombre de mi tienda:\nCorreo de mi cuenta:\n¿En qué necesito ayuda?:\n"
  );

  return (
    <section
      aria-labelledby="contact-support-heading"
      className="rounded-3xl border border-primary/10 bg-background p-8 text-center shadow-[0_18px_50px_rgba(9,9,11,0.08)] sm:p-12 md:rounded-4xl"
    >
      <h2
        id="contact-support-heading"
        className="text-2xl font-semibold leading-[1.08] tracking-[-0.035em] text-primary sm:text-3xl"
      >
        Para ayudarte más rápido
      </h2>

      <p className="mx-auto mt-3 max-w-2xl text-pretty text-lg font-normal leading-relaxed text-primary/75 sm:text-xl">
        Cuando nos escribas a{" "}
        <Link
          href={mailtoHref}
          className="font-medium text-primary underline decoration-primary/35 underline-offset-4 transition-colors hover:decoration-primary"
        >
          {SUPPORT_EMAIL}
        </Link>
        , incluye el nombre de tu tienda, el correo con el que ingresas y una breve
        descripción o captura de lo ocurrido. Respondemos en menos de 24 horas hábiles.
      </p>

      <div className="mt-7 flex justify-center">
        <a
          href={mailtoHref}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-bold tracking-tight text-background shadow-sm transition-all duration-200 hover:bg-primary/90 active:scale-95 sm:w-auto sm:text-base"
        >
          <EnvelopeSimpleIcon size={18} weight="regular" aria-hidden="true" />
          <span>Escribir a {SUPPORT_EMAIL}</span>
        </a>
      </div>
    </section>
  );
}