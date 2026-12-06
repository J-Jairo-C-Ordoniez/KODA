import crypto from "crypto";
import bcrypt from "bcryptjs";
import { CodeType } from "@prisma/client";
import authRepository from "../repositories/auth.repository";
import { emailService } from "@/backend/utils/email.service";
import { ForbiddenError } from "@/backend/utils/appError";

const VERIFY_CODE_TTL_MS = 15 * 60 * 1000;
const PASSWORD_RESET_REQUEST_MESSAGE =
  "Si existe una cuenta asociada a este correo, recibirás instrucciones para recuperar tu contraseña.";
const INVALID_RESET_CODE_MESSAGE =
  "El código ingresado es incorrecto o ha expirado.";

const authService = {
  async registerUser(email: string, password: string, name: string, role: string) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await authRepository.getUserByEmail(normalizedEmail);
    if (user) {
      throw new Error('Ya existe una cuenta asociada a este correo electrónico.');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await authRepository.createUser({
      email: normalizedEmail,
      password: hashedPassword,
      name,
      role: role as string
    });

    return newUser;
  },
  
  async authenticateUser(email: string, password: string) {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      return null;
    }

    const user = await authRepository.getUserWithTenantByEmail(normalizedEmail);
    if (!user) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return null;
    }

    if (!user.isVerified) {
      throw new ForbiddenError("EMAIL_NOT_VERIFIED");
    }

    if (user.role !== "superAdmin" && user.tenant?.status === "suspended") {
      throw new ForbiddenError("TENANT_SUSPENDED");
    }

    return user;
  },

  async createAndSendVerificationCode(userId: string, email: string, name?: string) {
    const code = crypto.randomInt(100000, 1000000).toString();
    const hashedCode = await bcrypt.hash(code, 10);
    const deadLine = new Date(Date.now() + VERIFY_CODE_TTL_MS);

    await authRepository.deleteUserCodesByType(userId, CodeType.verify);
    await authRepository.createCode({
      userId,
      code: hashedCode,
      type: CodeType.verify,
      deadLine,
    });

    await emailService.sendVerificationCode(email, code, name);
  },

  async verifyEmailCode(email: string, code: string) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await authRepository.getUserByEmail(normalizedEmail);
    if (!user) {
      throw new Error("El código ingresado es incorrecto o ha expirado.");
    }

    if (user.isVerified) {
      return { verified: true, alreadyVerified: true };
    }

    const latestCode = await authRepository.getLatestCodeByUserId(user.userId, CodeType.verify);
    if (!latestCode) {
      throw new Error("No encontramos un código activo. Solicita uno nuevo.");
    }

    if (new Date() > new Date(latestCode.deadLine)) {
      throw new Error("El código ha expirado. Solicita uno nuevo.");
    }

    const isValid = await bcrypt.compare(code, latestCode.code);
    if (!isValid) {
      throw new Error("El código ingresado es incorrecto.");
    }

    await authRepository.verifyUserEmail(user.userId);
    return { verified: true };
  },

  async resendVerificationCode(email: string) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await authRepository.getUserByEmail(normalizedEmail);

    if (!user || user.isVerified) {
      return { sent: true };
    }

    await this.createAndSendVerificationCode(user.userId, user.email, user.name);
    return { sent: true };
  },

  async requestPasswordReset(email: string) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await authRepository.getUserWithTenantByEmail(normalizedEmail);

    if (
      !user ||
      !user.isVerified ||
      (user.role !== "superAdmin" && user.tenant?.status === "suspended")
    ) {
      return { success: true, message: PASSWORD_RESET_REQUEST_MESSAGE };
    }

    const code = crypto.randomInt(100000, 1000000).toString();
    const hashedCode = await bcrypt.hash(code, 10);

    const deadLine = new Date();
    deadLine.setHours(deadLine.getHours() + 1);

    await authRepository.deleteUserCodesByType(user.userId, CodeType.reset);
    await authRepository.createCode({
      userId: user.userId,
      code: hashedCode,
      type: CodeType.reset,
      deadLine,
    });

    await emailService.sendPasswordResetCode(normalizedEmail, code);

    return { success: true, message: PASSWORD_RESET_REQUEST_MESSAGE };
  },

  async verifyResetCode(email: string, code: string) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await authRepository.getUserByEmail(normalizedEmail);
    if (!user || !user.isVerified) {
      throw new Error(INVALID_RESET_CODE_MESSAGE);
    }

    const latestCode = await authRepository.getLatestCodeByUserId(user.userId, CodeType.reset);
    if (!latestCode || new Date() > new Date(latestCode.deadLine)) {
      throw new Error(INVALID_RESET_CODE_MESSAGE);
    }

    const isValid = await bcrypt.compare(code, latestCode.code);
    if (!isValid) {
      throw new Error(INVALID_RESET_CODE_MESSAGE);
    }

    return { success: true, userId: user.userId };
  },

  async resetPassword(email: string, code: string, newPassword: string) {
    const normalizedEmail = email.trim().toLowerCase();
    const verified = await this.verifyResetCode(normalizedEmail, code);

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await authRepository.updateUserPassword(verified.userId, hashedPassword);
    await authRepository.deleteUserCodesByType(verified.userId, CodeType.reset);

    return { success: true, message: "Contraseña actualizada con éxito." };
  }
}

export default authService;