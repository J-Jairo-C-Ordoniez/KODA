import { useReducer, useCallback, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import {
  Employee,
  SaveEmployeeDto,
  UpdateEmployeeDto,
  TeamApiError,
  fetchEmployeesApi,
  createEmployeeApi,
  updateEmployeeApi,
  deleteEmployeeApi,
} from '@/features/dashboard/business/api/team.api';

interface TeamState {
  employees: Employee[];
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
}

type TeamAction =
  | { type: 'LOAD_START' }
  | { type: 'LOAD_SUCCESS'; payload: Employee[] }
  | { type: 'LOAD_ERROR'; payload: string }
  | { type: 'SET_SAVING'; payload: boolean }
  | { type: 'ADD_EMPLOYEE'; payload: Employee }
  | { type: 'UPDATE_EMPLOYEE'; payload: { userId: string; data: Partial<Employee> } }
  | { type: 'REMOVE_EMPLOYEE'; payload: string };

const initialState: TeamState = {
  employees: [],
  isLoading: true,
  isSaving: false,
  error: null,
};

function teamReducer(state: TeamState, action: TeamAction): TeamState {
  switch (action.type) {
    case 'LOAD_START':
      return { ...state, isLoading: true, error: null };
    case 'LOAD_SUCCESS':
      return { ...state, employees: action.payload, isLoading: false, error: null };
    case 'LOAD_ERROR':
      return { ...state, isLoading: false, error: action.payload };
    case 'SET_SAVING':
      return { ...state, isSaving: action.payload };
    case 'ADD_EMPLOYEE':
      return { ...state, employees: [action.payload, ...state.employees] };
    case 'UPDATE_EMPLOYEE':
      return {
        ...state,
        employees: state.employees.map((emp) =>
          emp.userId === action.payload.userId
            ? { ...emp, ...action.payload.data }
            : emp
        ),
      };
    case 'REMOVE_EMPLOYEE':
      return {
        ...state,
        employees: state.employees.filter((emp) => emp.userId !== action.payload),
      };
    default:
      return state;
  }
}

export default function useTeam() {
  const { data: session } = useSession();
  const tenantId = session?.user?.tenantId;

  const [state, dispatch] = useReducer(teamReducer, initialState);

  const loadEmployees = useCallback(async () => {
    if (!tenantId) return;
    dispatch({ type: 'LOAD_START' });
    try {
      const data = await fetchEmployeesApi(tenantId);
      dispatch({ type: 'LOAD_SUCCESS', payload: data });
    } catch (err: any) {
      const message = err?.message || 'No se pudo cargar el equipo. Intenta de nuevo.';
      dispatch({ type: 'LOAD_ERROR', payload: message });
    }
  }, [tenantId]);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  const createEmployee = useCallback(
    async (data: SaveEmployeeDto) => {
      if (!tenantId) return { success: false, error: 'Tenant ID requerido' };
      dispatch({ type: 'SET_SAVING', payload: true });
      try {
        const created = await createEmployeeApi(tenantId, data);
        const normalized: Employee = {
          userId: created.userId,
          name: created.name,
          email: created.email,
          avatar: created.avatar ?? null,
          isVerified: created.isVerified ?? true,
          createdAt: created.createdAt,
          updatedAt: created.updatedAt ?? created.createdAt,
          totalSalesAmount: 0,
          totalPaymentsAmount: 0,
          _count: created._count ?? { sales: 0, payments: 0 },
          sales: [],
          payments: [],
        };
        dispatch({ type: 'ADD_EMPLOYEE', payload: normalized });
        return { success: true, data: normalized };
      } catch (err: unknown) {
        if (err instanceof TeamApiError) {
          return { success: false, error: err.message, details: err.details };
        }
        return {
          success: false,
          error: err instanceof Error ? err.message : 'Error al crear empleado',
        };
      } finally {
        dispatch({ type: 'SET_SAVING', payload: false });
      }
    },
    [tenantId],
  );

  const updateEmployee = useCallback(
    async (employeeId: string, data: UpdateEmployeeDto) => {
      if (!tenantId) return { success: false, error: 'Tenant ID requerido' };
      dispatch({ type: 'SET_SAVING', payload: true });
      try {
        const updated = await updateEmployeeApi(tenantId, employeeId, data);
        dispatch({
          type: 'UPDATE_EMPLOYEE',
          payload: {
            userId: employeeId,
            data: {
              name: updated.name,
              email: updated.email,
              avatar: updated.avatar ?? null,
              updatedAt: updated.updatedAt,
            },
          },
        });
        return { success: true, data: updated };
      } catch (err: unknown) {
        if (err instanceof TeamApiError) {
          return { success: false, error: err.message, details: err.details };
        }
        return {
          success: false,
          error: err instanceof Error ? err.message : 'Error al actualizar empleado',
        };
      } finally {
        dispatch({ type: 'SET_SAVING', payload: false });
      }
    },
    [tenantId],
  );

  const deleteEmployee = useCallback(
    async (employeeId: string) => {
      if (!tenantId) return { success: false, error: 'Tenant ID requerido' };
      dispatch({ type: 'SET_SAVING', payload: true });
      try {
        await deleteEmployeeApi(tenantId, employeeId);
        dispatch({ type: 'REMOVE_EMPLOYEE', payload: employeeId });
        return { success: true };
      } catch (err: unknown) {
        if (err instanceof TeamApiError) {
          return { success: false, error: err.message, details: err.details };
        }
        return {
          success: false,
          error: err instanceof Error ? err.message : 'Error al eliminar empleado',
        };
      } finally {
        dispatch({ type: 'SET_SAVING', payload: false });
      }
    },
    [tenantId],
  );

  return {
    employees: state.employees,
    isLoading: state.isLoading,
    isSaving: state.isSaving,
    error: state.error,
    loadEmployees,
    createEmployee,
    updateEmployee,
    deleteEmployee,
  };
}
