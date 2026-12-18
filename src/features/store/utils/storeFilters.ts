import type { StoreGender, StoreSortOption } from '@/backend/aggregation/storefront/types';
import { DEFAULT_STORE_FILTERS, type NormalizedStoreFilters } from '@/store/useStorefrontStore';

const VALID_GENDERS = new Set<StoreGender>(['hombre', 'mujer', 'mixto']);
const VALID_SORTS = new Set<StoreSortOption>(['popular', 'newest', 'price_asc', 'price_desc']);

function parseList(raw: string | null): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function parseFiltersFromSearchParams(searchParams: URLSearchParams): NormalizedStoreFilters {
  const rawGender = searchParams.get('gender')?.trim().toLowerCase() ?? '';
  const rawSort = searchParams.get('sort')?.trim() ?? 'popular';

  return {
    category: searchParams.get('category')?.trim() ?? '',
    gender: VALID_GENDERS.has(rawGender as StoreGender) ? (rawGender as StoreGender) : '',
    colors: parseList(searchParams.get('color')),
    sizes: parseList(searchParams.get('size')),
    search: searchParams.get('search')?.trim() ?? '',
    sort: VALID_SORTS.has(rawSort as StoreSortOption) ? (rawSort as StoreSortOption) : 'popular',
    page: Math.max(1, Number(searchParams.get('page')) || 1),
    limit: DEFAULT_STORE_FILTERS.limit,
  };
}

export function buildUrlParamsFromFilters(filters: NormalizedStoreFilters): URLSearchParams {
  const params = new URLSearchParams();

  if (filters.category) params.set('category', filters.category);
  if (filters.gender) params.set('gender', filters.gender);
  if (filters.colors.length > 0) params.set('color', filters.colors.join(','));
  if (filters.sizes.length > 0) params.set('size', filters.sizes.join(','));
  if (filters.search) params.set('search', filters.search);
  if (filters.sort && filters.sort !== 'popular') params.set('sort', filters.sort);
  if (filters.page > 1) params.set('page', String(filters.page));

  return params;
}

export function toURLSearchParams(
  raw: Record<string, string | string[] | undefined>
): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === 'string') {
      params.set(key, value);
    } else if (Array.isArray(value)) {
      for (const entry of value) {
        if (typeof entry === 'string') params.append(key, entry);
      }
    }
  }
  return params;
}
