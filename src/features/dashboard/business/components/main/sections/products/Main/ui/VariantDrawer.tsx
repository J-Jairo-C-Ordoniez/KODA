'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { EyeIcon, EyeSlashIcon, SidebarSimpleIcon, SpinnerGapIcon, UploadSimpleIcon } from '@phosphor-icons/react';
import { CldUploadWidget } from 'next-cloudinary';
import Image from 'next/image';
import Button from '@/shared/components/Button';
import {
  createVariantSchema,
  extractZodFieldErrors,
  updateVariantSchema,
} from '@/features/dashboard/business/schemas/catalog.schemas';

interface VariantDrawerProps {
  isOpen: boolean;
  variant: any | null;
  productId: string;
  onClose: () => void;
  onSave: (data: any) => Promise<any>;
  onDelete?: (variantId: string) => Promise<any>;
  isSaving: boolean;
}

export default function VariantDrawer({ isOpen, variant, productId, onClose, onSave, onDelete, isSaving, }: VariantDrawerProps) {
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [mounted, setMounted] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    color: '',
    size: '',
    price: '',
    cost: '',
    stock: '0',
    image: '',
    isActive: true,
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      const animationFrame = window.requestAnimationFrame(() => setIsVisible(true));
      return () => window.cancelAnimationFrame(animationFrame);
    }

    setIsVisible(false);
    const closeTimer = window.setTimeout(() => setShouldRender(false), 300);
    return () => window.clearTimeout(closeTimer);
  }, [isOpen]);

  useEffect(() => {
    if (variant) {
      const totalStock = Array.isArray(variant.inventories) && variant.inventories.length > 0
        ? variant.inventories.reduce((sum: number, inv: { stock?: number }) => sum + Number(inv.stock ?? 0), 0)
        : Number(variant.stock ?? 0);
      setFormData({
        name: variant.name || '',
        sku: variant.sku || '',
        color: variant.color || '',
        size: variant.size || '',
        price: variant.price !== undefined && variant.price !== null ? String(variant.price) : '',
        cost: variant.cost !== undefined && variant.cost !== null ? String(variant.cost) : '',
        stock: String(totalStock),
        image: variant.images?.[0]?.content || '',
        isActive: variant.isActive !== false,
      });
    } else {
      setFormData({
        name: '',
        sku: '',
        color: '',
        size: '',
        price: '',
        cost: '',
        stock: '0',
        image: '',
        isActive: true,
      });
    }
    setError(null);
    setFieldErrors({});
  }, [variant, isOpen]);

  if (!shouldRender || !mounted) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({ ...prev, [name]: [] }));
    }
  };

  const handleLocalFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setFormData(prev => ({ ...prev, image: reader.result as string }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const payload = variant ? formData : { ...formData, productId };
    const schema = variant ? updateVariantSchema : createVariantSchema;
    const parsed = schema.safeParse(payload);

    if (!parsed.success) {
      setFieldErrors(extractZodFieldErrors(parsed.error));
      setError(parsed.error.issues[0]?.message || 'Revisa los datos de la variante.');
      return;
    }

    const res = await onSave(parsed.data);
    if (res.success) {
      onClose();
    } else {
      if (res.details) setFieldErrors(res.details);
      setError(res.error || 'Error al guardar la variante');
    }
  };

  const handleDeleteClick = async () => {
    if (!variant || !onDelete) return;
    if (confirm(`¿Estás seguro de que deseas eliminar la variante "${variant.name}"?`)) {
      const res = await onDelete(variant.variantId);
      if (res.success) {
        onClose();
      } else {
        setError(res.error || 'No se puede eliminar la variante si posee inventario o ventas.');
      }
    }
  };

  const drawerContent = (
    <>
      <div
        onClick={onClose}
        className={`fixed inset-0 z-9999 bg-black/10 backdrop-blur-[1px] transition-opacity duration-300 ${isVisible ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      />

      <aside role="dialog" aria-modal="true" aria-label={variant ? 'Editar variante' : 'Nueva variante'} className={`fixed inset-y-0 right-0 z-10000 flex h-full w-65 max-w-full flex-col border-l border-primary/10 bg-background shadow-2xl transition-transform duration-300 ease-out md:w-80 ${isVisible ? 'translate-x-0' : 'translate-x-full'}`}>
        <header className="flex items-center justify-between px-5 py-4 border-b border-primary/10">
          <div>
            <h3 className="text-lg font-medium text-primary tracking-tight">
              {variant ? 'Editar Variante' : 'Nueva Variante'}
            </h3>
            <p className="text-sm text-primary/60 mt-1">
              {variant ? `${variant.sku}` : 'Ingresa los detalles de la variante'}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-primary hover:bg-primary/5 rounded-xl border border-transparent hover:border-primary/10 hover:shadow-sm transition-all duration-200 active:scale-95 cursor-pointer"
            aria-label="Cerrar panel de variante"
          >
            <SidebarSimpleIcon size={24} weight="regular" />
          </button>
        </header>

        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-5"
        >
          {error && (
            <div className="rounded-lg border border-red-500 bg-red-500/10 p-4 text-sm font-medium text-red-500">
              {error}
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-bold text-primary/65 uppercase tracking-widest block mb-1">
              Nombre de Variante *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Ej: Negro / M"
              className="w-full bg-foreground-muted/40 hover:bg-foreground-muted/60 focus:bg-background border border-primary/8 focus:border-primary/20 rounded-xl px-3.5 py-3 text-sm text-primary font-medium outline-none transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-primary/65 uppercase tracking-widest block mb-1">
                SKU *
              </label>
              <input
                type="text"
                name="sku"
                value={formData.sku}
                onChange={handleChange}
                placeholder="Ej: SUD-OVS-M-NEG"
                className="w-full bg-foreground-muted/40 hover:bg-foreground-muted/60 focus:bg-background border border-primary/8 focus:border-primary/20 rounded-xl px-3.5 py-3 text-sm text-primary font-mono font-medium outline-none transition-all"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-primary/65 uppercase tracking-widest block mb-1">
                Estado de Venta
              </label>
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, isActive: !prev.isActive }))}
                className={`flex items-center justify-center gap-2 w-full border rounded-xl py-2.5 px-3.5 text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer ${formData.isActive
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-foreground-muted/40 border-primary/8 text-primary/60'
                  }`}
              >
                {formData.isActive ? (
                  <>
                    <EyeIcon size={16} weight="bold" /> Activo
                  </>
                ) : (
                  <>
                    <EyeSlashIcon size={16} weight="bold" /> Inactivo
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-primary/65 uppercase tracking-widest block mb-1">
                Color
              </label>
              <input
                type="text"
                name="color"
                value={formData.color}
                onChange={handleChange}
                placeholder="Negro"
                className="w-full bg-foreground-muted/40 hover:bg-foreground-muted/60 focus:bg-background border border-primary/8 focus:border-primary/20 rounded-xl px-3.5 py-3 text-sm text-primary font-medium outline-none transition-all"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-primary/65 uppercase tracking-widest block mb-1">
                Talla
              </label>
              <input
                type="text"
                name="size"
                value={formData.size}
                onChange={handleChange}
                placeholder="M"
                className="w-full bg-foreground-muted/40 hover:bg-foreground-muted/60 focus:bg-background border border-primary/8 focus:border-primary/20 rounded-xl px-3.5 py-3 text-sm text-primary font-medium uppercase outline-none transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1 col-span-1">
              <label className="text-xs font-bold text-primary/65 uppercase tracking-widest block mb-1">
                Precio *
              </label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="0"
                min="0"
                step="0.01"
                className="w-full bg-foreground-muted/40 hover:bg-foreground-muted/60 focus:bg-background border border-primary/8 focus:border-primary/20 rounded-xl px-3 py-2 text-xs text-primary font-medium outline-none transition-all"
              />
            </div>

            <div className="space-y-1 col-span-1">
              <label className="text-xs font-bold text-primary/65 uppercase tracking-widest block mb-1">
                Costo
              </label>
              <input
                type="number"
                name="cost"
                value={formData.cost}
                onChange={handleChange}
                placeholder="0"
                step="0.01"
                className="w-full bg-foreground-muted/40 hover:bg-foreground-muted/60 focus:bg-background border border-primary/8 focus:border-primary/20 rounded-xl px-3 py-2 text-xs text-primary font-medium outline-none transition-all"
              />
            </div>

            <div className="space-y-1 col-span-1">
              <label className="text-xs font-bold text-primary/65 uppercase tracking-widest block mb-1">
                Inventario
              </label>
              <input
                type="number"
                name="stock"
                value={formData.stock}
                onChange={handleChange}
                placeholder="0"
                className="w-full bg-foreground-muted/40 hover:bg-foreground-muted/60 focus:bg-background border border-primary/8 focus:border-primary/20 rounded-xl px-3 py-2 text-xs text-primary font-medium outline-none transition-all"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-primary/65 uppercase tracking-widest block mb-1">
              Imagen de la Variante
            </label>

            {formData.image ? (
              <div className="relative group w-full aspect-video rounded-2xl overflow-hidden border border-primary/10 bg-foreground-muted/20 p-2 flex items-center justify-center">
                <Image
                  src={formData.image}
                  alt="Vista previa de variante"
                  className="max-h-full max-w-full object-contain rounded-xl"
                  width={600}
                  height={600}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />

                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <CldUploadWidget
                    uploadPreset="clothing_upload"
                    onSuccess={(result: any) => {
                      if (result.info && typeof result.info === 'object' && 'secure_url' in result.info) {
                        setFormData(prev => ({ ...prev, image: result.info.secure_url as string }));
                      }
                    }}
                  >
                    {({ open }) => (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => open()}
                      >
                        Cambiar
                      </Button>
                    )}
                  </CldUploadWidget>
                </div>
              </div>
            ) : (
              <CldUploadWidget
                uploadPreset="clothing_upload"
                onSuccess={(result: any) => {
                  if (result.info && typeof result.info === 'object' && 'secure_url' in result.info) {
                    setFormData(prev => ({ ...prev, image: result.info.secure_url as string }));
                  }
                }}
              >
                {({ open }) => (
                  <div
                    onClick={() => open()}
                    className="w-full border-2 border-dashed border-primary/15 hover:border-primary/30 bg-foreground-muted/20 hover:bg-foreground-muted/40 rounded-2xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-primary/5 group-hover:bg-primary/10 text-primary flex items-center justify-center transition-colors">
                      <UploadSimpleIcon size={20} />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-bold text-primary">Subir imagen de la variante</p>
                      <p className="text-xs font-medium text-primary/50 mt-1">
                        Selecciona un archivo
                      </p>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLocalFileChange}
                      className="hidden"
                      id="variant-file-input"
                    />
                  </div>
                )}
              </CldUploadWidget>
            )}
          </div>
        </form>

        <div className="p-4 sm:p-5 border-t border-primary/5 bg-background-card flex items-center justify-end gap-3">
          {variant && onDelete && (
            <Button
              type="button"
              onClick={handleDeleteClick}
              disabled={isSaving}
              variant="secondary"
            >
              Eliminar
            </Button>
          )}

          <Button
            type="button"
            onClick={handleSubmit}
            disabled={isSaving}
          >
            {isSaving ? (
              <>
                <SpinnerGapIcon size={16} className="animate-spin" />
                Guardando...
              </>
            ) : (
              <>
                Guardar Variante
              </>
            )}
          </Button>
        </div>
      </aside>
    </>
  );

  return createPortal(drawerContent, document.body);
}
