import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { apiResponse } from '@/backend/utils/apiResponse';
import { handleApiError } from '@/backend/utils/handleApiError';
import policyService from '../services/policy.service';

const updatePolicySchema = z.object({
  policyId: z.number().int().positive(),
  content: z.record(z.string(), z.unknown()),
});

const policyController = {
  async getPublicPolicy(key: string) {
    try {
      const data = await policyService.getPublicPolicy(key);
      return apiResponse.success(data);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async getPolicyByTitle(title: string) {
    try {
      const data = await policyService.getPolicyByTitle(title);
      return apiResponse.success(data);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async getLatestPolicy() {
    try {
      const data = await policyService.getLatestPolicy();
      return apiResponse.success(data);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async updatePolicy(data: unknown) {
    try {
      const parsed = updatePolicySchema.parse(data);
      const updated = await policyService.updatePolicy({
        policyId: parsed.policyId,
        content: parsed.content as Prisma.InputJsonValue,
      });
      return apiResponse.success(updated);
    } catch (error) {
      return handleApiError(error);
    }
  },
};

export default policyController;
