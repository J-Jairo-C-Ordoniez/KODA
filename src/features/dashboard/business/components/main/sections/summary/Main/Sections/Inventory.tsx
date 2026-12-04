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

  return (
    <section className="space-y-6 animate-in fade-in duration-500">
      <SummarySectionHeader
        title="Cómo se mueve tu mercancía"
        description="Descubre qué categorías y prendas se venden más, qué debes reponer y qué lleva tiempo quieto."
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
      />

      {isLoading && <Loader />}
      {error && <Error message={error} />}

      {data && (
        <>
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
            <KPIs
              title="Prendas disponibles"
              value={data.metrics.totalPhysicalItems}
              icon={PackageIcon}
              badge={{ text: `${data.metrics.activeVariantsCount} referencias` }}
              footer={
                <p className="text-sm font-medium text-foreground/60">
                  Unidades físicas listas para vender
                </p>
              }
            />

            <KPIs
              title="Dinero en bodega"
              value={formatCurrency(data.metrics.totalInvestedCapital)}
              icon={ChartLineIcon}
              iconClassName="text-emerald-600"
              badge={{
                text: 'A precio de costo',
                className: 'text-emerald-700 bg-emerald-500/10',
              }}
              footer={
                <p className="text-sm font-medium text-foreground/60">
                  Capital invertido en tu inventario actual
                </p>
              }
            />

            <KPIs
              title="Por reponer (<= 2 uds.)"
              value={data.metrics.criticalStockItems}
              icon={WarningCircleIcon}
              iconClassName={
                data.metrics.criticalStockItems > 0 ? 'text-amber-600' : 'text-emerald-600'
              }
              badge={
                data.metrics.criticalStockItems > 0
                  ? {
                      text: `${data.metrics.zeroStockCount} agotadas · ${data.metrics.lowStockCount} bajas`,
                      className: 'text-amber-700 bg-amber-500/10',
                    }
                  : {
                      text: 'Stock saludable',
                      className: 'text-emerald-700 bg-emerald-500/10',
                    }
              }
              footer={
                <Link
                  href="/dashboard/business/products"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline underline-offset-4"
                >
                  <span>Gestionar stock en Productos</span>
                  <ArrowRightIcon size={14} weight="bold" aria-hidden="true" />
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
        </>
      )}
    </section>
  );
}
