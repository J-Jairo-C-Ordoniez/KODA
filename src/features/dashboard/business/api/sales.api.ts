import { ensureOnline } from '@/shared/utils/network';
import type { SaleDiscountType } from '@/lib/saleDiscount';
import type { POSPaymentMethod } from '@/features/dashboard/business/schemas/sales.schemas';

export type ApiResponse<T> =
  | { success: true; data: T }
  | {
      success: false;
      error?: string;
      code?: string;
      details?: Record<string, string[]>;
      requestId?: string;
    };

export class SalesApiError extends Error {
  readonly code?: string;
  readonly details?: Record<string, string[]>;
  readonly status?: number;
  readonly requestId?: string;

  constructor(
    message: string,
    options?: {
      code?: string;
      details?: Record<string, string[]>;
      status?: number;
      requestId?: string;
    }
  ) {
    super(message);
    this.name = 'SalesApiError';
    this.code = options?.code;
    this.details = options?.details;
    this.status = options?.status;
    this.requestId = options?.requestId;
  }
}

export interface CreateSaleItemDto {
  variantId: string;
  quantity: number;
  discountType?: SaleDiscountType | null;
  discountValue?: number | null;
}

export interface CreateSaleDto {
  items: CreateSaleItemDto[];
  paymentMethod: POSPaymentMethod;
  customerId?: string | null;
  notes?: string;
}

const BASE = (tenantId: string) => `/api/${encodeURIComponent(tenantId)}`;

export async function createSaleApi(tenantId: string, saleData: CreateSaleDto): Promise<any> {
  ensureOnline();

  let response: Response;
  try {
    response = await fetch(`${BASE(tenantId)}/sales`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(saleData),
    });
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new SalesApiError(
      'Sin conexión. Verifica tu red e intenta registrar la venta de nuevo.'
    );
  }

  let data: ApiResponse<any>;
  try {
    data = (await response.json()) as ApiResponse<any>;
  } catch {
    throw new SalesApiError('No pudimos procesar la respuesta del servidor.', {
      status: response.status,
    });
  }

  if (!response.ok || data.success === false) {
    throw new SalesApiError(
      data.success === false && data.error
        ? data.error
        : 'Error al registrar la venta.',
      {
        code: data.success === false ? data.code : undefined,
        details: data.success === false ? data.details : undefined,
        requestId: data.success === false ? data.requestId : undefined,
        status: response.status,
      }
    );
  }

  return data.data;
}
