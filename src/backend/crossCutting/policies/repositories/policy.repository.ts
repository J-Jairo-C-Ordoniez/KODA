import { Prisma } from '@prisma/client';
import prisma from '@/infrastructure/db/client';

const publicPolicySelect = {
  title: true,
  content: true,
} satisfies Prisma.PolicySelect;

const policyRepository = {
  async getPublicPolicyById(policyId: number) {
    return prisma.policy.findUnique({
      where: { policyId },
      select: publicPolicySelect,
    });
  },

  async getPublicPolicyByTitle(title: string) {
    return prisma.policy.findFirst({
      where: {
        title: {
          contains: title,
          mode: 'insensitive',
        },
      },
      select: publicPolicySelect,
    });
  },

  async getPolicyByTitle(title: string) {
    return prisma.policy.findFirst({
      where: {
        title: {
          contains: title,
          mode: 'insensitive',
        },
      },
    });
  },

  async getLatestPolicy() {
    return prisma.policy.findFirst({
      orderBy: {
        createdAt: 'desc',
      },
    });
  },

  async updatePolicy(data: { policyId: number; content: Prisma.InputJsonValue }) {
    return prisma.policy.update({
      where: {
        policyId: data.policyId,
      },
      data: {
        content: data.content,
      },
    });
  },
};

export default policyRepository;
