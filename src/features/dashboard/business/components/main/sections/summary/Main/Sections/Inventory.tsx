'use client';

import Link from 'next/link';
import {
  WarningCircleIcon,
  ChartLineIcon,
  ClockIcon,
  PackageIcon,
  StarIcon,
  TagIcon,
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
import SummarySectionHeader from '@/features/dashboard/business/components/main/sections/summary/Main/ui/SummarySectionHeader';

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
        badgeStyles: 'text-emerald-600 font-semibold text-sm',
      }))
    : [];

  const topSalesItems: InventoryListItem[] = data
    ? data.topSales.map((item) => ({
        id: item.variantId,
        title: `${item.productName} · ${item.size} · ${item.color}`,
        subtitle: `En stock: ${item.stock} uds. · ${formatCurrency(item.totalRevenue)}`,
        badgeText: `${item.totalSold} vendidas`,
        badgeStyles: 'text-emerald-600 font-semibold text-sm',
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
            ? 'text-red-600 font-semibold text-sm'
            : 'text-amber-600 font-semibold text-sm',
      }))
    : [];

  const slowMovingItems: InventoryListItem[] = data
    ? data.stagnantItems.map((item) => ({
        id: item.variantId,
        title: `${item.productName} · ${item.size} · ${item.color}`,
        subtitle: `${item.stock} uds. · ${formatCurrency(item.immobilizedCapital)} quieto`,
        badgeText: `${item.daysWithoutSale} días sin salir`,
        badgeStyles: 'text-amber-600 font-semibold text-sm',
      }))
    : [];

  const inventoryHighlightColor =
    data && data.metrics.zeroStockCount > 0
      ? 'text-[#8B3A3A]'
      : data && data.metrics.criticalStockItems > 0
        ? 'text-amber-600'
        : 'text-[#4c83df]';

  return (
    <section className="space-y-10 sm:space-y-12 animate-in fade-in duration-500">
      <SummarySectionHeader
        title="Tu bodega"
        highlight="en movimiento."
        highlightClassName={inventoryHighlightColor}
        description="Lo más vendido, lo que toca reponer y lo que lleva quieto."
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
      />

      {isLoading && <Loader />}
      {error && <Error message={error} />}

      {data && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 sm:gap-6">
            <KPIs
              tone="blue"
              title="Prendas listas"
              value={data.metrics.totalPhysicalItems}
              icon={PackageIcon}
              badge={{ text: `${data.metrics.activeVariantsCount} referencias` }}
              footer={<p>Unidades físicas para vender.</p>}
            />

            <KPIs
              tone="emerald"
              title="Capital en bodega"
              value={formatCurrency(data.metrics.totalInvestedCapital)}
              icon={ChartLineIcon}
              badge={{ text: 'A costo' }}
              footer={<p>Invertido en tu inventario actual.</p>}
            />

            <KPIs
              tone={
                data.metrics.zeroStockCount > 0
                  ? 'crimson'
                  : data.metrics.criticalStockItems > 0
                    ? 'amber'
                    : 'emerald'
              }
              title="Por reponer"
              value={data.metrics.criticalStockItems}
              icon={WarningCircleIcon}
              valueClassName={
                data.metrics.zeroStockCount > 0
                  ? 'text-[#8B3A3A]'
                  : data.metrics.criticalStockItems > 0
                    ? 'text-amber-700'
                    : 'text-primary'
              }
              badge={{
                text:
                  data.metrics.criticalStockItems > 0
                    ? `${data.metrics.zeroStockCount} agotadas · ${data.metrics.lowStockCount} bajas`
                    : 'Stock sano',
              }}
              footer={
                <Link
                  href="/dashboard/business/products"
                  className="inline-flex items-center gap-2 font-medium text-primary hover:underline underline-offset-4"
                >
                  <span>Ir a Productos</span>
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-background/90 text-primary shadow-xs">
                    <ArrowRightIcon size={13} weight="bold" aria-hidden="true" />
                  </span>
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
              icon={<StarIcon size={24} weight="fill" className="text-emerald-600" />}
              items={topSalesItems}
              emptyMessage="Aún no hay suficientes ventas para calcular tu top."
            />

            <InventoryListCard
              title="Urgente por reponer"
              description="Tallas y colores agotados o con 2 o menos unidades"
              icon={<WarningCircleIcon size={24} weight="fill" className="text-red-500" />}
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
        </div>
      )}
    </section>
  );
}
