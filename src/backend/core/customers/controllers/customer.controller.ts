import customerService from '../services/customer.service';
import { apiResponse } from '@/backend/utils/apiResponse';
import { handleApiError } from '@/backend/utils/handleApiError';
import { PaginationOptions } from '@/backend/core/sales/repositories/sales.repository';
import {
  createCustomerSchema,
  extractCustomersFieldErrors,
  normalizeCustomerPhone,
  registerPaymentSchema,
  updateCustomerSchema,
} from '@/features/dashboard/business/schemas/customers.schemas';

const customerController = {
  async getCustomers(tenantId: string, pagination?: PaginationOptions) {
    try {
      const customers = await customerService.getCustomers(tenantId, pagination);
      return apiResponse.success(customers);
    } catch (error: unknown) {
      return handleApiError(error);
    }
  },

  async getCustomersPaginated(
    tenantId: string,
    options: {
      page: number;
      limit: number;
      filter?: 'with-debt' | 'paid' | 'all';
      search?: string;
    }
  ) {
    try {
      const result = await customerService.getCustomersPaginated(tenantId, options);
      return apiResponse.success(result);
    } catch (error: unknown) {
      return handleApiError(error);
    }
  },

  async createCustomer(tenantId: string, data: unknown) {
    const parsed = createCustomerSchema.safeParse(data);
    if (!parsed.success) {
      const details = extractCustomersFieldErrors(parsed.error);
      const firstMessage =
        parsed.error.issues[0]?.message || 'Datos de cliente inválidos.';
      return apiResponse.error(firstMessage, 400, {
        code: 'VALIDATION_ERROR',
        details,
      });
    }

    try {
      const customer = await customerService.createCustomer(tenantId, {
        ...parsed.data,
        phone: normalizeCustomerPhone(parsed.data.phone),
      });
      return apiResponse.success(customer, 201);
    } catch (error: unknown) {
      return handleApiError(error);
    }
  },

  async registerPayment(
    tenantId: string,
    customerId: string,
    data: { userId?: string; [key: string]: unknown }
  ) {
    const parsed = registerPaymentSchema.safeParse(data);
    if (!parsed.success) {
      const details = extractCustomersFieldErrors(parsed.error);
      const firstMessage =
        parsed.error.issues[0]?.message || 'Datos del abono inválidos.';
      return apiResponse.error(firstMessage, 400, {
        code: 'VALIDATION_ERROR',
        details,
      });
    }

    try {
      const payment = await customerService.registerPayment(tenantId, customerId, {
        amount: parsed.data.amount,
        paymentMethod: parsed.data.paymentMethod,
        note: parsed.data.note?.trim() || undefined,
        userId: data.userId,
      });
      return apiResponse.success(payment, 201);
    } catch (error: unknown) {
      return handleApiError(error);
    }
  },

  async updateCustomer(tenantId: string, customerId: string, data: unknown) {
    const parsed = updateCustomerSchema.safeParse(data);
    if (!parsed.success) {
      const details = extractCustomersFieldErrors(parsed.error);
      const firstMessage =
        parsed.error.issues[0]?.message || 'Datos de cliente inválidos.';
      return apiResponse.error(firstMessage, 400, {
        code: 'VALIDATION_ERROR',
        details,
      });
    }

    try {
      const customer = await customerService.updateCustomer(tenantId, customerId, {
        ...parsed.data,
        ...(parsed.data.phone !== undefined
          ? { phone: normalizeCustomerPhone(parsed.data.phone) }
          : {}),
      });
      return apiResponse.success(customer);
    } catch (error: unknown) {
      return handleApiError(error);
    }
  },

  async deleteCustomer(tenantId: string, customerId: string) {
    try {
      await customerService.deleteCustomer(tenantId, customerId);
      return apiResponse.success({ message: 'Cliente eliminado correctamente' });
    } catch (error: unknown) {
      return handleApiError(error);
    }
  },

  async getCustomerHistory(tenantId: string, customerId: string) {
    try {
      const history = await customerService.getCustomerHistory(tenantId, customerId);
      return apiResponse.success(history);
    } catch (error: unknown) {
      return handleApiError(error);
    }
  },
};

export default customerController;
