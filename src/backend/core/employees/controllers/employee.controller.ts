import { apiResponse } from '@/backend/utils/apiResponse';
import { handleApiError } from '@/backend/utils/handleApiError';
import {
  createEmployeeSchema,
  extractTeamFieldErrors,
  updateEmployeeSchema,
} from '@/features/dashboard/business/schemas/team.schemas';
import employeeService from '../services/employee.service';

const employeeController = {
  async getEmployees(tenantId: string) {
    try {
      const employees = await employeeService.getEmployees(tenantId);
      return apiResponse.success(employees);
    } catch (error: unknown) {
      return handleApiError(error);
    }
  },

  async createEmployee(tenantId: string, data: unknown) {
    const parsed = createEmployeeSchema.safeParse(data);
    if (!parsed.success) {
      const details = extractTeamFieldErrors(parsed.error);
      const firstMessage =
        parsed.error.issues[0]?.message || 'Datos del empleado inválidos.';
      return apiResponse.error(firstMessage, 400, {
        code: 'VALIDATION_ERROR',
        details,
      });
    }

    try {
      const employee = await employeeService.createEmployee(tenantId, parsed.data);
      return apiResponse.success(employee, 201);
    } catch (error: unknown) {
      return handleApiError(error);
    }
  },

  async updateEmployee(userId: string, tenantId: string, data: unknown) {
    const parsed = updateEmployeeSchema.safeParse(data);
    if (!parsed.success) {
      const details = extractTeamFieldErrors(parsed.error);
      const firstMessage =
        parsed.error.issues[0]?.message || 'Datos del empleado inválidos.';
      return apiResponse.error(firstMessage, 400, {
        code: 'VALIDATION_ERROR',
        details,
      });
    }

    try {
      const employee = await employeeService.updateEmployee(
        userId,
        tenantId,
        parsed.data
      );
      return apiResponse.success(employee);
    } catch (error: unknown) {
      return handleApiError(error);
    }
  },

  async deleteEmployee(userId: string, tenantId: string) {
    try {
      await employeeService.deleteEmployee(userId, tenantId);
      return apiResponse.success({ deleted: true });
    } catch (error: unknown) {
      return handleApiError(error);
    }
  },
};

export default employeeController;
