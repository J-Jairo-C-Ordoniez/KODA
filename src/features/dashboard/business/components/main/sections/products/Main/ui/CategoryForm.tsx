'use client';

import { useEffect, useState } from 'react';
import { CaretLeftIcon, TrashIcon, WarningCircleIcon } from '@phosphor-icons/react';
import Button from '@/shared/components/Button';
import {
  createCategorySchema,
  extractZodFieldErrors,
} from '@/features/dashboard/business/schemas/catalog.schemas';
import { cn } from '@/shared/utils/cn';

const fieldLabelClass =
  'block text-xl font-semibold leading-snug tracking-[-0.025em] text-primary sm:text-2xl';
const fieldHintClass =
  'max-w-sm text-base font-normal leading-relaxed text-foreground/65 sm:text-[17px]';
const baseInputClass =
  'w-full rounded-2xl border bg-background px-5 py-4 text-base font-normal text-primary placeholder:text-foreground/40 outline-none transition-colors duration-200 focus:ring-2 sm:text-lg';
const validInputClass =
  'border-primary/15 focus:border-[#4c83df] focus:ring-[#4c83df]/20';
const invalidInputClass =
  'border-red-500/60 focus:border-red-500 focus:ring-red-500/20';

interface CategoryFormProps {
  editingCategory: any | null;
  onCancel: () => void;
  onSave: (data: any) => Promise<any>;
  onDelete?: (categoryId: string) => Promise<any>;
  isSaving: boolean;
}

export default function CategoryForm({
  editingCategory,
  onCancel,
  onSave,
  onDelete,
  isSaving,
}: CategoryFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    icon: 'Tag',
  });

  useEffect(() => {
    setFormData({
      name: editingCategory?.name || '',
      description: editingCategory?.description || '',
      icon: editingCategory?.icon || 'Tag',
    });
    setError(null);
    setFieldErrors({});
  }, [editingCategory]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: [] }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const parsed = createCategorySchema.safeParse(formData);
    if (!parsed.success) {
      setFieldErrors(extractZodFieldErrors(parsed.error));
      setError(parsed.error.issues[0]?.message || 'Revisa los datos de la categoría.');
      return;
    }

    const res = await onSave(parsed.data);
    if (!res.success) {
      if (res.details) setFieldErrors(res.details);
      setError(res.error || 'Error al guardar la categoría');
    }
  };

  const handleDeleteClick = async () => {
    if (!editingCategory || !onDelete) return;
    if (
      window.confirm(
        `¿Estás seguro de que deseas eliminar la categoría "${editingCategory.name}"?`
      )
    ) {
      const res = await onDelete(editingCategory.categoryId);
      if (!res.success) {
        setError(res.error || 'No se pudo eliminar la categoría.');
      }
    }
  };

  return (
    <article
      aria-label={editingCategory ? 'Editar categoría' : 'Nueva categoría'}
      className="w-full pb-16 animate-in fade-in duration-500"
    >
      {/* Header estilo VariantForm con botón circular Atrás */}
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-primary/10 pb-5">
        <div className="flex min-w-0 items-center gap-3.5">
          <button
            type="button"
            onClick={onCancel}
            aria-label="Volver a productos"
            title="Volver a productos"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/7 text-primary/75 transition-colors hover:bg-primary/12 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
          >
            <CaretLeftIcon size={20} weight="regular" aria-hidden="true" />
          </button>

          <h1 className="truncate text-lg font-semibold leading-tight tracking-[-0.025em] text-primary sm:text-xl md:text-2xl">
            {editingCategory ? 'Editar' : 'Nueva'}
          </h1>
        </div>

        <span className="hidden text-base font-medium leading-none tracking-tight text-foreground/60 sm:inline sm:text-lg">
          Categoría
        </span>
      </header>

      <form
        onSubmit={handleSubmit}
        noValidate
        aria-label="Formulario de categoría"
        className="w-full space-y-10"
      >
        <p className="w-full text-lg font-normal leading-relaxed text-foreground/70 sm:text-xl md:text-2xl">
          Las categorías agrupan tus productos para organizar el catálogo y facilitar su búsqueda.
        </p>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2.5 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm font-medium text-red-600"
          >
            <WarningCircleIcon size={18} weight="fill" className="shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <fieldset className="space-y-10" disabled={isSaving}>
          <legend className="sr-only">Datos de la categoría</legend>

          {/* Nombre */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:items-start lg:gap-14">
            <div className="space-y-1">
              <label htmlFor="category-name" className={fieldLabelClass}>
                Nombre
              </label>
              <p className={fieldHintClass}>
                Nombre corto para agrupar y ordenar el catálogo.
              </p>
            </div>
            <div className="space-y-1.5">
              <input
                id="category-name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Ej: Calzado, Sudaderas, Accesorios"
                className={cn(
                  baseInputClass,
                  fieldErrors.name?.[0] ? invalidInputClass : validInputClass
                )}
              />
              {fieldErrors.name?.[0] && (
                <p className="text-sm text-red-600">{fieldErrors.name[0]}</p>
              )}
            </div>
          </div>

          {/* Descripción */}
          <div className="grid grid-cols-1 gap-5 border-t border-primary/10 pt-10 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:items-start lg:gap-14">
            <div className="space-y-1">
              <label htmlFor="category-description" className={fieldLabelClass}>
                Descripción
              </label>
              <p className={fieldHintClass}>
                Nota interna sobre qué productos van aquí.
              </p>
            </div>
            <div className="space-y-1.5">
              <textarea
                id="category-description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Ej: Prendas superiores de temporada y básicos."
                rows={5}
                className={cn(
                  baseInputClass,
                  'resize-y',
                  fieldErrors.description?.[0] ? invalidInputClass : validInputClass
                )}
              />
              {fieldErrors.description?.[0] && (
                <p className="text-sm text-red-600">{fieldErrors.description[0]}</p>
              )}
            </div>
          </div>
        </fieldset>

        <input type="hidden" name="icon" value={formData.icon} />

        {/* Acción principal estilo Auth (sin botón Cancelar) */}
        <div className="flex flex-col-reverse gap-3 border-t border-primary/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {editingCategory && onDelete && (
              <button
                type="button"
                onClick={handleDeleteClick}
                disabled={isSaving}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-red-500/25 bg-background px-6 py-3.5 text-base font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50 cursor-pointer sm:w-auto"
              >
                <TrashIcon size={18} weight="regular" aria-hidden="true" />
                <span>Eliminar categoría</span>
              </button>
            )}
          </div>

          <Button
            type="submit"
            disabled={isSaving}
            isLoading={isSaving}
            variant="dark"
            shape="pill"
            size="xl"
            className="w-full py-4 sm:w-auto sm:min-w-72"
          >
            {isSaving
              ? 'Guardando...'
              : editingCategory
                ? 'Guardar cambios'
                : 'Crear categoría'}
          </Button>
        </div>
      </form>
    </article>
  );
}
