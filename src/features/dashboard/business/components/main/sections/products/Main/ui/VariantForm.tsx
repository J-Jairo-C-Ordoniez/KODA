'use client';

import { useEffect, useRef, useState } from 'react';
import {
  CaretLeftIcon,
  EyeIcon,
  EyeSlashIcon,
  MinusIcon,
  PlusIcon,
  SpinnerGapIcon,
  TrashIcon,
  UploadSimpleIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react';
import Image from 'next/image';
import { useSession } from 'next-auth/react';
import Button from '@/shared/components/Button';
import { uploadVariantImageApi } from '@/features/dashboard/business/api/products.api';
import {
  createVariantSchema,
  extractZodFieldErrors,
  updateVariantSchema,
} from '@/features/dashboard/business/schemas/catalog.schemas';
import { cn } from '@/shared/utils/cn';

const fieldLabelClass =
  'block text-lg font-semibold leading-snug tracking-[-0.02em] text-primary sm:text-xl';
const baseInputClass =
  'w-full rounded-2xl border bg-background px-4 py-4 text-base font-normal text-primary placeholder:text-foreground/40 outline-none transition-colors duration-200 focus:ring-2 sm:text-lg';
const validInputClass =
  'border-primary/15 focus:border-[#4c83df] focus:ring-[#4c83df]/20';
const invalidInputClass =
  'border-red-500/60 focus:border-red-500 focus:ring-red-500/20';

function stripToDigits(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  const num = Number(value);
  if (typeof value === 'number') {
    return Number.isFinite(num) && num >= 0 ? String(Math.round(num)) : '';
  }
  const trimmed = value.trim();
  if (!trimmed) return '';
  return trimmed.replace(/\D/g, '');
}

function formatMoneyInput(digits: string): string {
  if (!digits) return '';
  const cleaned = digits.replace(/^0+(?=\d)/, '');
  if (!cleaned) return '0';
  return cleaned.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

interface VariantFormProps {
  editingVariant: any | null;
  productId: string;
  productName?: string;
  categoryName?: string;
  onCancel: () => void;
  onSave: (data: any) => Promise<any>;
  onDelete?: (variantId: string) => Promise<any>;
  isSaving: boolean;
}

export default function VariantForm({
  editingVariant,
  productId,
  productName,
  categoryName,
  onCancel,
  onSave,
  onDelete,
  isSaving,
}: VariantFormProps) {
  const { data: session } = useSession();
  const tenantId = session?.user?.tenantId;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isDragActive, setIsDragActive] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    color: '',
    size: '',
    price: '',
    cost: '',
    stock: '0',
    stockReason: 'restock' as 'restock' | 'adjustment' | 'return',
    stockNote: '',
    image: '',
    isActive: true,
  });

  const [initialStock, setInitialStock] = useState(0);

  useEffect(() => {
    const scrollContainer = document.getElementById('dashboard-scroll-container');
    if (scrollContainer) {
      scrollContainer.scrollTo({ top: 0, behavior: 'instant' });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [editingVariant]);

  useEffect(() => {
    if (editingVariant) {
      const totalStock =
        Array.isArray(editingVariant.inventories) && editingVariant.inventories.length > 0
          ? editingVariant.inventories.reduce(
              (sum: number, inv: { stock?: number }) => sum + Number(inv.stock ?? 0),
              0
            )
          : Number(editingVariant.stock ?? 0);

      const initialPrice =
        editingVariant.price !== undefined && editingVariant.price !== null
          ? stripToDigits(Number(editingVariant.price))
          : '';
      const initialCost =
        editingVariant.cost !== undefined && editingVariant.cost !== null
          ? stripToDigits(Number(editingVariant.cost))
          : '';

      setInitialStock(totalStock);
      setFormData({
        name: editingVariant.name || '',
        sku: editingVariant.sku || '',
        color: editingVariant.color || '',
        size: editingVariant.size || '',
        price: initialPrice,
        cost: initialCost,
        stock: String(totalStock),
        stockReason: 'restock',
        stockNote: '',
        image: editingVariant.images?.[0]?.content || '',
        isActive: editingVariant.isActive !== false,
      });
    } else {
      setInitialStock(0);
      setFormData({
        name: '',
        sku: '',
        color: '',
        size: '',
        price: '',
        cost: '',
        stock: '',
        stockReason: 'restock',
        stockNote: '',
        image: '',
        isActive: true,
      });
    }
    setError(null);
    setFieldErrors({});
  }, [editingVariant]);

  const LOW_STOCK_THRESHOLD = 2;
  const parsedCurrentStock = Number.parseInt(formData.stock, 10);
  const stockValue = Number.isFinite(parsedCurrentStock) ? parsedCurrentStock : 0;
  const hasStockValue = formData.stock.trim() !== '' && Number.isFinite(parsedCurrentStock);
  const isOutOfStock = hasStockValue && stockValue === 0;
  const isLowStock = hasStockValue && stockValue > 0 && stockValue <= LOW_STOCK_THRESHOLD;

  const stockChanged =
    Boolean(editingVariant) &&
    Number.isFinite(parsedCurrentStock) &&
    parsedCurrentStock !== initialStock;

  const stepStock = (delta: number) => {
    const next = Math.max(0, stockValue + delta);
    setFormData((prev) => ({ ...prev, stock: String(next) }));
    if (fieldErrors.stock) {
      setFieldErrors((prev) => ({ ...prev, stock: [] }));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: [] }));
    }
  };

  const handleMoneyChange = (field: 'price' | 'cost', rawValue: string) => {
    const digits = rawValue.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
    setFormData((prev) => ({ ...prev, [field]: digits }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: [] }));
    }
  };

  const handleStockChange = (rawValue: string) => {
    const digits = rawValue.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
    setFormData((prev) => ({ ...prev, stock: digits }));
    if (fieldErrors.stock) {
      setFieldErrors((prev) => ({ ...prev, stock: [] }));
    }
  };

  const uploadImage = async (file: File) => {
    if (!tenantId) {
      setError('No se pudo identificar tu tienda para subir la imagen.');
      return;
    }

    const supportedTypes = ['image/png', 'image/jpeg', 'image/webp'];
    if (!supportedTypes.includes(file.type)) {
      setError('Elige una imagen PNG, JPG o WebP.');
      return;
    }

    setError(null);
    setIsUploadingImage(true);
    try {
      const { url } = await uploadVariantImageApi(tenantId, file);
      setFormData((prev) => ({ ...prev, image: url }));
      if (fieldErrors.image) {
        setFieldErrors((prev) => ({ ...prev, image: [] }));
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo subir la imagen.');
    } finally {
      setIsUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await uploadImage(file);
  };

  const handleImageDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragActive(false);
    const file = event.dataTransfer.files?.[0];
    if (file) await uploadImage(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const normalized = {
      ...formData,
      cost: formData.cost === '' ? '0' : formData.cost,
      stock: formData.stock === '' ? '0' : formData.stock,
    };

    const payload = editingVariant ? normalized : { ...normalized, productId };
    const schema = editingVariant ? updateVariantSchema : createVariantSchema;
    const parsed = schema.safeParse(payload);

    if (!parsed.success) {
      setFieldErrors(extractZodFieldErrors(parsed.error));
      setError(parsed.error.issues[0]?.message || 'Revisa los datos de la variante.');
      return;
    }

    const res = await onSave(parsed.data);
    if (!res.success) {
      if (res.details) setFieldErrors(res.details);
      setError(res.error || 'Error al guardar la variante');
    }
  };

  const handleDeleteClick = async () => {
    if (!editingVariant || !onDelete) return;
    if (
      window.confirm(
        `¿Estás seguro de que deseas eliminar la variante "${editingVariant.name}"?`
      )
    ) {
      const res = await onDelete(editingVariant.variantId);
      if (!res.success) {
        setError(
          res.error ||
            'No se puede eliminar la variante si posee ventas históricas asociadas.'
        );
      }
    }
  };

  return (
    <article
      aria-label={editingVariant ? 'Editar variante' : 'Crear variante'}
      className="w-full pb-16 animate-in fade-in duration-500"
    >
      {/* Header estilo detalle de Store con botón circular Atrás */}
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
            {editingVariant ? 'Editar' : 'Nueva'}
          </h1>
        </div>

        {(categoryName || productName) && (
          <div className="hidden items-center gap-3 sm:flex">
            {categoryName && (
              <span className="max-w-xs truncate text-base font-medium leading-none tracking-tight text-foreground/60">
                {categoryName}
              </span>
            )}
            {categoryName && productName && (
              <span className="h-4 w-px shrink-0 bg-primary/20" aria-hidden="true" />
            )}
            {productName && (
              <span className="max-w-xs truncate text-base font-medium leading-none tracking-tight text-primary sm:text-lg">
                {productName}
              </span>
            )}
          </div>
        )}
      </header>

      <p className="mb-8 w-full text-lg font-normal leading-relaxed text-foreground/70 sm:text-xl md:text-2xl">
        Una variante define una versión específica del producto según su talla, color, precio y stock.
      </p>

      {/* Layout 2 columnas estilo Store: Galería fija izquierda + Formulario derecha */}
      <form
        onSubmit={handleSubmit}
        noValidate
        aria-label="Formulario de variante"
        className="grid w-full grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_27rem] xl:gap-16"
      >
        {/* Columna izquierda: Imagen / Dropzone directo (sin pre-form de Cloudinary) */}
        <section
          aria-label="Imagen de la variante"
          className="lg:sticky lg:top-8"
        >
          <div
            onDragEnter={(event) => {
              event.preventDefault();
              setIsDragActive(true);
            }}
            onDragOver={(event) => event.preventDefault()}
            onDragLeave={(event) => {
              if (event.currentTarget === event.target) setIsDragActive(false);
            }}
            onDrop={handleImageDrop}
            className={cn(
              'relative flex h-[54svh] min-h-[22rem] max-h-[42rem] w-full overflow-hidden rounded-3xl p-6 transition-colors sm:h-[62svh] sm:p-10 md:rounded-4xl',
              formData.image
                ? isDragActive
                  ? 'border-2 border-dashed border-primary/50 bg-[#ececf0]'
                  : 'bg-[#f5f5f7]'
                : isDragActive
                  ? 'border-2 border-dashed border-primary/50 bg-primary/[0.04]'
                  : 'border border-dashed border-primary/20 bg-[#f5f5f7]/70'
            )}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleImageFileChange}
              className="hidden"
            />

            {formData.image ? (
              <>
                <div className="relative h-full w-full">
                  <Image
                    src={formData.image}
                    alt={formData.name || 'Vista previa de variante'}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 62vw"
                    className="object-contain object-center drop-shadow-[0_18px_36px_rgba(9,9,11,0.12)]"
                  />
                </div>

                <div className="absolute bottom-5 left-5 z-10 sm:bottom-6 sm:left-6">
                  <Button
                    type="button"
                    variant="outline"
                    size="md"
                    shape="pill"
                    disabled={isUploadingImage}
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-background/90 backdrop-blur-sm"
                  >
                    {isUploadingImage ? (
                      <>
                        <SpinnerGapIcon size={15} className="animate-spin" />
                        Subiendo...
                      </>
                    ) : (
                      <>
                        <UploadSimpleIcon size={15} weight="bold" />
                        Cambiar imagen
                      </>
                    )}
                  </Button>
                </div>
              </>
            ) : (
              <div className="m-auto flex max-w-sm flex-col items-center text-center">
                <div className="mb-5 inline-flex size-16 items-center justify-center rounded-2xl border border-primary/10 bg-background text-primary/60 shadow-sm">
                  <UploadSimpleIcon size={28} weight="regular" aria-hidden="true" />
                </div>
                <p className="text-base font-semibold tracking-[-0.02em] text-primary sm:text-lg">
                  Arrastra la imagen aquí
                </p>
                <p className="mt-1 text-sm font-medium text-foreground/55">
                  O selecciónala desde tu equipo. PNG, JPG o WebP.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  shape="pill"
                  disabled={isUploadingImage}
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-5 bg-background"
                >
                  {isUploadingImage ? (
                    <>
                      <SpinnerGapIcon size={15} className="animate-spin" />
                      Subiendo...
                    </>
                  ) : (
                    <>
                      <UploadSimpleIcon size={15} weight="bold" />
                      Seleccionar imagen
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>

          {fieldErrors.image?.[0] && (
            <p className="mt-2 text-sm text-red-600">{fieldErrors.image[0]}</p>
          )}
        </section>

        {/* Columna derecha: Campos con estilos de Auth y ritmo visual de Store */}
        <section
          aria-label="Detalles de la variante"
          className="flex min-w-0 flex-col gap-7"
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

          {/* Identificación */}
          <fieldset className="min-w-0 space-y-5" disabled={isSaving}>
            <legend className="sr-only">Identificación de la variante</legend>

            <div className="space-y-2">
              <label htmlFor="variant-name" className={fieldLabelClass}>
                Nombre de la variante
              </label>
              <input
                id="variant-name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Ej: Negro / Talla M"
                className={cn(
                  baseInputClass,
                  fieldErrors.name?.[0] ? invalidInputClass : validInputClass
                )}
              />
              {fieldErrors.name?.[0] && (
                <p className="text-sm text-red-600">{fieldErrors.name[0]}</p>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="variant-sku" className={fieldLabelClass}>
                SKU
              </label>
              <input
                id="variant-sku"
                type="text"
                name="sku"
                value={formData.sku}
                onChange={handleChange}
                placeholder="Ej: SUD-OVS-M-NEG"
                className={cn(
                  baseInputClass,
                  'font-mono tracking-wide',
                  fieldErrors.sku?.[0] ? invalidInputClass : validInputClass
                )}
              />
              {fieldErrors.sku?.[0] && (
                <p className="text-sm text-red-600">{fieldErrors.sku[0]}</p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setFormData((prev) => ({ ...prev, isActive: !prev.isActive }))}
              aria-pressed={formData.isActive}
              className={cn(
                'flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all cursor-pointer',
                formData.isActive
                  ? 'border-emerald-500/25 bg-emerald-500/[0.06] text-emerald-700'
                  : 'border-primary/15 bg-primary/[0.03] text-foreground/70'
              )}
            >
              <span className="flex items-center gap-2.5 text-base font-medium">
                {formData.isActive ? (
                  <EyeIcon size={20} weight="regular" aria-hidden="true" />
                ) : (
                  <EyeSlashIcon size={20} weight="regular" aria-hidden="true" />
                )}
                <span>{formData.isActive ? 'Activo en tienda' : 'Pausado · No visible'}</span>
              </span>
              <span
                className={cn(
                  'inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors',
                  formData.isActive ? 'bg-emerald-600' : 'bg-primary/20'
                )}
                aria-hidden="true"
              >
                <span
                  className={cn(
                    'size-5 rounded-full bg-background shadow-sm transition-transform',
                    formData.isActive ? 'translate-x-5' : 'translate-x-0'
                  )}
                />
              </span>
            </button>
          </fieldset>

          {/* Color y talla */}
          <fieldset
            className="grid min-w-0 grid-cols-1 gap-4 border-t border-primary/10 pt-6 sm:grid-cols-2"
            disabled={isSaving}
          >
            <legend className="sr-only">Atributos</legend>

            <div className="space-y-2">
              <label htmlFor="variant-color" className={fieldLabelClass}>
                Color
              </label>
              <input
                id="variant-color"
                type="text"
                name="color"
                value={formData.color}
                onChange={handleChange}
                placeholder="Ej: Café"
                className={cn(
                  baseInputClass,
                  fieldErrors.color?.[0] ? invalidInputClass : validInputClass
                )}
              />
              {fieldErrors.color?.[0] && (
                <p className="text-sm text-red-600">{fieldErrors.color[0]}</p>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="variant-size" className={fieldLabelClass}>
                Talla
              </label>
              <input
                id="variant-size"
                type="text"
                name="size"
                value={formData.size}
                onChange={handleChange}
                placeholder="Ej: M, L, 38"
                className={cn(
                  baseInputClass,
                  'uppercase',
                  fieldErrors.size?.[0] ? invalidInputClass : validInputClass
                )}
              />
              {fieldErrors.size?.[0] && (
                <p className="text-sm text-red-600">{fieldErrors.size[0]}</p>
              )}
            </div>
          </fieldset>

          {/* Precio, costo y stock con formato de miles en vivo */}
          <fieldset
            className="min-w-0 space-y-5 border-t border-primary/10 pt-6"
            disabled={isSaving}
          >
            <legend className="sr-only">Precio, costo y stock</legend>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="variant-price" className={fieldLabelClass}>
                  Precio de venta
                </label>
                <div className="group relative">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base font-medium text-foreground/45 transition-colors group-focus-within:text-primary sm:text-lg"
                  >
                    $
                  </span>
                  <input
                    id="variant-price"
                    type="text"
                    inputMode="numeric"
                    name="price"
                    value={formatMoneyInput(formData.price)}
                    onChange={(e) => handleMoneyChange('price', e.target.value)}
                    placeholder="100.000"
                    className={cn(
                      baseInputClass,
                      'pl-9 tabular-nums',
                      fieldErrors.price?.[0] ? invalidInputClass : validInputClass
                    )}
                  />
                </div>
                {fieldErrors.price?.[0] && (
                  <p className="text-sm text-red-600">{fieldErrors.price[0]}</p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="variant-cost" className={fieldLabelClass}>
                  Costo de compra
                </label>
                <div className="group relative">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base font-medium text-foreground/45 transition-colors group-focus-within:text-primary sm:text-lg"
                  >
                    $
                  </span>
                  <input
                    id="variant-cost"
                    type="text"
                    inputMode="numeric"
                    name="cost"
                    value={formatMoneyInput(formData.cost)}
                    onChange={(e) => handleMoneyChange('cost', e.target.value)}
                    placeholder="90.000"
                    className={cn(
                      baseInputClass,
                      'pl-9 tabular-nums',
                      fieldErrors.cost?.[0] ? invalidInputClass : validInputClass
                    )}
                  />
                </div>
                {fieldErrors.cost?.[0] && (
                  <p className="text-sm text-red-600">{fieldErrors.cost[0]}</p>
                )}
              </div>
            </div>

            <div className="min-w-0 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="variant-stock" className={fieldLabelClass}>
                  Stock disponible
                </label>

                {isOutOfStock && (
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-red-500/12 px-2.5 py-0.5 text-xs font-semibold text-red-600 sm:text-sm">
                    <WarningCircleIcon size={16} weight="fill" aria-hidden="true" className="shrink-0" />
                    Agotado
                  </span>
                )}

                {isLowStock && (
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-500/12 px-2.5 py-0.5 text-xs font-semibold text-amber-700 sm:text-sm">
                    <WarningCircleIcon size={16} weight="fill" aria-hidden="true" className="shrink-0" />
                    Stock bajo
                  </span>
                )}
              </div>

              <div
                className={cn(
                  'inline-flex max-w-full items-center gap-1 rounded-full p-1.5 transition-colors',
                  isOutOfStock
                    ? 'bg-red-500/12'
                    : isLowStock
                      ? 'bg-amber-500/12'
                      : 'bg-primary/[0.06]'
                )}
              >
                <button
                  type="button"
                  onClick={() => stepStock(-1)}
                  disabled={isSaving || stockValue <= 0}
                  aria-label="Disminuir stock"
                  className="flex size-10 shrink-0 items-center justify-center rounded-full text-primary/75 transition-colors hover:bg-background hover:text-primary active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
                >
                  <MinusIcon size={16} weight="bold" aria-hidden="true" />
                </button>

                <input
                  id="variant-stock"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  name="stock"
                  value={formData.stock}
                  onChange={(e) => handleStockChange(e.target.value)}
                  placeholder="0"
                  className={cn(
                    'h-10 w-16 rounded-full bg-transparent text-center text-lg font-semibold tabular-nums outline-none transition-colors focus:bg-background',
                    isOutOfStock
                      ? 'text-red-600'
                      : isLowStock
                        ? 'text-amber-700'
                        : 'text-primary'
                  )}
                />

                <button
                  type="button"
                  onClick={() => stepStock(1)}
                  disabled={isSaving}
                  aria-label="Aumentar stock"
                  className="flex size-10 shrink-0 items-center justify-center rounded-full text-primary/75 transition-colors hover:bg-background hover:text-primary active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
                >
                  <PlusIcon size={16} weight="bold" aria-hidden="true" />
                </button>
              </div>
              {fieldErrors.stock?.[0] && (
                <p className="text-sm text-red-600">{fieldErrors.stock[0]}</p>
              )}
            </div>

            {stockChanged && (
              <div className="w-full min-w-0 space-y-4 rounded-3xl border border-primary/[0.06] bg-background p-5 shadow-[0_14px_38px_rgba(9,9,11,0.06)] animate-in fade-in slide-in-from-top-1 duration-200">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-base font-semibold leading-snug tracking-[-0.02em] text-primary">
                    Motivo del ajuste
                  </p>
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary/[0.06] px-3 py-1 text-xs font-semibold text-primary tabular-nums">
                    {initialStock} → {parsedCurrentStock}
                  </span>
                </div>

                <div className="grid min-w-0 grid-cols-1 gap-3">
                  <div className="min-w-0 space-y-1.5">
                    <label
                      htmlFor="variant-stock-reason"
                      className="block text-xs font-medium text-foreground/60"
                    >
                      Tipo de movimiento
                    </label>
                    <select
                      id="variant-stock-reason"
                      name="stockReason"
                      value={formData.stockReason}
                      onChange={handleChange}
                      className="w-full min-w-0 rounded-2xl border border-primary/15 bg-background px-4 py-3.5 text-sm font-medium text-primary outline-none transition-colors duration-200 focus:border-[#4c83df] focus:ring-2 focus:ring-[#4c83df]/20 sm:text-base cursor-pointer"
                    >
                      <option value="restock">Reposición / Compra</option>
                      <option value="adjustment">Ajuste de conteo</option>
                      <option value="return">Devolución de cliente</option>
                    </select>
                  </div>

                  <div className="min-w-0 space-y-1.5">
                    <label
                      htmlFor="variant-stock-note"
                      className="block text-xs font-medium text-foreground/60"
                    >
                      Nota opcional
                    </label>
                    <input
                      id="variant-stock-note"
                      type="text"
                      name="stockNote"
                      value={formData.stockNote}
                      onChange={handleChange}
                      maxLength={255}
                      placeholder="Ej: Llegó pedido del proveedor"
                      className="w-full min-w-0 rounded-2xl border border-primary/15 bg-background px-4 py-3.5 text-sm font-normal text-primary placeholder:text-foreground/40 outline-none transition-colors duration-200 focus:border-[#4c83df] focus:ring-2 focus:ring-[#4c83df]/20 sm:text-base"
                    />
                  </div>
                </div>
              </div>
            )}
          </fieldset>

          {/* Acciones con botones de Auth (sin Cancelar) */}
          <div className="space-y-3 border-t border-primary/10 pt-6">
            <Button
              type="submit"
              disabled={isSaving || isUploadingImage}
              isLoading={isSaving}
              variant="dark"
              shape="pill"
              size="xl"
              fullWidth
              className="py-4"
            >
              {isSaving
                ? 'Guardando...'
                : editingVariant
                  ? 'Guardar cambios'
                  : 'Crear variante'}
            </Button>

            {editingVariant && onDelete && (
              <button
                type="button"
                onClick={handleDeleteClick}
                disabled={isSaving}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-red-500/25 bg-background px-5 py-3.5 text-base font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50 cursor-pointer"
              >
                <TrashIcon size={18} weight="regular" aria-hidden="true" />
                <span>Eliminar variante</span>
              </button>
            )}
          </div>
        </section>
      </form>
    </article>
  );
}
