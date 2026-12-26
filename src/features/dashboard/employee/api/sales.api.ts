import { ensureOnline } from '@/shared/utils/network';
import type { SaleDiscountType } from '@/lib/saleDiscount';

export interface CreateSaleItemDto {
  variantId: string;
  quantity: number;
  discountType?: SaleDiscountType | null;
  discountValue?: number | null;
}

export interface CreateSaleDto {
  items: CreateSaleItemDto[];
  paymentMethod: 'cash' | 'transfer' | 'debt';
  customerId?: string | null;
  notes?: string;
}

const BASE = (tenantId: string) => `/api/${encodeURIComponent(tenantId)}`;

export async function createSaleApi(tenantId: string, saleData: CreateSaleDto): Promise<any> {
  ensureOnline();

  const response = await fetch(`${BASE(tenantId)}/sales`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(saleData),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok || !data || data.success === false) {
    throw new Error(data?.error || 'Error al registrar la venta');
  }

  return data.data;
}
