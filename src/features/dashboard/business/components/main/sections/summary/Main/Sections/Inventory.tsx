'use client';

import Link from 'next/link';
import {
  WarningCircleIcon,
  ChartLineIcon,
  ClockIcon,
  PackageIcon,
  StarIcon,
  TagIcon,
  ArrowClockwiseIcon,
  ArrowRightIcon,
} from '@phosphor-icons/react';
import useTabStats from '@/features/dashboard/business/hooks/useTabStats';
import { formatCurrency } from '@/lib/formatters';
import { InventoryStats } from '@/features/dashboard/business/api/dashboard.api';

import Loader from '@/shared/components/Loader';
import Error from '@/shared/components/Error';
import KPIs from '@/features/dashboard/business/components/main/sections/summary/Main/ui/KPIs';
import {
  InventoryListCard,
  InventoryListItem,
} from '@/features/dashboard/business/components/main/sections/summary/Main/ui/InventoryListCard';

interface InventoryProps {
  activeTab: string;
  onRefreshSidebar?: () => void;
}

export default function Inventory({ activeTab, onRefreshSidebar }: InventoryProps) {
  const { data, isLoading, isRefreshing, error, refresh } = useTabStats<InventoryStats>(activeTab);

  const handleRefresh = () => {
    void refresh();
    onRefreshSidebar?.();
  };

  const topCategoriesItems: InventoryListItem[] = data
    ? data.topCategories.map((cat) => ({
        id: cat.categoryId,
        title: cat.name,
        subtitle: `Total vendido: ${formatCurrency(cat.totalRevenue)}`,
        badgeText: `${cat.totalSold} ${cat.totalSold === 1 ? 'prenda' : 'prendas'}`,
        badgeStyles: 'text-green-600 font-medium text-sm',
      }))
    : [];

  const topSalesItems: InventoryListItem[] = data
    ? data.topSales.map((item) => ({
        id: item.variantId,
        title: `${item.productName} · ${item.size} · ${item.color}`,
        subtitle: `En stock: ${item.stock} uds. · ${formatCurrency(item.totalRevenue)}`,
        badgeText: `${item.totalSold} vendidas`,
        badgeStyles: 'text-green-600 font-medium text-sm',
      }))
    : [];

  const restockItems: InventoryListItem[] = data
    ? data.outOfStockItems.map((item) => ({
        id: item.variantId,
        title: `${item.productName} · ${item.size} · ${item.color}`,
        subtitle: `SKU: ${item.sku}`,
        badgeText: item.stock === 0 ? 'Agotado' : `Queda${item.stock === 1 ? '' : 'n'} ${item.stock}`,
        badgeStyles:
          item.stock === 0
            ? 'text-red-600 font-medium text-sm'
            : 'text-amber-600 font-medium text-sm',
      }))
    : [];

  const slowMovingItems: InventoryListItem[] = data
    ? data.stagnantItems.map((item) => ({
        id: item.variantId,
        title: `${item.productName} · ${item.size} · ${item.color}`,
        subtitle: `${item.stock} uds. · ${formatCurrency(item.immobilizedCapital)} quieto`,
        badgeText: `${item.daysWithoutSale} días sin salir`,
        badgeStyles: 'text-amber-600 font-medium text-sm',
      }))
    : [];

  return (
    <section className="space-y-5 animate-in fade-in duration-500">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl tracking-tight leading-tight font-bold">
            Rendimiento de Inventario
          </h2>
          <p className="text-base sm:text-lg md:text-xl font-normal leading-relaxed text-foreground/75">
            Lo más vendido, lo que toca reponer y lo que lleva quieto.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="inline-flex items-center gap-2 self-start sm:self-auto rounded-full border border-primary/10 bg-background/80 px-3.5 py-2 text-sm font-medium text-primary/80 hover:bg-primary/5 hover:text-primary transition-colors cursor-pointer disabled:opacity-50"
          title="Actualizar datos"
        >
          <ArrowClockwiseIcon
            size={16}
            weight="bold"
            className={isRefreshing ? 'animate-spin' : ''}
            aria-hidden="true"
          />
          <span>{isRefreshing ? 'Actualizando...' : 'Actualizar'}</span>
        </button>
      </header>

      {isLoading && <Loader />}
      {error && <Error message={error} />}

      {data && (
        <>
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
            <KPIs
              title="Prendas listas"
              value={data.metrics.totalPhysicalItems}
              icon={PackageIcon}
              badge={{ text: `${data.metrics.activeVariantsCount} referencias` }}
              footer={
                <p className="text-sm font-medium leading-relaxed text-foreground/50">
                  Unidades físicas para vender.
                </p>
              }
            />

            <KPIs
              title="Capital en bodega"
              value={formatCurrency(data.metrics.totalInvestedCapital)}
              icon={ChartLineIcon}
              iconClassName="text-green-600"
              badge={{ text: 'A costo', className: 'text-green-600' }}
              footer={
                <p className="text-sm font-medium leading-relaxed text-foreground/50">
                  Invertido en tu inventario actual.
                </p>
              }
            />

            <KPIs
              title="Por reponer"
              value={data.metrics.criticalStockItems}
              icon={WarningCircleIcon}
              iconClassName={
                data.metrics.zeroStockCount > 0
                  ? 'text-red-600'
                  : data.metrics.criticalStockItems > 0
                    ? 'text-amber-600'
                    : 'text-green-600'
              }
              valueClassName={
                data.metrics.zeroStockCount > 0
                  ? 'text-red-600'
                  : data.metrics.criticalStockItems > 0
                    ? 'text-amber-600'
                    : 'text-primary'
              }
              badge={
                data.metrics.criticalStockItems > 0
                  ? {
                      text: `${data.metrics.zeroStockCount} agotadas · ${data.metrics.lowStockCount} bajas`,
                      className:
                        data.metrics.zeroStockCount > 0 ? 'text-red-600' : 'text-amber-600',
                    }
                  : { text: 'Stock saludable', className: 'text-green-600' }
              }
              footer={
                <Link
                  href="/dashboard/business/products"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline underline-offset-4"
                >
                  <span>Ir a Productos</span>
                  <ArrowRightIcon size={13} weight="bold" aria-hidden="true" />
                </Link>
              }
            />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <InventoryListCard
              title="Categorías que más venden"
              description="Las líneas que mejor rotan en tu tienda"
              icon={<TagIcon size={24} weight="fill" className="text-primary" />}
              items={topCategoriesItems}
              emptyMessage="Aún no hay ventas registradas por categoría."
            />

            <InventoryListCard
              title="Prendas más vendidas"
              description="Referencias favoritas por talla y color"
              icon={<StarIcon size={24} weight="fill" className="text-green-600" />}
              items={topSalesItems}
              emptyMessage="Aún no hay suficientes ventas para calcular tu top."
            />

            <InventoryListCard
              title="Urgente por reponer"
              description="Tallas y colores agotados o con 2 o menos unidades"
              icon={<WarningCircleIcon size={24} weight="fill" className="text-red-600" />}
              items={restockItems}
              emptyMessage="¡Todo en orden! No tienes tallas ni colores por debajo del mínimo."
              actionLink={{
                href: '/dashboard/business/products',
                label: 'Ir a reponer en Productos',
              }}
            />

            <InventoryListCard
              title="Prendas sin movimiento (+30 días)"
              description="Mercancía con stock que lleva más de un mes sin venderse"
              icon={<ClockIcon size={24} weight="fill" className="text-amber-600" />}
              items={slowMovingItems}
              emptyMessage="¡Excelente! Todo tu inventario ha tenido movimiento reciente."
            />
          </div>
        </>
      )}
    </section>
  );
}
