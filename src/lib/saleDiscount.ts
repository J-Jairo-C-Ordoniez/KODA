export type SaleDiscountType = 'percentage' | 'fixed' | 'negotiated';

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateItemDiscount(
  price: number,
  discountType?: SaleDiscountType | null,
  discountValue?: number | null,
): { finalPrice: number; discountAmount: number; isValid: boolean } {
  const basePrice = roundMoney(Math.max(0, price));
  if (!discountType || discountValue === null || discountValue === undefined) {
    return { finalPrice: basePrice, discountAmount: 0, isValid: true };
  }

  if (!Number.isFinite(discountValue) || discountValue < 0) {
    return { finalPrice: basePrice, discountAmount: 0, isValid: false };
  }

  if (discountType === 'percentage') {
    if (discountValue > 100) {
      return { finalPrice: basePrice, discountAmount: 0, isValid: false };
    }
    const discountAmount = roundMoney(basePrice * (discountValue / 100));
    return {
      finalPrice: roundMoney(Math.max(0, basePrice - discountAmount)),
      discountAmount,
      isValid: true,
    };
  }

  if (discountType === 'fixed') {
    if (discountValue > basePrice) {
      return { finalPrice: basePrice, discountAmount: 0, isValid: false };
    }
    const discountAmount = roundMoney(discountValue);
    return {
      finalPrice: roundMoney(Math.max(0, basePrice - discountAmount)),
      discountAmount,
      isValid: true,
    };
  }

  if (discountType === 'negotiated') {
    if (discountValue > basePrice) {
      return { finalPrice: basePrice, discountAmount: 0, isValid: false };
    }
    const finalPrice = roundMoney(discountValue);
    return {
      finalPrice,
      discountAmount: roundMoney(basePrice - finalPrice),
      isValid: true,
    };
  }

  return { finalPrice: basePrice, discountAmount: 0, isValid: true };
}
