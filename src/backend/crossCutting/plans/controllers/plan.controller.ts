import { apiResponse } from "@/backend/utils/apiResponse";
import { handleApiError } from "@/backend/utils/handleApiError";
import planService, { PlanData } from "../services/plan.service";

const planController = {
  async getPlans() {
    try {
      const plans = await planService.getPlans();
      return apiResponse.success(plans);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async getPlan(id: string) {
    try {
      const plan = await planService.getPlan(id);
      return apiResponse.success(plan);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async createPlan(data: PlanData) {
    try {
      const plan = await planService.createPlan(data);
      return apiResponse.success(plan, 201);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async updatePlan(id: string, data: Partial<PlanData>) {
    try {
      const plan = await planService.updatePlan(id, data);
      return apiResponse.success(plan);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async deletePlan(id: string) {
    try {
      await planService.deletePlan(id);
      return apiResponse.success({ message: "Plan eliminado correctamente" });
    } catch (error) {
      return handleApiError(error);
    }
  },
};

export default planController;
