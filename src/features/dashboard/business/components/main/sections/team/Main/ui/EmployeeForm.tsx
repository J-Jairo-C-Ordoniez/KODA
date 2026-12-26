'use client';

import { useEffect, useState } from 'react';
import { SpinnerGapIcon } from '@phosphor-icons/react';
import Button from '@/shared/components/Button';
import {
  createEmployeeSchema,
  extractTeamFieldErrors,
  updateEmployeeSchema,
} from '@/features/dashboard/business/schemas/team.schemas';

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
    <section className="w-full space-y-5 animate-in fade-in duration-500">
      <header>
        <h2 className="text-2xl font-bold leading-tight tracking-tight text-primary">
          {isEditing ? 'Editar empleado' : 'Registrar empleado'}
        </h2>
        <p className="max-w-3xl text-base font-normal leading-relaxed text-foreground/75 sm:text-lg md:text-xl">
          {isEditing
            ? 'Actualiza los datos y credenciales del miembro del equipo.'
            : 'Agrega un nuevo miembro al equipo para que pueda registrar ventas con acceso individual.'}
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-8 border-t border-primary/10 pt-8"
        aria-label="Formulario de empleado"
      >
        {error && (
          <div className="rounded-lg border border-red-500 bg-red-500/10 p-4 text-sm font-medium text-red-500">
            {error}
          </div>
        )}

        {/* Nombre */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[0.8fr_1.2fr] lg:gap-8">
          <div>
            <label className="block text-base font-medium leading-relaxed text-foreground/75 sm:text-lg">
              Nombre completo *
            </label>
            <p className="mt-1 text-sm font-normal leading-relaxed text-foreground/75 sm:text-base">
              Nombre real del empleado tal como aparecerá en reportes y registros de ventas.
            </p>
          </div>
          <div className="space-y-1.5">
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                clearFieldError('name');
              }}
              placeholder="Ej: María González"
              className={`w-full rounded-2xl border bg-background px-4 py-3.5 text-sm font-medium leading-relaxed text-primary outline-none transition-all placeholder:text-foreground/35 focus:ring-4 sm:text-base ${
                fieldErrors.name
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10'
                  : 'border-primary/10 focus:border-primary/30 focus:ring-primary/5'
              }`}
            />
            {fieldErrors.name?.[0] && (
              <p className="text-xs font-medium text-red-500">{fieldErrors.name[0]}</p>
            )}
          </div>
        </div>

        {/* Email */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[0.8fr_1.2fr] lg:gap-8">
          <div>
            <label className="block text-base font-medium leading-relaxed text-foreground/75 sm:text-lg">
              Correo electrónico *
            </label>
            <p className="mt-1 text-sm font-normal leading-relaxed text-foreground/75 sm:text-base">
              Esta dirección se usará como credencial de inicio de sesión para el empleado.
            </p>
          </div>
          <div className="space-y-1.5">
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearFieldError('email');
              }}
              placeholder="empleado@correo.com"
              className={`w-full rounded-2xl border bg-background px-4 py-3.5 text-sm font-medium leading-relaxed text-primary outline-none transition-all placeholder:text-foreground/35 focus:ring-4 sm:text-base ${
                fieldErrors.email
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10'
                  : 'border-primary/10 focus:border-primary/30 focus:ring-primary/5'
              }`}
            />
            {fieldErrors.email?.[0] && (
              <p className="text-xs font-medium text-red-500">{fieldErrors.email[0]}</p>
            )}
          </div>
        </div>

        {/* Contraseña */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[0.8fr_1.2fr] lg:gap-8">
          <div>
            <label className="block text-base font-medium leading-relaxed text-foreground/75 sm:text-lg">
              Contraseña {isEditing ? '(opcional)' : '*'}
            </label>
            <p className="mt-1 text-sm font-normal leading-relaxed text-foreground/75 sm:text-base">
              {isEditing
                ? 'Déjala vacía si no deseas cambiar la contraseña actual del empleado.'
                : 'Mínimo 8 caracteres, incluyendo letras y números.'}
            </p>
          </div>
          <div className="space-y-1.5">
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                clearFieldError('password');
              }}
              placeholder={isEditing ? 'Nueva contraseña (opcional)' : 'Mínimo 8 caracteres'}
              className={`w-full rounded-2xl border bg-background px-4 py-3.5 text-sm font-medium leading-relaxed text-primary outline-none transition-all placeholder:text-foreground/35 focus:ring-4 sm:text-base ${
                fieldErrors.password
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10'
                  : 'border-primary/10 focus:border-primary/30 focus:ring-primary/5'
              }`}
            />
            {fieldErrors.password?.[0] && (
              <p className="text-xs font-medium text-red-500">{fieldErrors.password[0]}</p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse gap-3 border-t border-primary/10 pt-6 sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            onClick={onCancel}
            disabled={isSaving}
          >
            Cancelar
          </Button>
          <Button
            variant="primary"
            type="submit"
            disabled={isSaving}
          >
            {isSaving ? (
              <>
                <SpinnerGapIcon size={16} className="animate-spin" />
                Guardando...
              </>
            ) : (
              <>{isEditing ? 'Guardar cambios' : 'Crear empleado'}</>
            )}
          </Button>
        </div>
      </form>
    </section>
  );
}
