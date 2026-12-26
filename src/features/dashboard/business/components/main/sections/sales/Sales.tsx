'use client';

import { useState } from 'react';
import { ShoppingBagIcon } from '@phosphor-icons/react';
import Toaster from '@/shared/components/Toaster';
import useToast from '@/shared/hooks/useToast';
import Loader from '@/shared/components/Loader';
import useSalesPOS from '@/features/dashboard/business/hooks/useSalesPOS';

import POS from '@/features/dashboard/business/components/main/sections/sales/POS/POS';
import Ticket from '@/features/dashboard/business/components/main/sections/sales/ticket/Ticket';
import CheckoutModal from '@/features/dashboard/business/components/main/sections/sales/ticket/ui/CheckoutModal';
import Button from '@/shared/components/Button';

export default function Sales() {
  const { toasts, showToast, removeToast } = useToast();
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isMobileTicketOpen, setIsMobileTicketOpen] = useState(false);
  const {
    isLoadingCatalog,
    isSearching,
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
    isProcessingSale,
    processCheckout,
  } = useSalesPOS();

  const handleAddToCart = (variantId: string) => {
    addToCart(variantId);
  };

  const handleConfirmCheckout = async (data: any) => {
    const res = await processCheckout(data);
    if (res.success) {
      showToast('success', 'Venta registrada', 'El ticket se procesó correctamente.');
      setIsCheckoutOpen(false);
      setIsMobileTicketOpen(false);
    } else {
      showToast('error', 'Error en el cobro', res.error);
    }
    return res;
  };

  if (isLoadingCatalog && displayedVariants.length === 0 && !searchQuery) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-background py-20">
        <Loader />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 px-4 sm:px-6 lg:px-8 2xl:px-[8vw] py-8 pt-20 md:pt-8">
      <Toaster toasts={toasts} removeToast={removeToast} />
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8">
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

        <div className="hidden lg:block lg:col-span-4 sticky top-6">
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
        <div className="lg:hidden fixed bottom-24 right-5 z-120">
          <Button
            variant="primary"
            onClick={() => setIsMobileTicketOpen(true)}
          >
            <div className="relative">
              <ShoppingBagIcon size={22} weight="fill" />
              <span className="absolute -top-3 -right-3 w-6 h-6 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center border-2 border-primary">
                {cartTotalItems}
              </span>
            </div>
            <span className="text-xs font-bold uppercase tracking-wider">
              Ver Ticket
            </span>
          </Button>
        </div>
      )}

      {isMobileTicketOpen && (
        <>
          <div
            onClick={() => setIsMobileTicketOpen(false)}
            className="lg:hidden fixed inset-0 z-9999 bg-black/40 backdrop-blur-[2px] transition-opacity duration-300"
          />
          <div className="lg:hidden fixed inset-x-0 bottom-0 z-10000 max-h-[85vh] overflow-y-auto rounded-t-3xl border-t border-primary/10 bg-background shadow-2xl p-4 sm:p-6 animate-in slide-in-from-bottom duration-300">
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
              onClose={() => setIsMobileTicketOpen(false)}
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
        onConfirmCheckout={handleConfirmCheckout}
      />
    </div>
  );
}
