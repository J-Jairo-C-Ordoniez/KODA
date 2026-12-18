'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  MinusIcon,
  PackageIcon,
  PlusIcon,
  ShoppingBagIcon,
  TrashIcon,
  WhatsappLogoIcon,
  XIcon,
} from '@phosphor-icons/react';
import { formatCurrency } from '@/lib/formatters';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import Button from '@/shared/components/Button';

interface Props {
  slug: string;
  businessName: string;
  whatsApp?: string;
}

const EMPTY_BAG: never[] = [];

export default function StoreBagDrawer({ slug, businessName, whatsApp }: Props) {
  const isOpen = useStorefrontStore((s) => s.isBagOpen);
  const setBagOpen = useStorefrontStore((s) => s.setBagOpen);
  const bag = useStorefrontStore((s) => s.bagsBySlug[slug]) ?? EMPTY_BAG;
  const updateBagQuantity = useStorefrontStore((s) => s.updateBagQuantity);
  const removeFromBag = useStorefrontStore((s) => s.removeFromBag);
  const clearBag = useStorefrontStore((s) => s.clearBag);

  if (!isOpen) return null;

  const subtotal = bag.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalCount = bag.reduce((sum, item) => sum + item.quantity, 0);

  const handleWhatsAppCheckout = () => {
    if (!whatsApp || bag.length === 0) return;

    const lines = bag.map(
      (item, index) =>
        `${index + 1}. *${item.name}* (${item.color} · Talla ${item.size}) x${item.quantity} — ${formatCurrency(item.price * item.quantity)}`
    );

    const message = encodeURIComponent(
      `Hola ${businessName}, quiero confirmar esta selección:\n\n${lines.join('\n')}\n\nTotal estimado: *${formatCurrency(subtotal)}*`
    );

    window.open(`https://wa.me/57${whatsApp}?text=${message}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Bolsa de selección"
    >
      <div
        className="absolute inset-0 bg-primary/25 backdrop-blur-sm animate-fade-in"
        onClick={() => setBagOpen(false)}
        aria-hidden="true"
      />

      <aside className="relative flex h-full w-full max-w-md flex-col border-l border-primary/10 bg-background shadow-[0_24px_64px_rgba(9,9,11,0.16)] sm:rounded-l-3xl">
        <header className="flex items-center justify-between border-b border-primary/8 px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-primary">
              Tu bolsa {totalCount > 0 ? `(${totalCount})` : ''}
            </h2>
            <p className="text-xs text-foreground/60">
              Guarda prendas y envía tu pedido directo por WhatsApp.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setBagOpen(false)}
            aria-label="Cerrar bolsa"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary/6 text-primary transition-colors hover:bg-primary/12 cursor-pointer"
          >
            <XIcon size={18} weight="bold" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {bag.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center py-12">
              <span className="grid size-14 place-items-center rounded-full bg-primary/6 text-primary/45">
                <ShoppingBagIcon size={26} weight="regular" />
              </span>
              <div className="space-y-1.5">
                <p className="text-base font-semibold tracking-tight text-primary">
                  Tu bolsa está vacía
                </p>
                <p className="max-w-xs text-sm leading-relaxed text-foreground/65">
                  Explora el catálogo y agrega tus prendas favoritas para consultar disponibilidad o pedirlas juntas.
                </p>
              </div>
              <Button
                variant="outline"
                shape="pill"
                size="sm"
                onClick={() => setBagOpen(false)}
              >
                Seguir explorando
              </Button>
            </div>
          ) : (
            <ul className="space-y-4">
              {bag.map((item) => (
                <li
                  key={item.variantId}
                  className="flex gap-4 rounded-2xl border border-primary/8 bg-primary/3 p-3.5"
                >
                  <Link
                    href={`/${slug}/product/${item.variantId}`}
                    onClick={() => setBagOpen(false)}
                    className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-primary/5"
                  >
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="80px"
                        className="object-cover object-center"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-primary/25">
                        <PackageIcon size={24} />
                      </div>
                    )}
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/${slug}/product/${item.variantId}`}
                          onClick={() => setBagOpen(false)}
                          className="block truncate text-sm font-semibold tracking-tight text-primary hover:underline"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-0.5 text-xs text-foreground/60">
                          {item.color} · Talla {item.size}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromBag(slug, item.variantId)}
                        aria-label={`Quitar ${item.name}`}
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-primary/45 transition-colors hover:bg-primary/8 hover:text-primary cursor-pointer"
                      >
                        <TrashIcon size={15} />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center gap-1 rounded-full border border-primary/10 bg-background p-0.5">
                        <button
                          type="button"
                          onClick={() => updateBagQuantity(slug, item.variantId, item.quantity - 1)}
                          aria-label="Disminuir cantidad"
                          className="grid size-6 place-items-center rounded-full text-primary/70 transition-colors hover:bg-primary/8 hover:text-primary cursor-pointer"
                        >
                          <MinusIcon size={12} weight="bold" />
                        </button>
                        <span className="min-w-6 text-center text-xs font-semibold text-primary">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateBagQuantity(slug, item.variantId, item.quantity + 1)}
                          aria-label="Aumentar cantidad"
                          className="grid size-6 place-items-center rounded-full text-primary/70 transition-colors hover:bg-primary/8 hover:text-primary cursor-pointer"
                        >
                          <PlusIcon size={12} weight="bold" />
                        </button>
                      </div>

                      <p className="text-sm font-semibold text-primary">
                        {formatCurrency(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {bag.length > 0 && (
          <footer className="border-t border-primary/8 bg-background px-6 py-5 space-y-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-foreground/65">Subtotal estimado</span>
              <span className="text-xl font-semibold tracking-tight text-primary">
                {formatCurrency(subtotal)}
              </span>
            </div>

            <div className="space-y-2">
              {whatsApp ? (
                <Button
                  variant="dark"
                  shape="pill"
                  size="lg"
                  fullWidth
                  onClick={handleWhatsAppCheckout}
                  leftIcon={<WhatsappLogoIcon size={19} weight="fill" />}
                >
                  Pedir selección por WhatsApp
                </Button>
              ) : (
                <p className="rounded-2xl bg-primary/5 p-3 text-center text-xs text-foreground/60">
                  Esta tienda aún no tiene WhatsApp configurado.
                </p>
              )}

              <button
                type="button"
                onClick={() => clearBag(slug)}
                className="w-full py-1.5 text-xs font-medium text-foreground/55 transition-colors hover:text-primary cursor-pointer"
              >
                Vaciar bolsa
              </button>
            </div>
          </footer>
        )}
      </aside>
    </div>
  );
}
