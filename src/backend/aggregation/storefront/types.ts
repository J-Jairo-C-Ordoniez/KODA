export type StoreGender = "hombre" | "mujer" | "mixto";
export const STORE_GENDERS = ["hombre", "mujer", "mixto"] as const;

export type StoreSortOption = "popular" | "newest" | "price_asc" | "price_desc";
export const STORE_SORT_OPTIONS = ["popular", "newest", "price_asc", "price_desc"] as const;

export type StoreHeroSlideItem =
  | {
      id: string;
      kind: "image";
      label: string;
      image: {
        src: string;
        alt: string;
      };
    }
  | {
      id: string;
      kind: "text";
      variant: "solid" | "gradient";
      title: string;
    };

export interface StorefrontSocialLinks {
  instagram?: string;
  facebook?: string;
  tiktok?: string;
  website?: string;
  [key: string]: string | undefined;
}

export interface StorefrontProfile {
  slug: string;
  businessName: string;
  description: string | null;
  type: string;
  whatsApp: string;
  logo: string | null;
  socialLinks: StorefrontSocialLinks | null;
}

export interface StorefrontProfileInternal extends StorefrontProfile {
  tenantId: string;
  createdAt: Date;
}

export interface StorefrontAboutCategory {
  categoryId: string;
  name: string;
  count: number;
}

export interface StorefrontAboutImage {
  variantId: string;
  src: string;
  alt: string;
  label: string;
}

export interface StorefrontAboutData {
  memberSinceYear: number;
  productCount: number;
  categoryCount: number;
  featuredBanner: {
    src: string;
    alt: string;
  } | null;
  featuredImages: StorefrontAboutImage[];
  categories: StorefrontAboutCategory[];
}

export interface StoreProductImage {
  imageId: number;
  content: string;
  isPrimary: boolean;
}

export interface StoreProductSummary {
  productId: string;
  name: string;
  description: string;
  gender: StoreGender;
  category: {
    categoryId: string;
    name: string;
  };
}

export interface StoreProductCardItem {
  variantId: string;
  productId: string;
  name: string;
  sku: string;
  color: string;
  size: string;
  price: number;
  stock: number;
  images: StoreProductImage[];
  product: StoreProductSummary;
}

export interface StoreVariantSibling {
  variantId: string;
  name: string;
  sku: string;
  color: string;
  size: string;
  price: number;
  stock: number;
  images: StoreProductImage[];
}

export interface StoreVariantDetail extends StoreVariantSibling {
  product: StoreProductSummary & {
    variants: StoreVariantSibling[];
  };
}

export interface StoreCatalogFilters {
  category?: string;
  gender?: StoreGender | "";
  colors?: string[];
  sizes?: string[];
  recentDays?: number;
  includeFacets?: boolean;
  search?: string;
  sort?: StoreSortOption;
  page?: number;
  limit?: number;
}

export interface StoreCategoryFacet {
  categoryId: string;
  name: string;
  icon: string | null;
  image: string | null;
  count: number;
}

export interface StoreFacetOption {
  value: string;
  label: string;
  count: number;
}

export interface StoreCatalogFacets {
  categories: StoreCategoryFacet[];
  colors: StoreFacetOption[];
  sizes: StoreFacetOption[];
}

export interface StoreCatalogResponse {
  items: StoreProductCardItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  facets: StoreCatalogFacets;
}
