import bcrypt from 'bcryptjs';
import { ConflictError, NotFoundError } from '@/backend/utils/appError';
import employeeRepository from '../repositories/employee.repository';
import { CreateEmployeeDTO, UpdateEmployeeDTO } from '../types';

const employeeService = {
  async getEmployees(tenantId: string) {
    return employeeRepository.getEmployeesByTenant(tenantId);
  },

  async createEmployee(tenantId: string, data: CreateEmployeeDTO) {
    if (!data.name?.trim() || !data.email?.trim() || !data.password) {
      throw new Error('Nombre, email y contraseña son requeridos.');
    }

    const normalizedEmail = data.email.trim().toLowerCase();
    const existing = await employeeRepository.findByEmail(normalizedEmail);
    if (existing) {
      throw new ConflictError('Ya existe un usuario con este correo electrónico.');
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);

    return employeeRepository.createEmployee({
      tenantId,
      name: data.name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      avatar: data.avatar,
    });
  },

  async updateEmployee(userId: string, tenantId: string, data: UpdateEmployeeDTO) {
    const employee = await employeeRepository.getEmployeeById(userId, tenantId);
    if (!employee) {
      throw new NotFoundError('Empleado no encontrado o no pertenece a este negocio.');
    }

    const updates: Partial<CreateEmployeeDTO> & { bumpTokenVersion?: boolean } = {};
    if (data.name !== undefined) updates.name = data.name.trim();
    if (data.avatar !== undefined) updates.avatar = data.avatar;

    if (data.email !== undefined) {
      const normalizedEmail = data.email.trim().toLowerCase();
      if (normalizedEmail !== employee.email) {
        const existing = await employeeRepository.findByEmail(normalizedEmail);
        if (existing) {
          throw new ConflictError('El email ya está en uso por otro usuario.');
        }
        updates.email = normalizedEmail;
      }
    }

    if (data.password) {
      updates.password = await bcrypt.hash(data.password, 12);
      updates.bumpTokenVersion = true;
    }

    return employeeRepository.updateEmployee(userId, tenantId, updates);
  },

  async deleteEmployee(userId: string, tenantId: string) {
    const employee = await employeeRepository.getEmployeeById(userId, tenantId);
    if (!employee) {
      throw new NotFoundError('Empleado no encontrado o no pertenece a este negocio.');
    }

    if (employee._count.sales > 0 || employee._count.payments > 0) {
      throw new ConflictError(
        'No puedes eliminar este empleado porque tiene ventas o abonos históricos registrados.'
      );
    }

    return employeeRepository.deleteEmployee(userId, tenantId);
  },
};

export default employeeService;
