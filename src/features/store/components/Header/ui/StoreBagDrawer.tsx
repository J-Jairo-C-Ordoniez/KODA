'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import {
  MinusIcon,
  PackageIcon,
  PlusIcon,
  ShoppingBagIcon,
  TrashIcon,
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

  const [shouldRender, setShouldRender] = useState(isOpen);
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previouslyFocusedElementRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!shouldRender) return;

    const backdrop = backdropRef.current;
    const panel = panelRef.current;
    if (!backdrop || !panel) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.killTweensOf([backdrop, panel]);

    if (isOpen) {
      if (prefersReducedMotion) {
        gsap.set(backdrop, { autoAlpha: 1 });
        gsap.set(panel, { xPercent: 0 });
        return;
      }

      gsap.fromTo(
        backdrop,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.3, ease: 'power2.out' }
      );
      gsap.fromTo(
        panel,
        { xPercent: 100 },
        { xPercent: 0, duration: 0.42, ease: 'power3.out' }
      );
    } else {
      if (prefersReducedMotion) {
        setShouldRender(false);
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => setShouldRender(false),
      });

      tl.to(panel, { xPercent: 100, duration: 0.3, ease: 'power3.in' }, 0)
        .to(backdrop, { autoAlpha: 0, duration: 0.24, ease: 'power2.in' }, 0.04);

      return () => {
        tl.kill();
      };
    }

    return () => {
      gsap.killTweensOf([backdrop, panel]);
    };
  }, [isOpen, shouldRender]);

  useEffect(() => {
    if (!isOpen) {
      previouslyFocusedElementRef.current?.focus();
      previouslyFocusedElementRef.current = null;
      return;
    }

    const panel = panelRef.current;
    if (!panel) return;

    previouslyFocusedElementRef.current = document.activeElement as HTMLElement | null;
    const frameId = window.requestAnimationFrame(() => closeButtonRef.current?.focus());
    const focusableSelector =
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const focusableElements = Array.from(
        panel.querySelectorAll<HTMLElement>(focusableSelector)
      );
      if (focusableElements.length === 0) return;

      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', trapFocus);
    return () => {
      window.cancelAnimationFrame(frameId);
      document.removeEventListener('keydown', trapFocus);
    };
  }, [isOpen, shouldRender]);

  if (!shouldRender) return null;

  const subtotal = bag.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalCount = bag.reduce((sum, item) => sum + item.quantity, 0);

  const handleWhatsAppCheckout = () => {
    if (!whatsApp || bag.length === 0) return;

    const lines = bag.map((item, index) => {
      const details = [
        item.color?.trim() ? `Color ${item.color.trim()}` : null,
        item.size?.trim() && item.size.trim().toUpperCase() !== 'N/A'
          ? `Talla ${item.size.trim().toUpperCase()}`
          : null,
      ]
        .filter(Boolean)
        .join(' · ');

      return `${index + 1}. *${item.name}*${details ? ` (${details})` : ''} x${item.quantity} — ${formatCurrency(item.price * item.quantity)}`;
    });

    const message = encodeURIComponent(
      `Hola ${businessName}, quiero confirmar esta selección:\n\n${lines.join('\n')}\n\nTotal estimado: *${formatCurrency(subtotal)}*\n\nPor favor, confírmanos disponibilidad y precio final antes de realizar el pedido.`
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
        ref={backdropRef}
        className="absolute inset-0 bg-primary/25 backdrop-blur-sm opacity-0"
        onClick={() => setBagOpen(false)}
        aria-hidden="true"
      />

      <aside
        ref={panelRef}
        className="relative flex h-full w-full max-w-md flex-col border-l border-primary/10 bg-background shadow-[0_24px_64px_rgba(9,9,11,0.16)] sm:max-w-lg"
      >
        <header className="flex items-start justify-between gap-4 border-b border-primary/8 px-6 py-6 sm:px-7">
          <div className="space-y-1.5">
            <h2 className="text-2xl font-medium leading-[1.08] tracking-tight text-primary sm:text-3xl">
              Tu bolsa {totalCount > 0 ? `(${totalCount})` : ''}
            </h2>
            <p className="text-lg font-normal leading-relaxed text-pretty text-foreground/75 sm:text-xl">
              Guarda prendas y envía tu pedido por WhatsApp.
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={() => setBagOpen(false)}
            aria-label="Cerrar bolsa"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/6 text-primary/75 transition-colors hover:bg-primary/12 hover:text-primary cursor-pointer"
          >
            <XIcon size={20} weight="regular" aria-hidden="true" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-5 sm:px-7">
          {bag.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center py-12">
              <span className="grid size-14 place-items-center rounded-full bg-primary/6 text-primary/45">
                <ShoppingBagIcon size={26} weight="regular" />
              </span>
              <div className="space-y-2">
                <p className="text-2xl font-medium leading-[1.08] tracking-tight text-primary sm:text-3xl">
                  Tu bolsa está vacía
                </p>
                <p className="max-w-xs text-lg font-normal leading-relaxed text-pretty text-foreground/75 sm:text-xl">
                  Explora el catálogo y agrega tus prendas favoritas.
                </p>
              </div>
              <Button
                variant="outline"
                shape="pill"
                size="md"
                onClick={() => setBagOpen(false)}
              >
                Seguir explorando
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-primary/8">
              {bag.map((item) => {
                const rawSize = item.size?.trim() ?? '';
                const hasSize = Boolean(rawSize) && rawSize.toUpperCase() !== 'N/A';
                const isOutOfStock = item.stock <= 0;
                const cannotIncrease = isOutOfStock || item.quantity >= item.stock;

                return (
                  <li
                    key={item.variantId}
                    className="flex gap-4 py-5 first:pt-1 last:pb-1 sm:gap-5"
                  >
                    <Link
                      href={`/${slug}/product/${item.variantId}`}
                      onClick={() => setBagOpen(false)}
                      className="relative h-28 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#f5f5f7]"
                    >
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="96px"
                          className="object-contain object-center p-1.5"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-primary/25">
                          <PackageIcon size={24} weight="light" />
                        </div>
                      )}
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 space-y-0.5">
                          <Link
                            href={`/${slug}/product/${item.variantId}`}
                            onClick={() => setBagOpen(false)}
                            className="block truncate text-lg font-medium leading-tight tracking-tight text-primary hover:underline sm:text-xl"
                          >
                            {item.name}
                          </Link>
                          <p className="text-base font-normal leading-relaxed text-foreground/70">
                            {item.color}
                            {hasSize ? ` · Talla ${rawSize.toUpperCase()}` : ''}
                          </p>
                          {isOutOfStock && (
                            <p className="text-xs font-medium text-red-700">Prenda agotada</p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromBag(slug, item.variantId)}
                          aria-label={`Quitar ${item.name}`}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-foreground/45 transition-colors hover:bg-primary/6 hover:text-primary cursor-pointer"
                        >
                          <TrashIcon size={18} weight="regular" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="inline-flex items-center gap-1 rounded-full bg-primary/6 p-0.5">
                          <button
                            type="button"
                            onClick={() => updateBagQuantity(slug, item.variantId, item.quantity - 1)}
                            aria-label="Disminuir cantidad"
                            className="grid size-8 place-items-center rounded-full text-primary/70 transition-colors hover:bg-primary/10 hover:text-primary cursor-pointer"
                          >
                            <MinusIcon size={13} weight="regular" />
                          </button>
                          <span className="min-w-6 text-center text-sm font-medium text-primary tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateBagQuantity(slug, item.variantId, item.quantity + 1)}
                            aria-label="Aumentar cantidad"
                            disabled={cannotIncrease}
                            className="grid size-8 place-items-center rounded-full text-primary/70 transition-colors hover:bg-primary/10 hover:text-primary disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
                          >
                            <PlusIcon size={13} weight="regular" />
                          </button>
                        </div>

                        <p className="text-base font-medium leading-none tracking-tight text-primary tabular-nums sm:text-lg">
                          {formatCurrency(item.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {bag.length > 0 && (
          <footer className="border-t border-primary/8 bg-background px-6 py-6 sm:px-7 space-y-4">
            <div className="flex items-baseline justify-between">
              <span className="text-base font-normal text-foreground/75 sm:text-lg">Subtotal estimado</span>
              <span className="text-2xl font-medium leading-none tracking-tight text-primary tabular-nums sm:text-3xl">
                {formatCurrency(subtotal)}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-foreground/60">
              Máximo tres unidades por prenda en la selección. El precio y la disponibilidad se
              confirman con la tienda antes de finalizar el pedido.
            </p>

            <div className="space-y-2.5">
              {whatsApp ? (
                <Button
                  variant="dark"
                  shape="pill"
                  size="lg"
                  fullWidth
                  onClick={handleWhatsAppCheckout}
                >
                  Pedir selección por WhatsApp
                </Button>
              ) : (
                <p className="rounded-2xl bg-primary/5 p-3 text-center text-sm font-normal text-foreground/65">
                  Esta tienda aún no tiene WhatsApp configurado.
                </p>
              )}

              <button
                type="button"
                onClick={() => clearBag(slug)}
                className="w-full py-1.5 text-sm font-normal text-foreground/65 transition-colors hover:text-primary sm:text-base cursor-pointer"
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
