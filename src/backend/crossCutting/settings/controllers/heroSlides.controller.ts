import { apiResponse } from "@/backend/utils/apiResponse";
import { handleApiError } from "@/backend/utils/handleApiError";
import heroSlidesService from "../services/heroSlides.service";

const heroSlidesController = {
  async list(tenantId: string) {
    try {
      const slides = await heroSlidesService.list(tenantId);
      return apiResponse.success(slides);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async createFromJson(tenantId: string, body: unknown) {
    try {
      const slide = await heroSlidesService.createFromJson(tenantId, body);
      return apiResponse.success(slide, 201);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async createFromFormData(tenantId: string, formData: FormData) {
    try {
      const slide = await heroSlidesService.createFromFormData(tenantId, formData);
      return apiResponse.success(slide, 201);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async update(tenantId: string, slideId: string, body: unknown) {
    try {
      const slide = await heroSlidesService.update(tenantId, slideId, body);
      return apiResponse.success(slide);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async remove(tenantId: string, slideId: string) {
    try {
      const removed = await heroSlidesService.remove(tenantId, slideId);
      return apiResponse.success(removed);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async reorder(tenantId: string, body: unknown) {
    try {
      const slides = await heroSlidesService.reorder(tenantId, body);
      return apiResponse.success(slides);
    } catch (error) {
      return handleApiError(error);
    }
  },
};

export default heroSlidesController;
