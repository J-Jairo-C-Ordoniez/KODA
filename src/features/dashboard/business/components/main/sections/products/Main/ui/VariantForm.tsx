'use client';

import { useEffect, useState } from 'react';
import {
  EyeIcon,
  EyeSlashIcon,
  SpinnerGapIcon,
  TrashIcon,
  UploadSimpleIcon,
} from '@phosphor-icons/react';
import { CldUploadWidget } from 'next-cloudinary';
import Image from 'next/image';
import Button from '@/shared/components/Button';
import {
  createVariantSchema,
  extractZodFieldErrors,
  updateVariantSchema,
} from '@/features/dashboard/business/schemas/catalog.schemas';

interface VariantFormProps {
  editingVariant: any | null;
  productId: string;
  productName?: string;
  onCancel: () => void;
  onSave: (data: any) => Promise<any>;
  onDelete?: (variantId: string) => Promise<any>;
  isSaving: boolean;
}

export default function VariantForm({
  editingVariant,
  productId,
  productName,
  onCancel,
  onSave,
  onDelete,
  isSaving,
}: VariantFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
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
    if (editingVariant) {
      const totalStock =
        Array.isArray(editingVariant.inventories) && editingVariant.inventories.length > 0
          ? editingVariant.inventories.reduce(
              (sum: number, inv: { stock?: number }) => sum + Number(inv.stock ?? 0),
              0
            )
          : Number(editingVariant.stock ?? 0);

      setInitialStock(totalStock);
      setFormData({
        name: editingVariant.name || '',
        sku: editingVariant.sku || '',
        color: editingVariant.color || '',
        size: editingVariant.size || '',
        price:
          editingVariant.price !== undefined && editingVariant.price !== null
            ? String(editingVariant.price)
            : '',
        cost:
          editingVariant.cost !== undefined && editingVariant.cost !== null
            ? String(editingVariant.cost)
            : '',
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
        stock: '0',
        stockReason: 'restock',
        stockNote: '',
        image: '',
        isActive: true,
      });
    }
    setError(null);
    setFieldErrors({});
  }, [editingVariant]);

  const parsedCurrentStock = Number.parseInt(formData.stock, 10);
  const stockChanged =
    Boolean(editingVariant) &&
    Number.isFinite(parsedCurrentStock) &&
    parsedCurrentStock !== initialStock;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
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

    const payload = editingVariant ? formData : { ...formData, productId };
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
    if (window.confirm(`¿Estás seguro de que deseas eliminar la variante "${editingVariant.name}"?`)) {
      const res = await onDelete(editingVariant.variantId);
      if (!res.success) {
        setError(
          res.error || 'No se puede eliminar la variante si posee ventas históricas asociadas.'
        );
      }
    }
  };

  return (
    <section className="w-full space-y-5 animate-in fade-in duration-500">
      <header>
        <h2 className="text-2xl font-bold tracking-tight leading-tight text-primary">
          {editingVariant ? 'Editar variante' : 'Crear variante'}
        </h2>
        <p className="max-w-3xl text-base font-normal leading-relaxed text-foreground/75 sm:text-lg md:text-xl">
          {productName
            ? `Define la combinación física de talla, color, precio y stock para "${productName}".`
            : 'Define la combinación física de talla, color, precio, costo y stock disponible.'}
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="space-y-8 border-t border-primary/10 pt-8"
        aria-label="Formulario de variante"
      >
        {error && (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm font-medium text-red-600">
            {error}
          </div>
        )}

        {/* Nombre */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[0.75fr_1.25fr] lg:gap-8">
          <div>
            <label className="block text-base font-medium leading-relaxed text-foreground/75 sm:text-lg">
              Nombre de la variante *
            </label>
            <p className="mt-1 text-sm font-normal leading-relaxed text-foreground/75 sm:text-base">
              Identifica rápidamente esta presentación en el punto de venta y el catálogo.
            </p>
          </div>
          <div className="space-y-1.5">
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Ej: Negro / Talla M"
              className="w-full rounded-2xl border border-primary/10 bg-background px-4 py-3.5 text-sm font-medium leading-relaxed text-primary outline-none transition-all placeholder:text-foreground/35 focus:border-primary/30 focus:ring-4 focus:ring-primary/5 sm:text-base"
            />
            {fieldErrors.name?.[0] && (
              <p className="text-xs font-medium text-red-600">{fieldErrors.name[0]}</p>
            )}
          </div>
        </div>

        {/* SKU + Estado */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[0.75fr_1.25fr] lg:gap-8">
          <div>
            <label className="block text-base font-medium leading-relaxed text-foreground/75 sm:text-lg">
              SKU y estado *
            </label>
            <p className="mt-1 text-sm font-normal leading-relaxed text-foreground/75 sm:text-base">
              El código SKU debe ser único. Si pausas una variante, dejará de aparecer para la venta sin perder su historial.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <input
                type="text"
                name="sku"
                value={formData.sku}
                onChange={handleChange}
                placeholder="Ej: SUD-OVS-M-NEG"
                className="w-full rounded-2xl border border-primary/10 bg-background px-4 py-3.5 font-mono text-sm font-medium leading-relaxed text-primary outline-none transition-all placeholder:text-foreground/35 focus:border-primary/30 focus:ring-4 focus:ring-primary/5 sm:text-base"
              />
              {fieldErrors.sku?.[0] && (
                <p className="text-xs font-medium text-red-600">{fieldErrors.sku[0]}</p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setFormData((prev) => ({ ...prev, isActive: !prev.isActive }))}
              className={`flex h-fit items-center justify-center gap-2.5 rounded-2xl border px-4 py-3.5 text-sm font-semibold transition-all cursor-pointer ${
                formData.isActive
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-primary/10 bg-primary/[0.03] text-primary/60'
              }`}
            >
              {formData.isActive ? (
                <>
                  <EyeIcon size={18} weight="bold" /> Activo para la venta
                </>
              ) : (
                <>
                  <EyeSlashIcon size={18} weight="bold" /> Pausado
                </>
              )}
            </button>
          </div>
        </div>

        {/* Color y talla */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[0.75fr_1.25fr] lg:gap-8">
          <div>
            <label className="block text-base font-medium leading-relaxed text-foreground/75 sm:text-lg">
              Color y talla
            </label>
            <p className="mt-1 text-sm font-normal leading-relaxed text-foreground/75 sm:text-base">
              Ayuda a tus vendedores y clientes a diferenciar cada prenda física dentro del inventario.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <input
                type="text"
                name="color"
                value={formData.color}
                onChange={handleChange}
                placeholder="Ej: Negro"
                className="w-full rounded-2xl border border-primary/10 bg-background px-4 py-3.5 text-sm font-medium leading-relaxed text-primary outline-none transition-all placeholder:text-foreground/35 focus:border-primary/30 focus:ring-4 focus:ring-primary/5 sm:text-base"
              />
              {fieldErrors.color?.[0] && (
                <p className="text-xs font-medium text-red-600">{fieldErrors.color[0]}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <input
                type="text"
                name="size"
                value={formData.size}
                onChange={handleChange}
                placeholder="Ej: M, L, XL, 38"
                className="w-full rounded-2xl border border-primary/10 bg-background px-4 py-3.5 text-sm font-medium uppercase leading-relaxed text-primary outline-none transition-all placeholder:text-foreground/35 focus:border-primary/30 focus:ring-4 focus:ring-primary/5 sm:text-base"
              />
              {fieldErrors.size?.[0] && (
                <p className="text-xs font-medium text-red-600">{fieldErrors.size[0]}</p>
              )}
            </div>
          </div>
        </div>

        {/* Precio, costo y stock */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[0.75fr_1.25fr] lg:gap-8">
          <div>
            <label className="block text-base font-medium leading-relaxed text-foreground/75 sm:text-lg">
              Precio, costo y stock *
            </label>
            <p className="mt-1 text-sm font-normal leading-relaxed text-foreground/75 sm:text-base">
              El costo es visible solo para el administrador y se congela al registrar cada venta para calcular la utilidad bruta real.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold uppercase tracking-wide text-primary/55">
                Precio de venta *
              </span>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="0"
                min="0"
                step="0.01"
                className="w-full rounded-2xl border border-primary/10 bg-background px-4 py-3.5 text-sm font-medium leading-relaxed text-primary outline-none transition-all placeholder:text-foreground/35 focus:border-primary/30 focus:ring-4 focus:ring-primary/5 sm:text-base"
              />
              {fieldErrors.price?.[0] && (
                <p className="text-xs font-medium text-red-600">{fieldErrors.price[0]}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold uppercase tracking-wide text-primary/55">
                Costo de compra
              </span>
              <input
                type="number"
                name="cost"
                value={formData.cost}
                onChange={handleChange}
                placeholder="0"
                min="0"
                step="0.01"
                className="w-full rounded-2xl border border-primary/10 bg-background px-4 py-3.5 text-sm font-medium leading-relaxed text-primary outline-none transition-all placeholder:text-foreground/35 focus:border-primary/30 focus:ring-4 focus:ring-primary/5 sm:text-base"
              />
              {fieldErrors.cost?.[0] && (
                <p className="text-xs font-medium text-red-600">{fieldErrors.cost[0]}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold uppercase tracking-wide text-primary/55">
                Stock actual
              </span>
              <input
                type="number"
                name="stock"
                value={formData.stock}
                onChange={handleChange}
                placeholder="0"
                min="0"
                step="1"
                className="w-full rounded-2xl border border-primary/10 bg-background px-4 py-3.5 font-mono text-sm font-medium leading-relaxed text-primary outline-none transition-all placeholder:text-foreground/35 focus:border-primary/30 focus:ring-4 focus:ring-primary/5 sm:text-base"
              />
              {fieldErrors.stock?.[0] && (
                <p className="text-xs font-medium text-red-600">{fieldErrors.stock[0]}</p>
              )}
            </div>
          </div>
        </div>

        {/* Nota de ajuste de stock (solo cuando cambia al editar) */}
        {stockChanged && (
          <div className="grid grid-cols-1 gap-5 rounded-3xl border border-primary/10 bg-primary/[0.02] p-5 lg:grid-cols-[0.75fr_1.25fr] lg:gap-8">
            <div>
              <label className="block text-base font-medium leading-relaxed text-foreground/75 sm:text-lg">
                Registro del ajuste de stock
              </label>
              <p className="mt-1 text-sm font-normal leading-relaxed text-foreground/60">
                El stock cambiará de <strong>{initialStock}</strong> a <strong>{parsedCurrentStock}</strong>. Deja constancia del motivo para tu historial.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <select
                name="stockReason"
                value={formData.stockReason}
                onChange={handleChange}
                className="w-full rounded-2xl border border-primary/10 bg-background px-4 py-3 text-sm font-medium text-primary outline-none focus:border-primary/30 focus:ring-4 focus:ring-primary/5 cursor-pointer"
              >
                <option value="restock">Reposición / Compra</option>
                <option value="adjustment">Ajuste de conteo</option>
                <option value="return">Devolución de cliente</option>
              </select>

              <input
                type="text"
                name="stockNote"
                value={formData.stockNote}
                onChange={handleChange}
                maxLength={255}
                placeholder="Nota opcional (ej: factura #123)"
                className="w-full rounded-2xl border border-primary/10 bg-background px-4 py-3 text-sm font-medium text-primary outline-none placeholder:text-foreground/35 focus:border-primary/30 focus:ring-4 focus:ring-primary/5"
              />
            </div>
          </div>
        )}

        {/* Imagen */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[0.75fr_1.25fr] lg:gap-8">
          <div>
            <label className="block text-base font-medium leading-relaxed text-foreground/75 sm:text-lg">
              Imagen de la variante
            </label>
            <p className="mt-1 text-sm font-normal leading-relaxed text-foreground/75 sm:text-base">
              Sube una foto clara de esta talla o color para mostrarla en el POS y en tu tienda pública.
            </p>
          </div>
          <div className="space-y-2">
            {formData.image ? (
              <div className="relative group w-full max-w-md aspect-[4/3] rounded-3xl overflow-hidden border border-primary/10 bg-primary/[0.02] p-3 flex items-center justify-center">
                <Image
                  src={formData.image}
                  alt="Vista previa de variante"
                  fill
                  sizes="(max-width: 768px) 100vw, 448px"
                  className="object-contain p-3"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <CldUploadWidget
                    uploadPreset="clothing_upload"
                    onSuccess={(result: any) => {
                      if (
                        result.info &&
                        typeof result.info === 'object' &&
                        'secure_url' in result.info
                      ) {
                        setFormData((prev) => ({
                          ...prev,
                          image: result.info.secure_url as string,
                        }));
                      }
                    }}
                  >
                    {({ open }) => (
                      <Button type="button" variant="primary" size="sm" onClick={() => open()}>
                        Cambiar imagen
                      </Button>
                    )}
                  </CldUploadWidget>
                </div>
              </div>
            ) : (
              <CldUploadWidget
                uploadPreset="clothing_upload"
                onSuccess={(result: any) => {
                  if (
                    result.info &&
                    typeof result.info === 'object' &&
                    'secure_url' in result.info
                  ) {
                    setFormData((prev) => ({
                      ...prev,
                      image: result.info.secure_url as string,
                    }));
                  }
                }}
              >
                {({ open }) => (
                  <button
                    type="button"
                    onClick={() => open()}
                    className="w-full max-w-md border-2 border-dashed border-primary/15 hover:border-primary/30 bg-primary/[0.02] hover:bg-primary/[0.04] rounded-3xl p-8 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all group"
                  >
                    <div className="w-11 h-11 rounded-2xl bg-primary/5 group-hover:bg-primary/10 text-primary flex items-center justify-center transition-colors">
                      <UploadSimpleIcon size={22} />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-bold text-primary">Subir imagen de la variante</p>
                      <p className="text-xs font-medium text-primary/50 mt-1">
                        PNG, JPG o WebP
                      </p>
                    </div>
                  </button>
                )}
              </CldUploadWidget>
            )}
            {fieldErrors.image?.[0] && (
              <p className="text-xs font-medium text-red-600">{fieldErrors.image[0]}</p>
            )}
          </div>
        </div>

        {/* Acciones */}
        <div className="flex flex-col-reverse gap-3 border-t border-primary/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {editingVariant && onDelete && (
              <button
                type="button"
                onClick={handleDeleteClick}
                disabled={isSaving}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-red-500/25 bg-background px-5 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50 cursor-pointer"
              >
                <TrashIcon size={16} weight="bold" />
                <span>Eliminar variante</span>
              </button>
            )}
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" disabled={isSaving}>
              {isSaving ? (
                <>
                  <SpinnerGapIcon size={16} className="animate-spin" />
                  Guardando...
                </>
              ) : (
                'Guardar variante'
              )}
            </Button>
          </div>
        </div>
      </form>
    </section>
  );
}
