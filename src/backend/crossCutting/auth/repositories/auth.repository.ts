import prisma from '@/infrastructure/db/client';
import { CodeType } from '@prisma/client';

const authRepository = {
  async getUserByEmail(email: string) {
    return prisma.user.findFirst({
      where: {
        email: {
          equals: email.trim().toLowerCase(),
          mode: "insensitive",
        },
      },
    });
  },

  async getUserWithTenantByEmail(email: string) {
    return prisma.user.findFirst({
      where: {
        email: {
          equals: email.trim().toLowerCase(),
          mode: "insensitive",
        },
      },
      include: { tenant: true },
    });
  },

  async createUser(data: { tenantId?: string; name: string; email: string; password: string; role: string }) {
    return prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: data.password,
        role: data.role as any,
        ...(data.tenantId && { tenantId: data.tenantId }),
      },
      select: {
        userId: true,
        tenantId: true,
        name: true,
        email: true,
        role: true,
        isVerified: true,
      },
    });
  },

  async getUserById(userId: string) {
    return prisma.user.findUnique({
      where: { userId },
    });
  },

  async createCode(data: { userId: string; code: string; type: string; deadLine: Date }) {
    return prisma.code.create({
      data: {
        code: data.code,
        type: data.type as CodeType,
        deadLine: data.deadLine,
        userId: data.userId
      }
    });
  },

  async getLatestCodeByUserId(userId: string, type: string) {
    return prisma.code.findFirst({
      where: { 
        userId,
        type: type as CodeType
      },
      orderBy: { createdAt: 'desc' }
    });
  },

  async updateUserPassword(userId: string, newPassword: string) {
    return prisma.user.update({
      where: { userId },
      data: { password: newPassword }
    });
  },

  async deleteUserCodes(userId: string) {
    return prisma.code.deleteMany({
      where: { userId }
    });
  },

  async deleteUserCodesByType(userId: string, type: CodeType) {
    return prisma.code.deleteMany({
      where: { userId, type }
    });
  },

  async verifyUserEmail(userId: string) {
    return prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { userId },
        data: { isVerified: true }
      });

      await tx.code.deleteMany({
        where: { userId, type: CodeType.verify }
      });
    });
  }
};

export default authRepository;
