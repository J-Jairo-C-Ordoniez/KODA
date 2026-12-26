'use client';

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { formatCurrency } from '@/lib/formatters';
import { TrendPoint } from '@/features/dashboard/business/api/dashboard.api';

interface SalesChartProps {
  data: TrendPoint[];
}

export default function SalesChart({ data }: SalesChartProps) {
  const chartData = data.map((item) => ({
    ...item,
    displayDate: item.date.split('-').slice(1).join('/'),
  }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 10, right: 8, left: -6, bottom: 0 }}>
          <defs>
            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4c83df" stopOpacity={0.2} />
              <stop offset="100%" stopColor="#4c83df" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="rgba(9,9,11,0.08)"
          />
          <XAxis
            dataKey="displayDate"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: '#09090B', fontWeight: 500 }}
            minTickGap={24}
            dy={8}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: '#09090B', fontWeight: 500 }}
            tickFormatter={(value: number) =>
              value >= 1000 ? `${Math.round(value / 1000)}k` : `${value}`
            }
          />
          <Tooltip
            cursor={{ stroke: 'rgba(76,131,223,0.28)', strokeWidth: 1, strokeDasharray: '4 4' }}
            contentStyle={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              border: '1px solid rgba(9,9,11,0.08)',
              boxShadow: '0 12px 32px rgba(9,9,11,0.10)',
              padding: '10px 14px',
              fontSize: '13px',
            }}
            formatter={(value, _name, item) => {
              const numeric = Number(value ?? 0);
              const orders = (item?.payload as { orders?: number } | undefined)?.orders ?? 0;
              return [
                `${formatCurrency(numeric)} · ${orders} ${orders === 1 ? 'venta' : 'ventas'}`,
                '',
              ];
            }}
            separator=""
            labelStyle={{
              color: 'rgba(9,9,11,0.55)',
              fontSize: '12px',
              fontWeight: 500,
              marginBottom: '4px',
            }}
            itemStyle={{
              color: '#09090B',
              fontWeight: 600,
              fontVariantNumeric: 'tabular-nums',
            }}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#4c83df"
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#colorRevenue)"
            activeDot={{ r: 5, fill: '#4c83df', stroke: '#ffffff', strokeWidth: 2 }}
            animationDuration={900}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
