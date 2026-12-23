import { BadRequestError } from '@/backend/utils/appError';
import {
  STORE_GENDERS,
  STORE_SORT_OPTIONS,
  type StoreCatalogFilters,
  type StoreGender,
  type StoreSortOption,
} from './types';

const MAX_PAGE = 1_000;
const MAX_FILTER_VALUES = 12;
const MAX_FILTER_VALUE_LENGTH = 40;
const MAX_CATEGORY_LENGTH = 80;
const MAX_SEARCH_LENGTH = 100;
const VALID_GENDERS = new Set<StoreGender>(STORE_GENDERS);
const VALID_SORTS = new Set<StoreSortOption>(STORE_SORT_OPTIONS);

function parseText(value: string | null, maxLength: number, field: string): string | undefined {
  if (!value) return undefined;
  const normalized = value.trim();
  if (!normalized) return undefined;
  if (normalized.length > maxLength) {
    throw new BadRequestError(`${field} supera la longitud permitida`);
  }
  return normalized;
}

function parseList(searchParams: URLSearchParams, key: string): string[] {
  const values = searchParams
    .getAll(key)
    .flatMap((value) => value.split(','))
    .map((value) => value.trim())
    .filter(Boolean);

  if (values.length > MAX_FILTER_VALUES) {
    throw new BadRequestError(`Puedes enviar hasta ${MAX_FILTER_VALUES} valores para ${key}`);
  }
  if (values.some((value) => value.length > MAX_FILTER_VALUE_LENGTH)) {
    throw new BadRequestError(`Un valor de ${key} supera la longitud permitida`);
  }
  return values;
}

function parseInteger(value: string | null, options: { field: string; min: number; max: number; fallback: number }) {
  if (value === null || value.trim() === '') return options.fallback;
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < options.min || parsed > options.max) {
    throw new BadRequestError(`${options.field} debe ser un entero entre ${options.min} y ${options.max}`);
  }
  return parsed;
}

export function parsePublicCatalogFilters(searchParams: URLSearchParams): StoreCatalogFilters {
  const rawGender = searchParams.get('gender')?.trim().toLowerCase();
  if (rawGender && !VALID_GENDERS.has(rawGender as StoreGender)) {
    throw new BadRequestError('El género seleccionado no es válido');
  }

  const rawSort = searchParams.get('sort')?.trim() ?? 'popular';
  if (!VALID_SORTS.has(rawSort as StoreSortOption)) {
    throw new BadRequestError('El ordenamiento seleccionado no es válido');
  }

  const includeFacets = searchParams.get('includeFacets');
  if (includeFacets !== null && includeFacets !== 'false' && includeFacets !== 'true') {
    throw new BadRequestError('includeFacets debe ser true o false');
  }

  const recentDays = searchParams.get('recentDays');

  return {
    category: parseText(searchParams.get('category'), MAX_CATEGORY_LENGTH, 'La categoría'),
    gender: rawGender as StoreGender | undefined,
    colors: parseList(searchParams, 'color'),
    sizes: parseList(searchParams, 'size'),
    recentDays:
      recentDays === null || recentDays.trim() === ''
        ? undefined
        : parseInteger(recentDays, { field: 'recentDays', min: 1, max: 365, fallback: 1 }),
    includeFacets: includeFacets !== 'false',
    search: parseText(searchParams.get('search'), MAX_SEARCH_LENGTH, 'La búsqueda'),
    sort: rawSort as StoreSortOption,
    page: parseInteger(searchParams.get('page'), {
      field: 'page',
      min: 1,
      max: MAX_PAGE,
      fallback: 1,
    }),
    limit: parseInteger(searchParams.get('limit'), {
      field: 'limit',
      min: 1,
      max: 48,
      fallback: 12,
    }),
  };
}
