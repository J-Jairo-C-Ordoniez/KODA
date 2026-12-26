import { DiscountType, PaymentMethod } from '@prisma/client';

export interface SaleItemInput {
  variantId: string;
  quantity: number;
  discountType?: DiscountType | null;
  discountValue?: number | null;
}

export interface CreateSaleInput {
  items: SaleItemInput[];
  customerId?: string | null;
  paymentMethod: PaymentMethod;
  notes?: string | null;
}

export interface CreateSaleDTO {
  items: SaleItemInput[];
  customerId?: string;
  paymentMethod: PaymentMethod;
  notes?: string;
}
