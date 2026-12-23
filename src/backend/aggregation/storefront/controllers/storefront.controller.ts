import { apiResponse } from "@/backend/utils/apiResponse";
import { handleApiError } from "@/backend/utils/handleApiError";
import storefrontService from "../services/storefront.service";
import type { StoreCatalogFilters, StorefrontProfile } from "../types";

const storefrontController = {
  async getStorefront(slug: string) {
    try {
      const profile = await storefrontService.requireActiveStorefront(slug);
      const publicProfile: StorefrontProfile = {
        slug: profile.slug,
        businessName: profile.businessName,
        description: profile.description,
        type: profile.type,
        whatsApp: profile.whatsApp,
        logo: profile.logo,
        socialLinks: profile.socialLinks,
      };
      return apiResponse.success(publicProfile);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async getCatalog(slug: string, filters: StoreCatalogFilters) {
    try {
      const catalog = await storefrontService.getStorefrontCatalog(slug, filters);
      return apiResponse.success(catalog);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async getVariantDetail(slug: string, variantId: string) {
    try {
      const detail = await storefrontService.getStorefrontVariantDetail(slug, variantId);
      return apiResponse.success(detail);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async getHeroSlides(slug: string) {
    try {
      const slides = await storefrontService.getStorefrontHeroSlidesBySlug(slug);
      return apiResponse.success(slides);
    } catch (error) {
      return handleApiError(error);
    }
  },
};

export default storefrontController;
