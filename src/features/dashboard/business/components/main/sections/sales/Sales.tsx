'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ShoppingBagIcon } from '@phosphor-icons/react';
import { gsap } from 'gsap';
import Toaster from '@/shared/components/Toaster';
import useToast from '@/shared/hooks/useToast';
import Loader from '@/shared/components/Loader';
import ErrorBanner from '@/shared/components/Error';
import useSalesPOS from '@/features/dashboard/business/hooks/useSalesPOS';

import POS from '@/features/dashboard/business/components/main/sections/sales/POS/POS';
import Ticket from '@/features/dashboard/business/components/main/sections/sales/ticket/Ticket';
import CheckoutModal from '@/features/dashboard/business/components/main/sections/sales/ticket/ui/CheckoutModal';
import SaleReceiptModal, {
  type SaleReceiptData,
} from '@/features/dashboard/business/components/main/sections/sales/ticket/ui/SaleReceiptModal';
import Button from '@/shared/components/Button';

export default function Sales() {
  const { toasts, showToast, removeToast } = useToast();
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isMobileTicketOpen, setIsMobileTicketOpen] = useState(false);
  const [isMobileTicketPresent, setIsMobileTicketPresent] = useState(false);
  const mobileBackdropRef = useRef<HTMLDivElement>(null);
  const mobileDrawerRef = useRef<HTMLDivElement>(null);
  const [receipt, setReceipt] = useState<SaleReceiptData | null>(null);

  useEffect(() => {
    if (isMobileTicketOpen) setIsMobileTicketPresent(true);
  }, [isMobileTicketOpen]);

  useLayoutEffect(() => {
    if (!isMobileTicketPresent) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = prefersReducedMotion ? 0 : 0.32;
    const ctx = gsap.context(() => {
      if (isMobileTicketOpen) {
        gsap.set(mobileBackdropRef.current, { autoAlpha: 0 });
        gsap.set(mobileDrawerRef.current, { yPercent: 100 });
        gsap
          .timeline()
          .to(mobileBackdropRef.current, {
            autoAlpha: 1,
            duration: duration * 0.8,
            ease: 'power1.out',
          })
          .to(
            mobileDrawerRef.current,
            {
              yPercent: 0,
              duration,
              ease: 'power3.out',
            },
            prefersReducedMotion ? 0 : '<0.04'
          );
      } else {
        gsap
          .timeline({
            onComplete: () => setIsMobileTicketPresent(false),
          })
          .to(mobileDrawerRef.current, {
            yPercent: 100,
            duration: duration * 0.85,
            ease: 'power2.in',
          })
          .to(
            mobileBackdropRef.current,
            {
              autoAlpha: 0,
              duration: duration * 0.75,
              ease: 'power1.in',
            },
            '<'
          );
      }
    });

    return () => ctx.revert();
  }, [isMobileTicketOpen, isMobileTicketPresent]);
  const {
    isLoadingCatalog,
    isSearching,
    catalogError,
    categories,
    displayedVariants,
    searchQuery,
    setSearchQuery,
    selectedCategoryFilter,
    setSelectedCategoryFilter,

    cartItems,
    cartTotalItems,
    cartSubtotal,
    cartDiscountTotal,
    cartTotal,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    updateCartDiscount,
    clearCart,

    customers,
    isLoadingCustomers,
    loadCustomers,
    createCustomerQuick,
    isProcessingSale,
    processCheckout,
  } = useSalesPOS();

  const handleAddToCart = (variantId: string) => {
    addToCart(variantId);
  };

  const handleConfirmCheckout = async (data: {
    paymentMethod: 'cash' | 'transfer' | 'debt';
    customerId?: string | null;
    notes?: string;
  }) => {
    const snapshotItems = cartItems.map((i) => ({
      name: `${i.productName} · ${i.variantName}`,
      quantity: i.quantity,
      unitPrice: i.price,
      finalPrice: i.finalPrice,
    }));
    const snapshotSubtotal = cartSubtotal;
    const snapshotDiscount = cartDiscountTotal;
    const snapshotTotal = cartTotal;
    const customer = data.customerId
      ? customers.find((c) => c.customerId === data.customerId)
      : undefined;

    const res = await processCheckout(data);
    if (res.success) {
      setIsCheckoutOpen(false);
      setIsMobileTicketOpen(false);
      setReceipt({
        saleId: res.data?.saleId || String(Date.now()),
        paymentMethod: data.paymentMethod,
        customerName: customer?.name,
        customerPhone: customer?.phone,
        subtotal: snapshotSubtotal,
        discountTotal: snapshotDiscount,
        total: snapshotTotal,
        notes: data.notes,
        items: snapshotItems,
        createdAt: new Date().toISOString(),
      });
    } else {
      showToast('error', 'Error en el cobro', res.error);
    }
    return res;
  };

  if (isLoadingCatalog && displayedVariants.length === 0 && !searchQuery) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-background py-20">
        <Loader />
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-background px-4 sm:px-6 lg:px-8 2xl:px-[8vw] py-8 pt-20 md:pt-8 space-y-6">
      <Toaster toasts={toasts} removeToast={removeToast} />
      {catalogError && (
        <ErrorBanner message={catalogError} />
      )}
      <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 xl:gap-8">
        <div className="@container min-w-0 lg:col-span-8">
          <POS
            categories={categories}
            variants={displayedVariants}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCategory={selectedCategoryFilter}
            onCategorySelect={setSelectedCategoryFilter}
            onAddToCart={handleAddToCart}
            isSearching={isSearching}
          />
        </div>

        <div className="hidden lg:block lg:col-span-4 sticky top-8">
          <Ticket
            items={cartItems}
            totalItems={cartTotalItems}
            subtotal={cartSubtotal}
            discountTotal={cartDiscountTotal}
            total={cartTotal}
            onUpdateQuantity={updateCartQuantity}
            onUpdateDiscount={updateCartDiscount}
            onRemoveItem={removeFromCart}
            onClearCart={clearCart}
            onOpenCheckout={() => setIsCheckoutOpen(true)}
          />
        </div>
      </section>

      {cartTotalItems > 0 && (
        <div className="lg:hidden fixed bottom-20 right-5 z-120">
          <Button
            variant="dark"
            shape="pill"
            size="lg"
            onClick={() => setIsMobileTicketOpen(true)}
            className="shadow-[0_14px_38px_rgba(9,9,11,0.18)]"
          >
            <div className="relative flex items-center">
              <ShoppingBagIcon size={20} weight="regular" aria-hidden="true" />
              <span className="absolute -top-2.5 -right-2.5 flex size-5 items-center justify-center rounded-full bg-red-500 text-[11px] font-semibold text-white">
                {cartTotalItems}
              </span>
            </div>
            <span>Ver ticket</span>
          </Button>
        </div>
      )}

      {isMobileTicketPresent && (
        <>
          <div
            ref={mobileBackdropRef}
            onClick={() => setIsMobileTicketOpen(false)}
            className="lg:hidden fixed inset-0 z-130 bg-black/40 backdrop-blur-[2px]"
          />
          <div
            ref={mobileDrawerRef}
            className="lg:hidden fixed inset-x-0 bottom-0 z-140 max-h-[85dvh] overflow-y-auto rounded-t-3xl border-t border-primary/10 bg-background shadow-2xl"
          >
            <Ticket
              items={cartItems}
              totalItems={cartTotalItems}
              subtotal={cartSubtotal}
              discountTotal={cartDiscountTotal}
              total={cartTotal}
              onUpdateQuantity={updateCartQuantity}
              onUpdateDiscount={updateCartDiscount}
              onRemoveItem={removeFromCart}
              onClearCart={clearCart}
              onOpenCheckout={() => {
                setIsMobileTicketOpen(false);
                setIsCheckoutOpen(true);
              }}
              onClose={() => setIsMobileTicketOpen(false)}
              embedded
            />
          </div>
        </>
      )}

      <CheckoutModal
        isOpen={isCheckoutOpen}
        total={cartTotal}
        customers={customers}
        isLoadingCustomers={isLoadingCustomers}
        isProcessing={isProcessingSale}
        onClose={() => setIsCheckoutOpen(false)}
        onLoadCustomers={loadCustomers}
        onCreateCustomer={createCustomerQuick}
        onConfirmCheckout={handleConfirmCheckout}
      />

      <SaleReceiptModal
        receipt={receipt}
        onClose={() => setReceipt(null)}
      />
    </div>
  );
}
