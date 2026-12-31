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

  async getUserById(userId: string) {
    return prisma.user.findUnique({
      where: { userId },
    });
  },

  async getUserTokenVersion(userId: string) {
    return prisma.user.findUnique({
      where: { userId },
      select: {
        tokenVersion: true,
        tenant: {
          select: { status: true },
        },
      },
    });
  },

  async replaceCode(data: { userId: string; code: string; type: CodeType; deadLine: Date }) {
    return prisma.$transaction(async (tx) => {
      await tx.code.deleteMany({
        where: { userId: data.userId, type: data.type },
      });

      return tx.code.create({
        data: {
          code: data.code,
          type: data.type,
          deadLine: data.deadLine,
          userId: data.userId,
        },
      });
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

  async consumeResetCodeAndUpdatePassword(
    userId: string,
    codeId: number,
    newPassword: string
  ): Promise<boolean> {
    return prisma.$transaction(async (tx) => {
      const consumed = await tx.code.deleteMany({
        where: {
          codeId,
          userId,
          type: CodeType.reset,
          deadLine: { gt: new Date() },
        },
      });

      if (consumed.count !== 1) {
        return false;
      }

      await tx.user.update({
        where: { userId },
        data: {
          password: newPassword,
          tokenVersion: { increment: 1 },
        },
      });

      await tx.code.deleteMany({
        where: { userId, type: CodeType.reset },
      });

      return true;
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
