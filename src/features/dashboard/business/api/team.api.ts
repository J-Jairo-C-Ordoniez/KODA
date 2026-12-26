import { ensureOnline } from '@/shared/utils/network';

// ─── Error Handling ───────────────────────────────────────────────────────────

export type ApiResponse<T> =
  | { success: true; data: T }
  | {
      success: false;
      error?: string;
      message?: string;
      code?: string;
      details?: Record<string, string[]>;
      requestId?: string;
    };

export class TeamApiError extends Error {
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
    this.name = 'TeamApiError';
    this.code = options?.code;
    this.details = options?.details;
    this.status = options?.status;
    this.requestId = options?.requestId;
  }
}

// ─── Types ────────────────────────────────────────────────────────────────────

export interface EmployeeSale {
  saleId: string;
  total: number;
  paymentMethod: 'cash' | 'transfer' | 'online' | 'debt';
  createdAt: string;
}

export interface EmployeePayment {
  paymentId: string;
  amount: number;
  paymentMethod: 'cash' | 'transfer' | 'online' | 'debt';
  note: string | null;
  createdAt: string;
  customer?: {
    name: string;
  } | null;
}

export interface Employee {
  userId: string;
  name: string;
  email: string;
  avatar: string | null;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
  totalSalesAmount: number;
  totalPaymentsAmount: number;
  _count: {
    sales: number;
    payments?: number;
  };
  sales: EmployeeSale[];
  payments: EmployeePayment[];
}

export interface SaveEmployeeDto {
  name: string;
  email: string;
  password: string;
}

export interface UpdateEmployeeDto {
  name?: string;
  email?: string;
  password?: string;
}

// ─── Base URL & Helper ────────────────────────────────────────────────────────

const BASE = (tenantId: string) => `/api/${encodeURIComponent(tenantId)}/employees`;

async function requestTeamJson<T>(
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
    throw new TeamApiError(messages.network);
  }

  let payload: ApiResponse<T>;
  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new TeamApiError(messages.parse, { status: response.status });
  }

  if (!response.ok || payload.success === false) {
    throw new TeamApiError(
      payload.success === false
        ? payload.error || payload.message || messages.fallback
        : messages.fallback,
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

// ─── API Functions ────────────────────────────────────────────────────────────

export async function fetchEmployeesApi(tenantId: string): Promise<Employee[]> {
  const data = await requestTeamJson<Employee[]>(
    BASE(tenantId),
    { cache: 'no-store' },
    {
      network: 'No pudimos conectarnos para cargar tu equipo. Intenta de nuevo.',
      parse: 'No pudimos procesar la lista del equipo en este momento.',
      fallback: 'Error al obtener empleados.',
    }
  );

  return (data ?? []).map((e) => ({
    ...e,
    totalSalesAmount: Number(e.totalSalesAmount ?? 0),
    totalPaymentsAmount: Number(e.totalPaymentsAmount ?? 0),
    sales: (e.sales || []).map((s) => ({
      ...s,
      total: Number(s.total),
    })),
    payments: (e.payments || []).map((p) => ({
      ...p,
      amount: Number(p.amount),
    })),
  }));
}

export async function createEmployeeApi(
  tenantId: string,
  employeeData: SaveEmployeeDto
): Promise<Employee> {
  return requestTeamJson<Employee>(
    BASE(tenantId),
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(employeeData),
    },
    {
      network: 'No pudimos conectarnos para crear el empleado. Intenta de nuevo.',
      parse: 'No pudimos procesar la respuesta al crear el empleado.',
      fallback: 'Error al crear el empleado.',
    }
  );
}

export async function updateEmployeeApi(
  tenantId: string,
  employeeId: string,
  employeeData: UpdateEmployeeDto
): Promise<Employee> {
  return requestTeamJson<Employee>(
    `${BASE(tenantId)}/${encodeURIComponent(employeeId)}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(employeeData),
    },
    {
      network: 'No pudimos conectarnos para actualizar el empleado. Intenta de nuevo.',
      parse: 'No pudimos procesar la respuesta al actualizar el empleado.',
      fallback: 'Error al actualizar el empleado.',
    }
  );
}

export async function deleteEmployeeApi(
  tenantId: string,
  employeeId: string
): Promise<void> {
  await requestTeamJson<unknown>(
    `${BASE(tenantId)}/${encodeURIComponent(employeeId)}`,
    { method: 'DELETE' },
    {
      network: 'No pudimos conectarnos para eliminar el empleado. Intenta de nuevo.',
      parse: 'No pudimos procesar la respuesta al eliminar el empleado.',
      fallback: 'Error al eliminar el empleado.',
    }
  );
}
