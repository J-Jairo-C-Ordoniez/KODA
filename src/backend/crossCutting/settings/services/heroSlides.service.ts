import { v2 as cloudinary } from "cloudinary";
import { z } from "zod";
import { AppError, NotFoundError } from "@/backend/utils/appError";
import heroSlidesRepository from "../repositories/heroSlides.repository";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_SLIDES_PER_TENANT = 12;

const createImageSlideSchema = z.object({
  kind: z.literal("image"),
  label: z.string().trim().min(1).max(80).optional(),
  imageUrl: z.string().trim().url().max(255),
  imageAlt: z.string().trim().min(1).max(160).optional(),
  isActive: z.boolean().optional(),
  order: z.number().int().min(0).optional(),
});

const createTextSlideSchema = z.object({
  kind: z.literal("text"),
  title: z.string().trim().min(1).max(120),
  variant: z.enum(["solid", "gradient"]).optional(),
  isActive: z.boolean().optional(),
  order: z.number().int().min(0).optional(),
});

export const createHeroSlideSchema = z.discriminatedUnion("kind", [
  createImageSlideSchema,
  createTextSlideSchema,
]);

export const updateHeroSlideSchema = z.object({
  label: z.string().trim().min(1).max(80).nullable().optional(),
  imageUrl: z.string().trim().url().max(255).nullable().optional(),
  imageAlt: z.string().trim().min(1).max(160).nullable().optional(),
  title: z.string().trim().min(1).max(120).nullable().optional(),
  variant: z.enum(["solid", "gradient"]).nullable().optional(),
  isActive: z.boolean().optional(),
  order: z.number().int().min(0).optional(),
});

export const reorderHeroSlidesSchema = z.object({
  slideIds: z.array(z.string().trim().min(1)).min(1).max(MAX_SLIDES_PER_TENANT),
});

async function uploadHeroImage(tenantId: string, file: File): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new AppError("Formato no soportado. Usa JPG, PNG o WebP.", 400, "VALIDATION_ERROR");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new AppError("La imagen supera el límite de 5 MB.", 400, "VALIDATION_ERROR");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const base64 = `data:${file.type};base64,${buffer.toString("base64")}`;

  const result = await cloudinary.uploader.upload(base64, {
    folder: `koda/${tenantId}/hero`,
    transformation: [{ width: 1920, height: 1080, crop: "limit", quality: "auto" }],
  });

  return result.secure_url;
}

const heroSlidesService = {
  list(tenantId: string) {
    return heroSlidesRepository.findByTenant(tenantId);
  },

  async createFromJson(tenantId: string, rawBody: unknown) {
    const parsed = createHeroSlideSchema.parse(rawBody);
    const currentCount = await heroSlidesRepository.countByTenant(tenantId);

    if (currentCount >= MAX_SLIDES_PER_TENANT) {
      throw new AppError(
        `Has alcanzado el máximo de ${MAX_SLIDES_PER_TENANT} slides de portada.`,
        400,
        "VALIDATION_ERROR"
      );
    }

    const order = parsed.order ?? currentCount;

    if (parsed.kind === "image") {
      return heroSlidesRepository.create({
        tenantId,
        kind: "image",
        order,
        isActive: parsed.isActive ?? true,
        label: parsed.label ?? "Destacado",
        imageUrl: parsed.imageUrl,
        imageAlt: parsed.imageAlt ?? parsed.label ?? "Imagen de portada",
        title: null,
        variant: null,
      });
    }

    return heroSlidesRepository.create({
      tenantId,
      kind: "text",
      order,
      isActive: parsed.isActive ?? true,
      title: parsed.title,
      variant: parsed.variant ?? "solid",
      label: null,
      imageUrl: null,
      imageAlt: null,
    });
  },

  async createFromFormData(tenantId: string, formData: FormData) {
    const file = formData.get("image");
    if (!(file instanceof File) || file.size === 0) {
      throw new AppError("Debes adjuntar una imagen válida.", 400, "VALIDATION_ERROR");
    }

    const currentCount = await heroSlidesRepository.countByTenant(tenantId);
    if (currentCount >= MAX_SLIDES_PER_TENANT) {
      throw new AppError(
        `Has alcanzado el máximo de ${MAX_SLIDES_PER_TENANT} slides de portada.`,
        400,
        "VALIDATION_ERROR"
      );
    }

    const rawLabel = formData.get("label");
    const rawAlt = formData.get("imageAlt");
    const rawIsActive = formData.get("isActive");
    const label = typeof rawLabel === "string" && rawLabel.trim() ? rawLabel.trim().slice(0, 80) : "Destacado";
    const imageAlt = typeof rawAlt === "string" && rawAlt.trim() ? rawAlt.trim().slice(0, 160) : label;
    const isActive = rawIsActive === "false" ? false : true;

    const imageUrl = await uploadHeroImage(tenantId, file);

    return heroSlidesRepository.create({
      tenantId,
      kind: "image",
      order: currentCount,
      isActive,
      label,
      imageUrl,
      imageAlt,
      title: null,
      variant: null,
    });
  },

  async update(tenantId: string, slideId: string, rawBody: unknown) {
    const existing = await heroSlidesRepository.findById(tenantId, slideId);
    if (!existing) {
      throw new NotFoundError("El slide solicitado no existe.");
    }

    const parsed = updateHeroSlideSchema.parse(rawBody);
    return heroSlidesRepository.update(slideId, parsed);
  },

  async remove(tenantId: string, slideId: string) {
    const existing = await heroSlidesRepository.findById(tenantId, slideId);
    if (!existing) {
      throw new NotFoundError("El slide solicitado no existe.");
    }

    return heroSlidesRepository.remove(slideId);
  },

  async reorder(tenantId: string, rawBody: unknown) {
    const parsed = reorderHeroSlidesSchema.parse(rawBody);
    await heroSlidesRepository.reorder(tenantId, parsed.slideIds);
    return heroSlidesRepository.findByTenant(tenantId);
  },
};

export default heroSlidesService;
