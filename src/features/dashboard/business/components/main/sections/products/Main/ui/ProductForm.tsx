'use client';

import { useEffect, useState } from 'react';
import {
  CaretDownIcon,
  CaretLeftIcon,
  EyeIcon,
  EyeSlashIcon,
  TrashIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react';
import Button from '@/shared/components/Button';
import {
  createProductSchema,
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

interface ProductFormProps {
  categories: any[];
  editingProduct: any | null;
  onCancel: () => void;
  onSave: (data: any) => Promise<any>;
  onDelete?: (productId: string) => Promise<any>;
  isSaving: boolean;
}

export default function ProductForm({
  categories,
  editingProduct,
  onCancel,
  onSave,
  onDelete,
  isSaving,
}: ProductFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [formData, setFormData] = useState({
    name: '',
    categoryId: '',
    gender: 'mixto',
    description: '',
    isPublic: true,
  });

  useEffect(() => {
    setFormData({
      name: editingProduct?.name || '',
      categoryId: editingProduct?.categoryId || categories[0]?.categoryId || '',
      gender: editingProduct?.gender || 'mixto',
      description: editingProduct?.description || '',
      isPublic: editingProduct?.isPublic !== false,
    });
    setError(null);
    setFieldErrors({});
  }, [editingProduct, categories]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: [] }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const parsed = createProductSchema.safeParse(formData);
    if (!parsed.success) {
      setFieldErrors(extractZodFieldErrors(parsed.error));
      setError(parsed.error.issues[0]?.message || 'Revisa los datos del producto.');
      return;
    }

    const res = await onSave(parsed.data);
    if (!res.success) {
      if (res.details) setFieldErrors(res.details);
      setError(res.error || 'Error al guardar el producto');
    }
  };

  const handleDeleteClick = async () => {
    if (!editingProduct || !onDelete) return;
    if (
      window.confirm(
        `¿Estás seguro de que deseas eliminar el producto "${editingProduct.name}"?`
      )
    ) {
      const res = await onDelete(editingProduct.productId);
      if (!res.success) {
        setError(res.error || 'No se pudo eliminar el producto.');
      }
    }
  };

  return (
    <article
      aria-label={editingProduct ? 'Editar producto' : 'Nuevo producto'}
      className="w-full pb-16 animate-in fade-in duration-500"
    >
      {/* Header unificado con botón circular Atrás */}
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
            {editingProduct ? 'Editar' : 'Nuevo'}
          </h1>
        </div>

        <span className="hidden text-base font-medium leading-none tracking-tight text-foreground/60 sm:inline sm:text-lg">
          Producto
        </span>
      </header>

      <form
        onSubmit={handleSubmit}
        noValidate
        aria-label="Formulario de producto"
        className="w-full space-y-10"
      >
        <p className="w-full text-lg font-normal leading-relaxed text-foreground/70 sm:text-xl md:text-2xl">
          Los productos son la ficha base que agrupa sus tallas, colores y variantes dentro del catálogo.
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
          <legend className="sr-only">Datos del producto</legend>

          {/* Nombre */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:items-start lg:gap-14">
            <div className="space-y-1.5">
              <label htmlFor="product-name" className={fieldLabelClass}>
                Nombre
              </label>
              <p className={fieldHintClass}>
                Usa el nombre comercial de la prenda o línea.
              </p>
            </div>
            <div className="space-y-1.5">
              <input
                id="product-name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Ej: Sudadera Oversize de Algodón"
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

          {/* Categoría y género */}
          <div className="grid grid-cols-1 gap-5 border-t border-primary/10 pt-10 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:items-start lg:gap-14">
            <div className="space-y-1.5">
              <label htmlFor="product-category" className={fieldLabelClass}>
                Categoría y género
              </label>
              <p className={fieldHintClass}>
                Elige dónde aparecerá en el catálogo y su público.
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="group relative">
                  <select
                    id="product-category"
                    name="categoryId"
                    value={formData.categoryId}
                    onChange={handleChange}
                    className={cn(
                      baseInputClass,
                      'appearance-none pr-12 cursor-pointer',
                      fieldErrors.categoryId?.[0] ? invalidInputClass : validInputClass
                    )}
                  >
                    <option value="" disabled>
                      Selecciona una categoría
                    </option>
                    {categories.map((cat) => (
                      <option key={cat.categoryId} value={cat.categoryId}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  <CaretDownIcon
                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-foreground/45 transition-colors duration-200 group-focus-within:text-primary"
                    size={20}
                    aria-hidden="true"
                  />
                </div>

                <div className="group relative">
                  <select
                    id="product-gender"
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    aria-label="Género"
                    className={cn(
                      baseInputClass,
                      'appearance-none pr-12 cursor-pointer',
                      fieldErrors.gender?.[0] ? invalidInputClass : validInputClass
                    )}
                  >
                    <option value="mixto">Mixto</option>
                    <option value="hombre">Hombre</option>
                    <option value="mujer">Mujer</option>
                  </select>
                  <CaretDownIcon
                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-foreground/45 transition-colors duration-200 group-focus-within:text-primary"
                    size={20}
                    aria-hidden="true"
                  />
                </div>
              </div>
              {(fieldErrors.categoryId?.[0] || fieldErrors.gender?.[0]) && (
                <p className="text-sm text-red-600">
                  {fieldErrors.categoryId?.[0] || fieldErrors.gender?.[0]}
                </p>
              )}
            </div>
          </div>

          {/* Descripción */}
          <div className="grid grid-cols-1 gap-5 border-t border-primary/10 pt-10 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:items-start lg:gap-14">
            <div className="space-y-1.5">
              <label htmlFor="product-description" className={fieldLabelClass}>
                Descripción
              </label>
              <p className={fieldHintClass}>
                Materiales, ajuste o detalles clave para vender.
              </p>
            </div>
            <div className="space-y-1.5">
              <textarea
                id="product-description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Ej: Silueta amplia, algodón pesado y acabado suave."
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

          {/* Visibilidad */}
          <div className="grid grid-cols-1 gap-5 border-t border-primary/10 pt-10 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:items-start lg:gap-14">
            <div className="space-y-1.5">
              <span className={fieldLabelClass}>Visibilidad</span>
              <p className={fieldHintClass}>
                Define si aparece en tu tienda pública con variantes activas.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFormData((prev) => ({ ...prev, isPublic: !prev.isPublic }))}
              aria-pressed={formData.isPublic}
              className={cn(
                'flex w-full items-center justify-between gap-4 rounded-2xl border px-5 py-4 text-left transition-all cursor-pointer',
                formData.isPublic
                  ? 'border-emerald-500/25 bg-emerald-500/[0.06] text-emerald-700'
                  : 'border-primary/15 bg-primary/[0.03] text-foreground/70'
              )}
            >
              <span className="flex items-center gap-3">
                {formData.isPublic ? (
                  <EyeIcon size={22} weight="regular" className="shrink-0" aria-hidden="true" />
                ) : (
                  <EyeSlashIcon size={22} weight="regular" className="shrink-0" aria-hidden="true" />
                )}
                <span>
                  <span className="block text-base font-medium sm:text-lg">
                    {formData.isPublic ? 'Visible en tienda' : 'Oculto en tienda'}
                  </span>
                  <span className="block text-sm opacity-75">
                    {formData.isPublic
                      ? 'Disponible para mostrarse a tus clientes.'
                      : 'Guardado en privado mientras completas la ficha.'}
                  </span>
                </span>
              </span>

              <span
                className={cn(
                  'inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors',
                  formData.isPublic ? 'bg-emerald-600' : 'bg-primary/20'
                )}
                aria-hidden="true"
              >
                <span
                  className={cn(
                    'size-5 rounded-full bg-background shadow-sm transition-transform',
                    formData.isPublic ? 'translate-x-5' : 'translate-x-0'
                  )}
                />
              </span>
            </button>
          </div>
        </fieldset>

        {/* Acción principal estilo Auth (sin botón Cancelar) */}
        <div className="flex flex-col-reverse gap-3 border-t border-primary/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {editingProduct && onDelete && (
              <button
                type="button"
                onClick={handleDeleteClick}
                disabled={isSaving}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-red-500/25 bg-background px-6 py-3.5 text-base font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50 cursor-pointer sm:w-auto"
              >
                <TrashIcon size={18} weight="regular" aria-hidden="true" />
                <span>Eliminar producto</span>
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
              : editingProduct
                ? 'Guardar cambios'
                : 'Crear producto'}
          </Button>
        </div>
      </form>
    </article>
  );
}
