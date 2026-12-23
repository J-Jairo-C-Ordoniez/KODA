import {
  STORE_GENDERS,
  STORE_SORT_OPTIONS,
  type StoreGender,
  type StoreSortOption,
} from '@/backend/aggregation/storefront/types';

export interface NormalizedStoreFilters {
  category: string;
  gender: StoreGender | '';
  colors: string[];
  sizes: string[];
  search: string;
  sort: StoreSortOption;
  page: number;
  limit: number;
}

export const DEFAULT_STORE_FILTERS: NormalizedStoreFilters = {
  category: '',
  gender: '',
  colors: [],
  sizes: [],
  search: '',
  sort: 'popular',
  page: 1,
  limit: 12,
};

const VALID_GENDERS = new Set<StoreGender>(STORE_GENDERS);
const VALID_SORTS = new Set<StoreSortOption>(STORE_SORT_OPTIONS);

function parseList(raw: string | null): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

const MAX_STORE_PAGE = 1_000;

function parsePage(raw: string | null): number {
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return DEFAULT_STORE_FILTERS.page;
  return Math.min(MAX_STORE_PAGE, Math.max(1, Math.floor(parsed)));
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
    page: parsePage(searchParams.get('page')),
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

export function hasActiveStoreFilters(filters: NormalizedStoreFilters): boolean {
  return Boolean(
    filters.category ||
      filters.gender ||
      filters.search ||
      filters.colors.length > 0 ||
      filters.sizes.length > 0
  );
}

export function hasCustomStoreSort(filters: NormalizedStoreFilters): boolean {
  return filters.sort !== DEFAULT_STORE_FILTERS.sort;
}

export function hasStoreNavigationContext(filters: NormalizedStoreFilters): boolean {
  return hasActiveStoreFilters(filters) || filters.page > DEFAULT_STORE_FILTERS.page;
}

export function countActiveStoreFilters(filters: NormalizedStoreFilters): number {
  let count = 0;
  if (filters.category) count += 1;
  if (filters.gender) count += 1;
  count += filters.colors.length;
  count += filters.sizes.length;
  if (filters.search) count += 1;
  if (filters.sort !== DEFAULT_STORE_FILTERS.sort) count += 1;
  return count;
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
