'use client';

import { useEffect, useState } from 'react';
import { CaretLeftIcon, SpinnerGapIcon, WarningCircleIcon } from '@phosphor-icons/react';
import { Customer, SaveCustomerDto } from '@/features/dashboard/business/api/customers.api';
import {
  createCustomerSchema,
  extractCustomersFieldErrors,
  formatColombianPhoneInput,
  normalizeCustomerPhone,
} from '@/features/dashboard/business/schemas/customers.schemas';
import { cn } from '@/shared/utils/cn';
import Button from '@/shared/components/Button';

const fieldLabelClass =
  'block text-lg font-semibold leading-snug tracking-[-0.02em] text-primary sm:text-xl';
const baseInputClass =
  'w-full rounded-2xl border bg-background px-4 py-4 text-base font-normal text-primary placeholder:text-foreground/40 outline-none transition-colors duration-200 focus:ring-2 sm:text-lg';
const validInputClass =
  'border-primary/15 focus:border-[#4c83df] focus:ring-[#4c83df]/20';
const invalidInputClass =
  'border-red-500/60 focus:border-red-500 focus:ring-red-500/20';

interface CustomerFormProps {
  editingCustomer: Customer | null;
  onCancel: () => void;
  onSave: (data: SaveCustomerDto, customerId?: string) => Promise<any>;
  isSaving: boolean;
}

export default function CustomerForm({
  editingCustomer,
  onCancel,
  onSave,
  isSaving,
}: CustomerFormProps) {
  const [formData, setFormData] = useState({ name: '', phone: '' });
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  useEffect(() => {
    const scrollContainer = document.getElementById('dashboard-scroll-container');
    if (scrollContainer) {
      scrollContainer.scrollTo({ top: 0, behavior: 'instant' });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [editingCustomer]);

  useEffect(() => {
    setFormData({
      name: editingCustomer?.name || '',
      phone: editingCustomer?.phone ? formatColombianPhoneInput(editingCustomer.phone) : '',
    });
    setError(null);
    setFieldErrors({});
  }, [editingCustomer]);

  const handleNameChange = (value: string) => {
    setFormData((prev) => ({ ...prev, name: value }));
    if (fieldErrors.name) {
      setFieldErrors((prev) => ({ ...prev, name: [] }));
    }
  };

  const handlePhoneChange = (value: string) => {
    setFormData((prev) => ({ ...prev, phone: formatColombianPhoneInput(value) }));
    if (fieldErrors.phone) {
      setFieldErrors((prev) => ({ ...prev, phone: [] }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const parsed = createCustomerSchema.safeParse(formData);
    if (!parsed.success) {
      setFieldErrors(extractCustomersFieldErrors(parsed.error));
      setError(parsed.error.issues[0]?.message || 'Revisa los datos del cliente.');
      return;
    }

    const res = await onSave(
      {
        ...parsed.data,
        phone: normalizeCustomerPhone(parsed.data.phone),
      },
      editingCustomer?.customerId
    );
    if (!res.success) {
      if (res.details) setFieldErrors(res.details);
      setError(res.error || 'Error al guardar el cliente');
    }
  };

  return (
    <article
      aria-label={editingCustomer ? 'Editar cliente' : 'Registrar cliente'}
      className="w-full pb-16 animate-in fade-in duration-500"
    >
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-primary/10 pb-5">
        <div className="flex min-w-0 items-center gap-3.5">
          <button
            type="button"
            onClick={onCancel}
            aria-label="Volver a clientes"
            title="Volver a clientes"
            className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary/7 text-primary/75 transition-colors hover:bg-primary/12 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <CaretLeftIcon size={20} weight="regular" aria-hidden="true" />
          </button>

          <h1 className="truncate text-lg font-semibold leading-tight tracking-[-0.025em] text-primary sm:text-xl md:text-2xl">
            {editingCustomer ? 'Editar cliente' : 'Nuevo cliente'}
          </h1>
        </div>
      </header>

      <p className="mb-8 w-full max-w-3xl text-lg font-normal leading-relaxed text-foreground/70 sm:text-xl md:text-2xl">
        {editingCustomer
          ? 'Actualiza los datos de contacto del cliente.'
          : 'Registra un cliente frecuente para llevar control de sus compras y fiados.'}
      </p>

      <form onSubmit={handleSubmit} noValidate className="space-y-8 border-t border-primary/10 pt-8">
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
            <label htmlFor="customer-name" className={fieldLabelClass}>
              Nombre completo
            </label>
            <p className="mt-1.5 text-sm font-normal leading-relaxed text-foreground/65 sm:text-base">
              Usa el nombre con el que lo identificas habitualmente en el negocio.
            </p>
          </div>
          <div className="space-y-1.5">
            <input
              id="customer-name"
              type="text"
              name="name"
              value={formData.name}
              onChange={(e) => handleNameChange(e.target.value)}
              aria-invalid={Boolean(fieldErrors.name?.[0])}
              placeholder="Ej: Juan Pérez"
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
            <label htmlFor="customer-phone" className={fieldLabelClass}>
              Teléfono / WhatsApp
            </label>
            <p className="mt-1.5 text-sm font-normal leading-relaxed text-foreground/65 sm:text-base">
              Se usará para enviar recordatorios de cobro y recibos de abono por WhatsApp.
            </p>
          </div>
          <div className="space-y-1.5">
            <input
              id="customer-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              name="phone"
              value={formData.phone}
              onChange={(e) => handlePhoneChange(e.target.value)}
              aria-invalid={Boolean(fieldErrors.phone?.[0])}
              placeholder="300 123 4567"
              className={cn(
                baseInputClass,
                'tabular-nums',
                fieldErrors.phone?.[0] ? invalidInputClass : validInputClass
              )}
            />
            {fieldErrors.phone?.[0] && (
              <p role="alert" className="text-sm font-medium text-red-600">
                {fieldErrors.phone[0]}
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
            ) : editingCustomer ? (
              'Guardar cambios'
            ) : (
              'Registrar cliente'
            )}
          </Button>
        </div>
      </form>
    </article>
  );
}
