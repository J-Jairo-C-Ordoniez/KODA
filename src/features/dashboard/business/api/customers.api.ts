import { ensureOnline } from '@/shared/utils/network';

export type CustomerFilterType = 'with-debt' | 'paid' | 'all';

export type ApiResponse<T> =
  | { success: true; data: T }
  | {
      success: false;
      error?: string;
      code?: string;
      details?: Record<string, string[]>;
      requestId?: string;
    };

export class CustomersApiError extends Error {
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
    this.name = 'CustomersApiError';
    this.code = options?.code;
    this.details = options?.details;
    this.status = options?.status;
    this.requestId = options?.requestId;
  }
}

export interface Customer {
  customerId: string;
  tenantId?: string;
  name: string;
  phone: string;
  totalDebt: number;
  isOverdue?: boolean;
  overdueAmount?: number;
  createdAt: string;
  updatedAt?: string;
  _count?: {
    sales: number;
    payments: number;
  };
}

export interface PaginatedCustomersResponse {
  items: Customer[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
  summary: {
    totalWithDebt: number;
    totalPaid: number;
    totalDebtSum: number;
  };
}

export interface TimelineEvent {
  id: string;
  type: 'charge' | 'abono';
  amount: number;
  paymentMethod: string;
  createdAt: string;
  note?: string;
  receivedBy?: string | null;
  balanceAfter: number;
  items?: Array<{
    name: string;
    quantity: number;
    price: number;
    originalPrice?: number;
    discountAmount?: number;
    discountType?: string | null;
  }>;
}

export interface CustomerHistoryData {
  customer: Customer;
  timeline: TimelineEvent[];
}

export interface SaveCustomerDto {
  name: string;
  phone: string;
}

export interface RegisterPaymentDto {
  amount: number;
  paymentMethod: 'cash' | 'transfer';
  note?: string;
}

const BASE = (tenantId: string) => `/api/${encodeURIComponent(tenantId)}/customers`;

async function requestCustomersJson<T>(
  url: string,
  init: RequestInit | undefined,
  messages: {
    network: string;
    parse: string;
    fallback: string;
  }
): Promise<T> {
  ensureOnline();

  let response: Response;
  try {
    response = await fetch(url, init);
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new CustomersApiError(messages.network);
  }

  let payload: ApiResponse<T>;
  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new CustomersApiError(messages.parse, { status: response.status });
  }

  if (!response.ok || payload.success === false) {
    throw new CustomersApiError(
      payload.success === false && payload.error ? payload.error : messages.fallback,
      {
        code: payload.success === false ? payload.code : undefined,
        details: payload.success === false ? payload.details : undefined,
        requestId: payload.success === false ? payload.requestId : undefined,
        status: response.status,
      }
    );
  }

  return payload.data;
}

export async function fetchCustomersApi(tenantId: string): Promise<Customer[]> {
  const data = await requestCustomersJson<Customer[]>(
    `${BASE(tenantId)}?limit=100`,
    { cache: 'no-store' },
    {
      network: 'No pudimos conectarnos para cargar tus clientes. Intenta de nuevo.',
      parse: 'No pudimos procesar la lista de clientes en este momento.',
      fallback: 'Error al obtener clientes.',
    }
  );

  return (data ?? []).map((c) => ({
    ...c,
    totalDebt: Number(c.totalDebt),
    overdueAmount: Number(c.overdueAmount ?? 0),
  }));
}

export async function fetchCustomersPageApi(
  tenantId: string,
  options: {
    page?: number;
    limit?: number;
    filter?: CustomerFilterType;
    search?: string;
  } = {},
  signal?: AbortSignal
): Promise<PaginatedCustomersResponse> {
  const params = new URLSearchParams();
  params.set('paginated', 'true');
  params.set('page', String(options.page ?? 1));
  params.set('limit', String(options.limit ?? 12));
  if (options.filter) params.set('filter', options.filter);
  if (options.search?.trim()) params.set('search', options.search.trim());

  const data = await requestCustomersJson<PaginatedCustomersResponse>(
    `${BASE(tenantId)}?${params.toString()}`,
    { cache: 'no-store', signal },
    {
      network: 'No pudimos conectarnos para cargar tus clientes. Intenta de nuevo.',
      parse: 'No pudimos procesar la lista de clientes en este momento.',
      fallback: 'Error al obtener clientes.',
    }
  );

  return {
    ...data,
    items: (data.items ?? []).map((c) => ({
      ...c,
      totalDebt: Number(c.totalDebt),
      overdueAmount: Number(c.overdueAmount ?? 0),
    })),
  };
}

export async function fetchCustomerHistoryApi(
  tenantId: string,
  customerId: string
): Promise<CustomerHistoryData> {
  return requestCustomersJson<CustomerHistoryData>(
    `${BASE(tenantId)}/${encodeURIComponent(customerId)}/history`,
    { cache: 'no-store' },
    {
      network: 'No pudimos conectarnos para cargar el historial del cliente.',
      parse: 'No pudimos procesar el historial del cliente en este momento.',
      fallback: 'Error al obtener el historial del cliente.',
    }
  );
}

export async function saveCustomerApi(
  tenantId: string,
  customerData: SaveCustomerDto,
  customerId?: string
): Promise<Customer> {
  const url = customerId
    ? `${BASE(tenantId)}/${encodeURIComponent(customerId)}`
    : BASE(tenantId);
  const method = customerId ? 'PATCH' : 'POST';

  const saved = await requestCustomersJson<Customer>(
    url,
    {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(customerData),
    },
    {
      network: 'No pudimos conectarnos para guardar el cliente. Intenta de nuevo.',
      parse: 'No pudimos procesar la respuesta al guardar el cliente.',
      fallback: 'Error al guardar cliente.',
    }
  );

  return {
    ...saved,
    totalDebt: Number(saved.totalDebt ?? 0),
  };
}

export async function registerPaymentApi(
  tenantId: string,
  customerId: string,
  paymentData: RegisterPaymentDto
): Promise<any> {
  return requestCustomersJson<any>(
    `${BASE(tenantId)}/${encodeURIComponent(customerId)}/payments`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(paymentData),
    },
    {
      network: 'No pudimos conectarnos para registrar el abono. Intenta de nuevo.',
      parse: 'No pudimos procesar la respuesta al registrar el abono.',
      fallback: 'Error al registrar abono.',
    }
  );
}

export async function deleteCustomerApi(tenantId: string, customerId: string): Promise<void> {
  await requestCustomersJson<unknown>(
    `${BASE(tenantId)}/${encodeURIComponent(customerId)}`,
    { method: 'DELETE' },
    {
      network: 'No pudimos conectarnos para eliminar el cliente. Intenta de nuevo.',
      parse: 'No pudimos procesar la respuesta al eliminar el cliente.',
      fallback: 'Error al eliminar cliente.',
    }
  );
}
