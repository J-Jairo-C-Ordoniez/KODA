'use client';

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
      >
        {isOutOfStock ? 'Prenda agotada' : 'Añadir a la bolsa'}
      </Button>

      {whatsApp ? (
        <Button
          variant="outline"
          shape="pill"
          size="lg"
          fullWidth
          onClick={onWhatsAppOrder}
        >
          Pedir por WhatsApp
        </Button>
      ) : (
        <p className="rounded-2xl bg-primary/5 p-3 text-center text-xs font-medium text-foreground/60">
          WhatsApp no configurado en esta tienda
        </p>
      )}
    </section>
  );
}
