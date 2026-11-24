const CURRENCY_FORMATTER = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const PERCENTAGE_FORMATTER = new Intl.NumberFormat('es-CO', {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const NUMBER_FORMATTER = new Intl.NumberFormat('es-CO');

export const formatCurrency = (value: number | undefined | null): string => {
  if (value === undefined || value === null) return '$ 0';
  return CURRENCY_FORMATTER.format(value);
};

export const formatPercentage = (value: number | undefined | null): string => {
  if (value === undefined || value === null) return '0%';
  return `${value}%`;
};

export const formatNumber = (value: number | undefined | null): string => {
  if (value === undefined || value === null) return '0';
  return NUMBER_FORMATTER.format(value);
};

export const dateFormatter = (date: Date): string => {
  return date.toLocaleDateString('es-CO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export type PlanInterval =
  | 'mes'
  | 'mensual'
  | 'month'
  | 'monthly'
  | 'anual'
  | 'año'
  | 'year'
  | 'yearly'
  | 'semanal'
  | 'week'
  | 'weekly'
  | (string & {});

export const formatPlanInterval = (interval?: string | null): string => {
  if (!interval) return '/mes';
  const clean = interval.toLowerCase().trim().replace(/^\//, '');
  switch (clean) {
    case 'month':
    case 'monthly':
    case 'mes':
    case 'mensual':
      return '/mes';
    case 'year':
    case 'yearly':
    case 'anual':
    case 'año':
      return '/año';
    case 'week':
    case 'weekly':
    case 'semanal':
      return '/semana';
    default:
      return `/${clean}`;
  }
};
