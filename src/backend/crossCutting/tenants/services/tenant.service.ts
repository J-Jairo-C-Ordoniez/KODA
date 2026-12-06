import { Prisma } from "@prisma/client";
import tenantRepository from "../repositories/tenant.repository";
import authRepository from "@/backend/crossCutting/auth/repositories/auth.repository";
import authService from "@/backend/crossCutting/auth/services/auth.service";
import { ConflictError } from "@/backend/utils/appError";
import { slugify } from "@/backend/utils/slugify";
import bcrypt from "bcryptjs";
import { RegisterTenantData, RegisterAdminData, UpdateStoreProfileData } from "../repositories/tenant.repository";

export interface RegisterFormData extends Omit<RegisterTenantData, "slug">, RegisterAdminData {}

export interface RegisterBusinessResponseDto {
  requiresVerification: boolean;
  email: string;
  tenantId: string;
  slug: string;
}

const MAX_BASE_SLUG_LENGTH = 42;
const MAX_SLUG_ATTEMPTS = 10;

function buildCandidateSlug(baseSlug: string, attempt: number): string {
  if (attempt === 0) return baseSlug;
  if (attempt < MAX_SLUG_ATTEMPTS - 1) {
    return `${baseSlug}-${attempt + 1}`;
  }
  const shortSuffix = Date.now().toString(36).slice(-6);
  return `${baseSlug.slice(0, MAX_BASE_SLUG_LENGTH)}-${shortSuffix}`;
}

function getUniqueConstraintTarget(error: unknown): string | null {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== "P2002") {
    return null;
  }

  const target = error.meta?.target;
  if (Array.isArray(target)) return target.join(",").toLowerCase();
  if (typeof target === "string") return target.toLowerCase();

  const message = error.message.toLowerCase();
  if (message.includes("email")) return "email";
  if (message.includes("slug")) return "slug";
  return "unknown";
}

const tenantService = {
  async registerBusiness(data: RegisterFormData): Promise<RegisterBusinessResponseDto> {
    const normalizedEmail = data.email.trim().toLowerCase();
    const existingUser = await authRepository.getUserByEmail(normalizedEmail);
    if (existingUser) {
      throw new ConflictError("Ya existe una cuenta registrada con este correo electrónico.");
    }

    const rawSlug = slugify(data.businessName);
    const baseSlug = (rawSlug || "tienda").slice(0, MAX_BASE_SLUG_LENGTH).replace(/-+$/, "") || "tienda";
    const hashedPassword = await bcrypt.hash(data.password, 10);

    const adminData = {
      name: data.name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    };

    for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt++) {
      const slug = buildCandidateSlug(baseSlug, attempt);

      try {
        const created = await tenantRepository.createTenantWithAdmin(
          {
            businessName: data.businessName.trim(),
            type: data.type,
            whatsApp: data.whatsApp,
            slug,
          },
          adminData
        );

        try {
          await authService.createAndSendVerificationCode(
            created.user.userId,
            created.user.email,
            created.user.name
          );
        } catch (mailError) {
          console.error("[REGISTER_VERIFICATION_EMAIL_ERROR]", mailError);
        }

        return {
          requiresVerification: true,
          email: created.user.email,
          tenantId: created.tenant.tenantId,
          slug: created.tenant.slug,
        };
      } catch (error: unknown) {
        const conflictTarget = getUniqueConstraintTarget(error);
        if (conflictTarget?.includes("email")) {
          throw new ConflictError("Ya existe una cuenta registrada con este correo electrónico.");
        }
        if (conflictTarget?.includes("slug")) {
          continue;
        }
        throw error;
      }
    }

    throw new ConflictError("No pudimos generar un identificador único para tu tienda. Intenta de nuevo.");
  },

  async countAllTenants() {
    return tenantRepository.countAllTenants();
  },

  async countActiveTenants() {
    return tenantRepository.countActiveTenants();
  },

  async countSuspendedTenants() {
    return tenantRepository.countSuspendedTenants();
  },

  async getMonthlyIncomes() {
    return tenantRepository.getMonthlyIncomes();
  },

  async getOnboardingHealth() {
    return tenantRepository.getOnboardingHealth();
  },

  async getMonthlyChurnCount() {
    return tenantRepository.getMonthlyChurnCount();
  },

  async getChurnRate() {
    return tenantRepository.getChurnRate();
  },

  async getAllTenants() {
    return tenantRepository.getAllTenants();
  },

  async getTenantsFiltered(search?: string, status?: string) {
    return tenantRepository.getTenantsFiltered(search, status);
  },

  async getTenantBySlug(slug: string) {
    const tenant = await tenantRepository.findBySlug(slug);
    if (!tenant) throw new Error("Negocio no encontrado");
    return tenant;
  },

  async updateTenantStatus(tenantId: string, status: string) {
    return tenantRepository.updateTenantStatus(tenantId, status);
  },

  async getStoreProfile(tenantId: string) {
    const tenant = await tenantRepository.getStoreProfile(tenantId);

    if (!tenant) {
      throw new Error("Información de la tienda no encontrada.");
    }

    return {
      tenantId: tenant.tenantId,
      businessName: tenant.businessName,
      description: tenant.description,
      whatsApp: tenant.whatsApp,
      slug: tenant.slug,
      logo: tenant.aboutUs.length > 0 ? tenant.aboutUs[0].logo : null
    };
  },

  async updateStoreProfile(tenantId: string, data: UpdateStoreProfileData) {
    const currentTenant = await tenantRepository.getStoreProfile(tenantId);

    if (!currentTenant) {
      throw new Error("La tienda no existe.");
    }

    if (data.slug !== currentTenant.slug) {
      const slugExists = await tenantRepository.findBySlug(data.slug);

      if (slugExists) {
        throw new Error("El enlace del catálogo ya está siendo utilizado.");
      }
    }

    return tenantRepository.updateStoreProfile(tenantId, data);
  }
};

export default tenantService;