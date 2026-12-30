export const BUSINESS_TIMEZONE = 'America/Bogota';
const BOGOTA_OFFSET_MS = 5 * 60 * 60 * 1000;

export type FinancePeriod = 'current_month' | 'last_30_days' | 'previous_month';
export type SalesHistoryPeriod = 'today' | 'last_7_days' | 'current_month';

export interface DateBounds {
  start: Date;
  end: Date;
  label: string;
}

function getBogotaDateParts(reference: Date = new Date()) {
  const shifted = new Date(reference.getTime() - BOGOTA_OFFSET_MS);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth(),
    day: shifted.getUTCDate(),
  };
}

function bogotaMidnightUtc(year: number, month: number, day: number): Date {
  return new Date(Date.UTC(year, month, day, 5, 0, 0, 0));
}

function bogotaEndOfDayUtc(year: number, month: number, day: number): Date {
  return new Date(Date.UTC(year, month, day + 1, 5, 0, 0, 0) - 1);
}

export function formatBogotaDateKey(date: Date): string {
  const { year, month, day } = getBogotaDateParts(date);
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function getBogotaDayBounds(reference: Date = new Date()): DateBounds & { dateKey: string } {
  const { year, month, day } = getBogotaDateParts(reference);
  return {
    start: bogotaMidnightUtc(year, month, day),
    end: bogotaEndOfDayUtc(year, month, day),
    dateKey: formatBogotaDateKey(reference),
    label: 'Hoy',
  };
}

export function getBogotaTrendRange(days: 7 | 30, reference: Date = new Date()): {
  start: Date;
  end: Date;
  dateKeys: string[];
} {
  const { year, month, day } = getBogotaDateParts(reference);
  const start = bogotaMidnightUtc(year, month, day - (days - 1));
  const end = bogotaEndOfDayUtc(year, month, day);

  const dateKeys: string[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(year, month, day - i, 12, 0, 0, 0));
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(d.getUTCDate()).padStart(2, '0');
    dateKeys.push(`${y}-${m}-${dd}`);
  }

  return { start, end, dateKeys };
}

export function getBogotaPeriodBounds(
  period: FinancePeriod = 'current_month',
  reference: Date = new Date()
): DateBounds {
  const { year, month, day } = getBogotaDateParts(reference);

  switch (period) {
    case 'last_30_days':
      return {
        start: bogotaMidnightUtc(year, month, day - 29),
        end: bogotaEndOfDayUtc(year, month, day),
        label: 'Últimos 30 días',
      };

    case 'previous_month': {
      const prevStart = bogotaMidnightUtc(year, month - 1, 1);
      // Day 0 of current month is the last day of previous month
      const prevEnd = bogotaEndOfDayUtc(year, month, 0);
      return {
        start: prevStart,
        end: prevEnd,
        label: 'Mes pasado',
      };
    }

    case 'current_month':
    default:
      return {
        start: bogotaMidnightUtc(year, month, 1),
        end: bogotaEndOfDayUtc(year, month, day),
        label: 'Este mes',
      };
  }
}

export function getBogotaSalesHistoryBounds(
  period: SalesHistoryPeriod = 'today',
  reference: Date = new Date()
): DateBounds {
  const { year, month, day } = getBogotaDateParts(reference);

  switch (period) {
    case 'last_7_days':
      return {
        start: bogotaMidnightUtc(year, month, day - 6),
        end: bogotaEndOfDayUtc(year, month, day),
        label: 'Última semana',
      };

    case 'current_month':
      return {
        start: bogotaMidnightUtc(year, month, 1),
        end: bogotaEndOfDayUtc(year, month, day),
        label: 'Este mes',
      };

    case 'today':
    default:
      return {
        start: bogotaMidnightUtc(year, month, day),
        end: bogotaEndOfDayUtc(year, month, day),
        label: 'Hoy',
      };
  }
}
