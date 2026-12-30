import { ensureOnline } from '@/shared/utils/network';

export type FinancePeriod = 'current_month' | 'previous_month';
export type InventoryPeriod = 'last_30_days' | 'previous_month' | 'all_time';
export type SalesHistoryPeriod = 'today' | 'last_7_days' | 'current_month';

export type ApiResponse<T> =
  | { success: true; data: T }
  | {
      success: false;
      error?: string;
      code?: string;
      details?: Record<string, string[]>;
      requestId?: string;
    };

export interface SalePeriod {
  totalRevenue: number;
  totalOrders: number;
  cashRevenue?: number;
  transferRevenue?: number;
  debtRevenue?: number;
  cashOrders?: number;
  transferOrders?: number;
  debtOrders?: number;
  totalItems?: number;
  periodLabel?: string;
}

export interface TrendPoint {
  date: string;
  revenue: number;
  orders: number;
}

export interface PaymentsSummary {
  totalRevenue: number;
  totalPayments: number;
  cashRevenue: number;
  transferRevenue: number;
}

export interface CashFlowToday {
  totalIn: number;
  cashIn: number;
  transferIn: number;
}

export interface TeamTodayMember {
  userId: string;
  name: string;
  email?: string | null;
  avatar?: string | null;
  role: string;
  ordersCount: number;
  salesTotal: number;
  cashAndTransferTotal: number;
  debtTotal: number;
  paymentsCount: number;
  paymentsTotal: number;
}

export interface UrgentAlerts {
  zeroStockCount: number;
  lowStockOnlyCount: number;
  criticalStockCount: number;
  severeDebtsCount: number;
  total: number;
}

export interface SidebarStats {
  salesToday: {
    totalRevenue: number;
    totalOrders: number;
  };
  debtCustomers: {
    totalCustomersWithDebt: number;
    totalDebt: number;
  };
  lowStockItems: {
    totalLowStockItems: number;
  };
}

export interface GeneralStats {
  salesToday: SalePeriod & {
    cashRevenue: number;
    transferRevenue: number;
    debtRevenue: number;
    debtOrders: number;
    totalItems: number;
  };
  paymentsToday: PaymentsSummary;
  cashFlowToday: CashFlowToday;
  urgentAlerts: UrgentAlerts;
  teamToday: TeamTodayMember[];
  salesTrend: TrendPoint[];
  trendDays: 7 | 30;
}

export interface ProfitPeriod {
  totalRevenue: number;
  knownRevenue: number;
  unknownRevenue: number;
  uncostedRevenuePercent: number;
  totalCost: number;
  totalDiscounts: number;
  totalProfit: number;
  margin: number;
  itemsWithoutCost: number;
  isPartial: boolean;
}

export interface Debtor {
  id: string;
  name: string;
  phone?: string;
  totalDebt: number;
  overdueAmount: number;
  daysPending: number;
  isOverdue: boolean;
}

export interface FinanceStats {
  period: FinancePeriod;
  periodLabel: string;
  salesMonth: SalePeriod & {
    cashRevenue: number;
    transferRevenue: number;
    debtRevenue: number;
    cashOrders: number;
    transferOrders: number;
    debtOrders: number;
  };
  profitMonth: ProfitPeriod;
  paymentsCollected: PaymentsSummary;
  debtCustomers: {
    totalDebt: number;
    totalCustomersWithDebt: number;
  };
  topDebtors: Debtor[];
}

export interface InventoryMetrics {
  totalPhysicalItems: number;
  totalInvestedCapital: number;
  activeVariantsCount: number;
  zeroStockCount: number;
  lowStockCount: number;
  criticalStockItems: number;
}

export interface TopCategory {
  categoryId: string;
  name: string;
  totalSold: number;
  totalRevenue: number;
}

export interface TopVariant {
  variantId: string;
  productName: string;
  size: string;
  color: string;
  stock: number;
  totalSold: number;
  totalRevenue: number;
}

export interface StagnantVariant {
  variantId: string;
  productName: string;
  size: string;
  color: string;
  stock: number;
  immobilizedCapital: number;
  daysWithoutSale: number;
  daysSinceStockUpdate?: number | null;
}

export interface OutOfStockVariant {
  variantId: string;
  productName: string;
  size: string;
  color: string;
  sku: string;
  stock: number;
}

export interface InventoryStats {
  period: InventoryPeriod;
  periodLabel: string;
  metrics: InventoryMetrics;
  topCategories: TopCategory[];
  topSales: TopVariant[];
  stagnantItems: StagnantVariant[];
  outOfStockItems: OutOfStockVariant[];
}

export interface SalesHistoryItemDetail {
  name: string;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
  finalPrice: number;
  discountAmount: number;
}

export interface SalesHistoryItem {
  saleId: string;
  subtotal: number;
  discountTotal: number;
  total: number;
  paymentMethod: 'cash' | 'transfer' | 'debt' | 'online';
  notes?: string;
  createdAt: string;
  customerName?: string;
  customerPhone?: string;
  sellerName?: string;
  items: SalesHistoryItemDetail[];
}

export interface SalesSummaryStats {
  period: SalesHistoryPeriod;
  periodLabel: string;
  summary: {
    totalRevenue: number;
    totalOrders: number;
    cashRevenue: number;
    transferRevenue: number;
    debtRevenue: number;
    cashOrders: number;
    transferOrders: number;
    debtOrders: number;
    averageTicket: number;
  };
  items: SalesHistoryItem[];
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

export interface PaymentsHistoryItem {
  paymentId: string;
  amount: number;
  paymentMethod: 'cash' | 'transfer' | 'online';
  note?: string;
  createdAt: string;
  customerName: string;
  customerPhone?: string;
  receivedBy?: string;
}

export interface PaymentsSummaryStats {
  period: SalesHistoryPeriod;
  periodLabel: string;
  summary: {
    totalRevenue: number;
    totalPayments: number;
    cashRevenue: number;
    transferRevenue: number;
    averagePayment: number;
  };
  items: PaymentsHistoryItem[];
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

async function fetchSummaryJson<T>(
  url: string,
  messages: {
    network: string;
    parse: string;
    fallback: string;
    empty?: string;
  },
  signal?: AbortSignal
): Promise<T> {
  ensureOnline();

  let response: Response;
  try {
    response = await fetch(url, { cache: 'no-store', signal });
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new Error(messages.network);
  }

  let payload: ApiResponse<T>;
  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new Error(messages.parse);
  }

  if (!response.ok || payload.success === false) {
    const message =
      payload.success === false && payload.error ? payload.error : messages.fallback;
    throw new Error(message);
  }

  if (payload.data === undefined || payload.data === null) {
    throw new Error(messages.empty ?? messages.fallback);
  }

  return payload.data;
}

export async function fetchSidebarStatsApi(
  tenantId: string,
  signal?: AbortSignal
): Promise<SidebarStats> {
  return fetchSummaryJson<SidebarStats>(
    `/api/${encodeURIComponent(tenantId)}/summary/sidebar`,
    {
      network: 'No pudimos conectarnos para cargar los indicadores del menú. Intenta de nuevo.',
      parse: 'No pudimos procesar los indicadores del menú en este momento.',
      fallback: 'No pudimos cargar los indicadores del menú.',
    },
    signal
  );
}

export async function fetchGeneralStatsApi(
  tenantId: string,
  trendDays: 7 | 30 = 30,
  signal?: AbortSignal
): Promise<GeneralStats> {
  return fetchSummaryJson<GeneralStats>(
    `/api/${encodeURIComponent(tenantId)}/summary/general?trendDays=${trendDays}`,
    {
      network: 'No pudimos conectarnos para cargar el resumen de hoy. Intenta de nuevo.',
      parse: 'No pudimos procesar la respuesta del resumen en este momento.',
      fallback: 'No pudimos cargar el resumen de hoy.',
    },
    signal
  );
}

export async function fetchFinanceStatsApi(
  tenantId: string,
  period: FinancePeriod = 'current_month',
  signal?: AbortSignal
): Promise<FinanceStats> {
  return fetchSummaryJson<FinanceStats>(
    `/api/${encodeURIComponent(tenantId)}/summary/finances?period=${encodeURIComponent(period)}`,
    {
      network: 'No pudimos conectarnos para cargar las finanzas del negocio. Intenta de nuevo.',
      parse: 'No pudimos procesar la respuesta de finanzas en este momento.',
      fallback: 'No pudimos cargar las finanzas del negocio.',
    },
    signal
  );
}

export async function fetchInventoryStatsApi(
  tenantId: string,
  period: InventoryPeriod = 'last_30_days',
  signal?: AbortSignal
): Promise<InventoryStats> {
  return fetchSummaryJson<InventoryStats>(
    `/api/${encodeURIComponent(tenantId)}/summary/inventory?period=${encodeURIComponent(period)}`,
    {
      network: 'No pudimos conectarnos para cargar el estado de tu mercancía. Intenta de nuevo.',
      parse: 'No pudimos procesar la respuesta de inventario en este momento.',
      fallback: 'No pudimos cargar el estado del inventario.',
    },
    signal
  );
}

export async function fetchSalesSummaryStatsApi(
  tenantId: string,
  period: SalesHistoryPeriod = 'today',
  page = 1,
  limit = 20,
  signal?: AbortSignal
): Promise<SalesSummaryStats> {
  const params = new URLSearchParams({
    period,
    page: String(page),
    limit: String(limit),
  });
  return fetchSummaryJson<SalesSummaryStats>(
    `/api/${encodeURIComponent(tenantId)}/summary/sales?${params.toString()}`,
    {
      network: 'No pudimos conectarnos para cargar el historial de ventas. Intenta de nuevo.',
      parse: 'No pudimos procesar la respuesta de ventas en este momento.',
      fallback: 'No pudimos cargar el historial de ventas.',
    },
    signal
  );
}

export async function fetchPaymentsSummaryStatsApi(
  tenantId: string,
  period: SalesHistoryPeriod = 'today',
  page = 1,
  limit = 20,
  signal?: AbortSignal
): Promise<PaymentsSummaryStats> {
  const params = new URLSearchParams({
    period,
    page: String(page),
    limit: String(limit),
  });
  return fetchSummaryJson<PaymentsSummaryStats>(
    `/api/${encodeURIComponent(tenantId)}/summary/payments?${params.toString()}`,
    {
      network: 'No pudimos conectarnos para cargar el historial de abonos. Intenta de nuevo.',
      parse: 'No pudimos procesar la respuesta de abonos en este momento.',
      fallback: 'No pudimos cargar el historial de abonos.',
    },
    signal
  );
}

export interface CustomerOption {
  customerId: string;
  name: string;
  phone?: string;
  totalDebt: number;
  isOverdue?: boolean;
  overdueAmount?: number;
}

export async function fetchCustomersApi(tenantId: string): Promise<CustomerOption[]> {
  try {
    const response = await fetch(`/api/${encodeURIComponent(tenantId)}/customers`, {
      cache: 'no-store',
    });
    const payload = (await response.json()) as ApiResponse<
      Array<{
        customerId: string;
        name: string;
        phone?: string;
        totalDebt?: number;
        isOverdue?: boolean;
        overdueAmount?: number;
      }>
    >;

    if (!response.ok || payload.success === false || !payload.data) {
      return [];
    }

    return payload.data.map((c) => ({
      customerId: c.customerId,
      name: c.name,
      phone: c.phone,
      totalDebt: Number(c.totalDebt ?? 0),
      isOverdue: Boolean(c.isOverdue),
      overdueAmount: Number(c.overdueAmount ?? 0),
    }));
  } catch {
    return [];
  }
}
