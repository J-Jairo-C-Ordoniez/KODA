'use client';

import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { formatCurrency } from '@/lib/formatters';
import { TrendPoint } from '@/features/dashboard/business/api/dashboard.api';

interface SalesChartProps {
  data: TrendPoint[];
}

function formatShortDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  const date = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  return date.toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
}

export default function SalesChart({ data }: SalesChartProps) {
  const chartData = data.map((item) => ({
    ...item,
    displayDate: formatShortDate(item.date),
  }));

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#09090B" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#09090B" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="rgba(9, 9, 11, 0.08)" />
          <XAxis
            dataKey="displayDate"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: '#737373' }}
            minTickGap={20}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: '#737373' }}
            tickFormatter={(value: number) =>
              value >= 1_000_000
                ? `${(value / 1_000_000).toFixed(1)}M`
                : value >= 1000
                  ? `${Math.round(value / 1000)}k`
                  : `${value}`
            }
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#09090B',
              borderRadius: '16px',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.25)',
              fontSize: '12px',
              fontWeight: '600',
              color: '#FFFFFF',
            }}
            formatter={(value, _name, item) => {
              const numeric = Number(value ?? 0);
              const orders = (item?.payload as { orders?: number } | undefined)?.orders ?? 0;
              return [
                `${formatCurrency(numeric)} (${orders} ${orders === 1 ? 'venta' : 'ventas'})`,
                'Vendido',
              ];
            }}
            labelStyle={{ color: '#A1A1AA', marginBottom: '4px' }}
            itemStyle={{ color: '#FFFFFF' }}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#09090B"
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#colorRevenue)"
            animationDuration={700}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
