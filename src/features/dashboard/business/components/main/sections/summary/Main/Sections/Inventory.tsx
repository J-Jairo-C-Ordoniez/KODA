'use client';

import { useState } from 'react';
import {
  WarningCircleIcon,
  ChartLineUpIcon,
  ClockIcon,
  TShirtIcon,
  StarIcon,
  TagIcon,
} from '@phosphor-icons/react';
import useTabStats from '@/features/dashboard/business/hooks/useTabStats';
import { formatCurrency } from '@/lib/formatters';
import {
  InventoryPeriod,
  InventoryStats,
} from '@/features/dashboard/business/api/dashboard.api';

import Loader from '@/shared/components/Loader';
import Error from '@/shared/components/Error';
import KPIs from '@/features/dashboard/business/components/main/sections/summary/Main/ui/KPIs';
import SummarySectionHeader from '@/features/dashboard/business/components/main/sections/summary/Main/ui/SummarySectionHeader';
import {
  InventoryListCard,
  InventoryListItem,
} from '@/features/dashboard/business/components/main/sections/summary/Main/ui/InventoryListCard';

interface InventoryProps {
  activeTab: string;
}

const PERIOD_OPTIONS: Array<{ value: InventoryPeriod; label: string }> = [
  { value: 'last_30_days', label: '30 días' },
  { value: 'previous_month', label: 'Mes pasado' },
  { value: 'all_time', label: 'Todo' },
];

export default function Inventory({ activeTab }: InventoryProps) {
  const [period, setPeriod] = useState<InventoryPeriod>('last_30_days');
  const { data, isLoading, error } = useTabStats<InventoryStats>(activeTab, {
    inventoryPeriod: period,
  });

  const topCategoriesItems: InventoryListItem[] = data
    ? data.topCategories.map((cat) => ({
        id: cat.categoryId,
        title: cat.name,
        subtitle: `Vendido: ${formatCurrency(cat.totalRevenue)}`,
        badgeText: `${cat.totalSold} ${cat.totalSold === 1 ? 'prenda' : 'prendas'}`,
        badgeStyles: 'text-emerald-600',
      }))
    : [];

  const topSalesItems: InventoryListItem[] = data
    ? data.topSales.map((item) => ({
        id: item.variantId,
        title: `${item.productName} · ${item.size} · ${item.color}`,
        subtitle: `En stock: ${item.stock} · ${formatCurrency(item.totalRevenue)}`,
        badgeText: `${item.totalSold} vendidas`,
        badgeStyles: 'text-emerald-600',
      }))
    : [];

  const restockItems: InventoryListItem[] = data
    ? data.outOfStockItems.map((item) => ({
        id: item.variantId,
        title: `${item.productName} · ${item.size} · ${item.color}`,
        subtitle: `SKU: ${item.sku}`,
        badgeText: item.stock === 0 ? 'Agotado' : `Queda${item.stock === 1 ? '' : 'n'} ${item.stock}`,
        badgeStyles: item.stock === 0 ? 'text-red-600' : 'text-amber-600',
      }))
    : [];

  const slowMovingItems: InventoryListItem[] = data
    ? data.stagnantItems.map((item) => {
        const restockHint =
          typeof item.daysSinceStockUpdate === 'number' && item.daysSinceStockUpdate < 7
            ? ' · Stock editado hace poco'
            : '';
        return {
          id: item.variantId,
          title: `${item.productName} · ${item.size} · ${item.color}`,
          subtitle: `${item.stock} uds. · ${formatCurrency(item.immobilizedCapital)} quieto${restockHint}`,
          badgeText: `${item.daysWithoutSale} días sin salir`,
          badgeStyles: 'text-amber-600',
        };
      })
    : [];

  return (
    <section className="flex min-h-[calc(100svh-7rem)] flex-col gap-5 animate-in fade-in duration-500 md:min-h-[calc(100svh-4rem)]">
      <SummarySectionHeader
        title="Cada prenda,"
        highlight="a tiempo."
      />

      {isLoading && <Loader />}
      {error && <Error message={error} />}

      {data && (
        <>
          <div className="grid grid-cols-1 @2xl:grid-cols-2 gap-4">
            <KPIs
              title="Prendas listas"
              value={data.metrics.totalPhysicalItems}
              icon={TShirtIcon}
              accentColorClassName="text-editorial-blue"
              badge={{ text: `${data.metrics.activeVariantsCount} referencias` }}
              actionHref="/dashboard/business/products"
              actionLabel="Ir a Productos"
              footer={
                <p>
                  <span className="font-semibold text-primary tabular-nums">
                    {data.metrics.activeVariantsCount}
                  </span>{' '}
                  referencias listas para vender.
                </p>
              }
            />

            <KPIs
              title="Capital en bodega"
              value={formatCurrency(data.metrics.totalInvestedCapital)}
              icon={ChartLineUpIcon}
              accentColorClassName="text-emerald-600"
              badge={{ text: 'A costo' }}
              actionHref="/dashboard/business/products"
              actionLabel="Ir a Productos"
              footer={<p>Invertido en tu inventario actual.</p>}
            />
          </div>

          <InventoryListCard
            title="Urgente por reponer."
            titleClassName={
              data.metrics.zeroStockCount > 0
                ? 'text-red-600'
                : data.metrics.criticalStockItems > 0
                  ? 'text-amber-600'
                  : 'text-emerald-600'
            }
            description="Tallas y colores agotados o con 2 o menos unidades."
            badge={
              data.metrics.criticalStockItems > 0
                ? {
                    text: `${data.metrics.zeroStockCount} agotadas · ${data.metrics.lowStockCount} bajas`,
                    className:
                      data.metrics.zeroStockCount > 0 ? 'text-red-600' : 'text-amber-600',
                  }
                : { text: 'Stock saludable', className: 'text-emerald-600' }
            }
            icon={
              <WarningCircleIcon
                size={28}
                weight="regular"
                className={
                  data.metrics.zeroStockCount > 0
                    ? 'text-red-600'
                    : data.metrics.criticalStockItems > 0
                      ? 'text-amber-600'
                      : 'text-emerald-600'
                }
              />
            }
            items={restockItems}
            emptyMessage="Todo en orden: no tienes tallas por debajo del mínimo."
            actionLink={{
              href: '/dashboard/business/products',
              label: 'Ir a reponer en Productos',
            }}
          />

          <div className="grid grid-cols-1 @4xl:grid-cols-2 gap-4">
            <InventoryListCard
              title="Categorías que más venden."
              titleClassName="text-editorial-blue"
              description={`Lo que mejor rotó (${data.periodLabel}).`}
              icon={<TagIcon size={28} weight="regular" className="text-editorial-blue" />}
              items={topCategoriesItems}
              emptyMessage="Aún no hay ventas por categoría en este período."
            />

            <InventoryListCard
              title="Prendas más vendidas."
              titleClassName="text-emerald-600"
              description={`Favoritas por talla y color (${data.periodLabel}).`}
              icon={<StarIcon size={28} weight="regular" className="text-emerald-600" />}
              items={topSalesItems}
              emptyMessage="Aún no hay suficientes ventas para armar tu top."
            />
          </div>

          <InventoryListCard
            title="Prendas sin movimiento."
            titleClassName="text-amber-600"
            description="Mercancía con stock que lleva más de 30 días sin salir."
            icon={<ClockIcon size={28} weight="regular" className="text-amber-600" />}
            items={slowMovingItems}
            emptyMessage="Todo tu inventario ha tenido movimiento reciente."
            actionLink={{
              href: '/dashboard/business/products',
              label: 'Revisar en Productos',
            }}
          />
        </>
      )}

      <nav
        aria-label="Seleccionar período de rotación"
        className="fixed inset-x-0 bottom-[72px] z-30 flex justify-center px-4 pointer-events-none lg:sticky lg:inset-x-auto lg:bottom-6 lg:mt-auto lg:px-0 lg:pt-6"
      >
        <div
          className="pointer-events-auto inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full bg-primary/7 p-1 backdrop-blur-md [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="group"
          aria-label="Período de rotación"
        >
          {PERIOD_OPTIONS.map((option) => {
            const active = period === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => setPeriod(option.value)}
                className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-normal leading-relaxed outline-offset-2 transition-colors focus-visible:outline-2 focus-visible:outline-accent sm:px-5 sm:py-2 sm:text-base cursor-pointer ${
                  active
                    ? 'bg-primary text-background shadow-sm'
                    : 'text-foreground/75 hover:bg-primary/8 hover:text-foreground'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </nav>
    </section>
  );
}
