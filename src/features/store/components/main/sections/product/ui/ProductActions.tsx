'use client';

import { ShoppingBagIcon, WhatsappLogoIcon } from '@phosphor-icons/react';
import Button from '@/shared/components/Button';

interface Props {
  whatsApp?: string;
  stock: number;
  onAddToBag: () => void;
  onWhatsAppOrder: () => void;
}

export default function ProductActions({
  whatsApp,
  stock,
  onAddToBag,
  onWhatsAppOrder,
}: Props) {
  const isOutOfStock = stock <= 0;

  return (
    <section
      aria-label="Acciones de compra y despacho"
      className="space-y-3 pt-2"
    >
      <Button
        variant="dark"
        shape="pill"
        size="lg"
        fullWidth
        disabled={isOutOfStock}
        onClick={onAddToBag}
        leftIcon={<ShoppingBagIcon size={18} weight="bold" aria-hidden="true" />}
      >
        {isOutOfStock ? 'Prenda agotada' : 'Agregar a la bolsa'}
      </Button>

      {whatsApp ? (
        <Button
          variant="outline"
          shape="pill"
          size="lg"
          fullWidth
          onClick={onWhatsAppOrder}
          leftIcon={<WhatsappLogoIcon size={18} weight="fill" aria-hidden="true" />}
        >
          Pedir directo por WhatsApp
        </Button>
      ) : (
        <p className="rounded-2xl bg-primary/5 p-3 text-center text-xs font-medium text-foreground/55">
          WhatsApp no configurado en esta tienda
        </p>
      )}
    </section>
  );
}
