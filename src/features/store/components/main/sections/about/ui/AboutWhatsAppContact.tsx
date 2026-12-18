'use client';

import { WhatsappLogoIcon } from '@phosphor-icons/react';
import Button from '@/shared/components/Button';

interface Props {
  whatsApp: string;
  businessName: string;
}

export default function AboutWhatsAppContact({ whatsApp, businessName }: Props) {
  const whatsappUrl = `https://wa.me/57${whatsApp}`;

  return (
    <section
      aria-labelledby="whatsapp-heading"
      className="flex flex-col justify-between space-y-5 rounded-3xl border border-primary/10 bg-primary/5 p-6 sm:p-8"
    >
      <div className="space-y-3">
        <div className="flex items-center gap-3 text-primary">
          <span className="grid size-10 place-items-center rounded-full bg-[#4A7C6F]/12 text-[#4A7C6F]">
            <WhatsappLogoIcon size={20} weight="fill" aria-hidden="true" />
          </span>
          <h2 id="whatsapp-heading" className="text-lg font-semibold tracking-tight text-primary">
            Atención por WhatsApp
          </h2>
        </div>

        <p className="text-sm font-normal leading-relaxed text-foreground/75 sm:text-base">
          Contacta directamente con nuestro equipo para recibir asesoría personalizada sobre tallas, disponibilidad de prendas y envíos.
        </p>
      </div>

      <address className="not-italic">
        <Button
          variant="dark"
          shape="pill"
          size="md"
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          leftIcon={<WhatsappLogoIcon size={17} weight="fill" aria-hidden="true" />}
          aria-label={`Enviar mensaje directo por WhatsApp a ${businessName}`}
        >
          Escribir a WhatsApp
        </Button>
      </address>
    </section>
  );
}
