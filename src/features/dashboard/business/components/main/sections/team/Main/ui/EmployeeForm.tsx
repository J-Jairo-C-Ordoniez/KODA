'use client';

import { useEffect, useState } from 'react';
import { CaretLeftIcon, SpinnerGapIcon, WarningCircleIcon } from '@phosphor-icons/react';
import Button from '@/shared/components/Button';
import {
  createEmployeeSchema,
  extractTeamFieldErrors,
  updateEmployeeSchema,
} from '@/features/dashboard/business/schemas/team.schemas';
import { cn } from '@/shared/utils/cn';

const fieldLabelClass =
  'block text-lg font-semibold leading-snug tracking-[-0.02em] text-primary sm:text-xl';
const baseInputClass =
  'w-full rounded-2xl border bg-background px-4 py-4 text-base font-normal text-primary placeholder:text-foreground/40 outline-none transition-colors duration-200 focus:ring-2 sm:text-lg';
const validInputClass =
  'border-primary/15 focus:border-[#4c83df] focus:ring-[#4c83df]/20';
const invalidInputClass =
  'border-red-500/60 focus:border-red-500 focus:ring-red-500/20';

interface EmployeeFormProps {
  editingEmployee?: {
    userId: string;
    name: string;
    email: string;
  } | null;
  onCancel: () => void;
  onSave: (data: {
    name: string;
    email: string;
    password?: string;
  }) => Promise<{
    success: boolean;
    error?: string;
    details?: Record<string, string[]>;
  }>;
  isSaving: boolean;
}

export default function EmployeeForm({
  editingEmployee,
  onCancel,
  onSave,
  isSaving,
}: EmployeeFormProps) {
  const isEditing = Boolean(editingEmployee);

  const [name, setName] = useState(editingEmployee?.name ?? '');
  const [email, setEmail] = useState(editingEmployee?.email ?? '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  useEffect(() => {
    const scrollContainer = document.getElementById('dashboard-scroll-container');
    if (scrollContainer) {
      scrollContainer.scrollTo({ top: 0, behavior: 'instant' });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [editingEmployee]);

  useEffect(() => {
    setName(editingEmployee?.name ?? '');
    setEmail(editingEmployee?.email ?? '');
    setPassword('');
    setError(null);
    setFieldErrors({});
  }, [editingEmployee]);

  const clearFieldError = (field: string) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const rawPayload: { name: string; email: string; password?: string } = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
    };
    if (password.trim()) {
      rawPayload.password = password.trim();
    }

    const schema = isEditing ? updateEmployeeSchema : createEmployeeSchema;
    const parsed = schema.safeParse(rawPayload);
    if (!parsed.success) {
      const details = extractTeamFieldErrors(parsed.error);
      setFieldErrors(details);
      setError(parsed.error.issues[0]?.message ?? 'Revisa los datos ingresados.');
      return;
    }

    const res = await onSave(rawPayload);
    if (!res.success) {
      if (res.details) {
        setFieldErrors(res.details);
      }
      setError(res.error ?? 'Error al guardar el empleado');
    }
  };

  return (
    <article
      aria-label={isEditing ? 'Editar empleado' : 'Nuevo empleado'}
      className="w-full pb-16 animate-in fade-in duration-500"
    >
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-primary/10 pb-5">
        <div className="flex min-w-0 items-center gap-3.5">
          <button
            type="button"
            onClick={onCancel}
            aria-label="Volver a equipo"
            title="Volver a equipo"
            className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary/7 text-primary/75 transition-colors hover:bg-primary/12 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <CaretLeftIcon size={20} weight="regular" aria-hidden="true" />
          </button>

          <h1 className="truncate text-lg font-semibold leading-tight tracking-[-0.025em] text-primary sm:text-xl md:text-2xl">
            {isEditing ? 'Editar empleado' : 'Nuevo empleado'}
          </h1>
        </div>
      </header>

      <p className="mb-8 w-full max-w-3xl text-lg font-normal leading-relaxed text-foreground/70 sm:text-xl md:text-2xl">
        {isEditing
          ? 'Actualiza los datos y credenciales del miembro del equipo.'
          : 'Agrega un nuevo miembro al equipo para que registre ventas con acceso individual.'}
      </p>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-8 border-t border-primary/10 pt-8"
        aria-label="Formulario de empleado"
      >
        {error && (
          <div
            role="alert"
            className="flex items-center gap-2.5 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm font-medium text-red-600"
          >
            <WarningCircleIcon size={18} weight="fill" className="shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:items-start lg:gap-14">
          <div>
            <label htmlFor="employee-name" className={fieldLabelClass}>
              Nombre completo
            </label>
            <p className="mt-1.5 text-sm font-normal leading-relaxed text-foreground/65 sm:text-base">
              Nombre real tal como aparecerá en reportes y registros de ventas.
            </p>
          </div>
          <div className="space-y-1.5">
            <input
              id="employee-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                clearFieldError('name');
              }}
              aria-invalid={Boolean(fieldErrors.name?.[0])}
              placeholder="Ej: María González"
              className={cn(
                baseInputClass,
                fieldErrors.name?.[0] ? invalidInputClass : validInputClass
              )}
            />
            {fieldErrors.name?.[0] && (
              <p role="alert" className="text-sm font-medium text-red-600">
                {fieldErrors.name[0]}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 border-t border-primary/10 pt-8 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:items-start lg:gap-14">
          <div>
            <label htmlFor="employee-email" className={fieldLabelClass}>
              Correo electrónico
            </label>
            <p className="mt-1.5 text-sm font-normal leading-relaxed text-foreground/65 sm:text-base">
              Esta dirección se usará como credencial de inicio de sesión.
            </p>
          </div>
          <div className="space-y-1.5">
            <input
              id="employee-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearFieldError('email');
              }}
              aria-invalid={Boolean(fieldErrors.email?.[0])}
              placeholder="empleado@correo.com"
              className={cn(
                baseInputClass,
                fieldErrors.email?.[0] ? invalidInputClass : validInputClass
              )}
            />
            {fieldErrors.email?.[0] && (
              <p role="alert" className="text-sm font-medium text-red-600">
                {fieldErrors.email[0]}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 border-t border-primary/10 pt-8 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:items-start lg:gap-14">
          <div>
            <label htmlFor="employee-password" className={fieldLabelClass}>
              Contraseña{' '}
              {isEditing && <span className="font-normal text-foreground/50">(opcional)</span>}
            </label>
            <p className="mt-1.5 text-sm font-normal leading-relaxed text-foreground/65 sm:text-base">
              {isEditing
                ? 'Déjala vacía si no deseas cambiar la contraseña actual.'
                : 'Mínimo 8 caracteres, incluyendo letras y números.'}
            </p>
          </div>
          <div className="space-y-1.5">
            <input
              id="employee-password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                clearFieldError('password');
              }}
              aria-invalid={Boolean(fieldErrors.password?.[0])}
              placeholder={isEditing ? 'Nueva contraseña (opcional)' : 'Mínimo 8 caracteres'}
              className={cn(
                baseInputClass,
                fieldErrors.password?.[0] ? invalidInputClass : validInputClass
              )}
            />
            {fieldErrors.password?.[0] && (
              <p role="alert" className="text-sm font-medium text-red-600">
                {fieldErrors.password[0]}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-primary/10 pt-6 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            shape="pill"
            size="lg"
            onClick={onCancel}
            disabled={isSaving}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="dark"
            shape="pill"
            size="lg"
            disabled={isSaving}
          >
            {isSaving ? (
              <>
                <SpinnerGapIcon size={16} className="animate-spin" aria-hidden="true" />
                Guardando...
              </>
            ) : isEditing ? (
              'Guardar cambios'
            ) : (
              'Crear empleado'
            )}
          </Button>
        </div>
      </form>
    </article>
  );
}
