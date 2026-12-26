import { z } from "zod";

export const GENDER_VALUES = ["hombre", "mujer", "mixto"] as const;

const IMAGE_URL_REGEX = /^https?:\/\/.+/i;

const optionalImageSchema = z
  .string()
  .trim()
  .max(255, "La URL de la imagen no puede superar los 255 caracteres.")
  .refine(
    (val) => val === "" || IMAGE_URL_REGEX.test(val) || val.startsWith("/"),
    "La imagen debe ser una URL válida (http/https)."
  )
  .optional()
  .transform((val) => (val === "" ? undefined : val));

const moneyField = (label: string) =>
  z.coerce
    .number({ message: `Ingresa un ${label} válido.` })
    .finite(`Ingresa un ${label} válido.`)
    .min(0, `El ${label} no puede ser negativo.`)
    .max(99_999_999.99, `El ${label} excede el máximo permitido.`);

const stockField = z.coerce
  .number({ message: "Ingresa un stock válido." })
  .int("El stock debe ser un número entero.")
  .min(0, "El stock no puede ser negativo.")
  .max(1_000_000, "El stock excede el máximo permitido.");

// ─── Categorías ──────────────────────────────────────────────────────────────
export const createCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Ingresa el nombre de la categoría.")
    .max(50, "El nombre no puede superar los 50 caracteres."),
  description: z
    .string()
    .trim()
    .max(255, "La descripción no puede superar los 255 caracteres.")
    .optional(),
  icon: z
    .string()
    .trim()
    .max(50, "El ícono no puede superar los 50 caracteres.")
    .optional(),
});

export const updateCategorySchema = createCategorySchema.partial();

export type CreateCategoryValues = z.infer<typeof createCategorySchema>;
export type UpdateCategoryValues = z.infer<typeof updateCategorySchema>;

// ─── Productos ───────────────────────────────────────────────────────────────
export const createProductSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Ingresa el nombre del producto.")
    .max(100, "El nombre no puede superar los 100 caracteres."),
  categoryId: z
    .string()
    .trim()
    .min(1, "Selecciona una categoría."),
  description: z
    .string()
    .trim()
    .max(1000, "La descripción no puede superar los 1000 caracteres.")
    .optional()
    .default(""),
  gender: z.enum(GENDER_VALUES, {
    message: "Selecciona un género válido (hombre, mujer o mixto).",
  }),
  isPublic: z.boolean().optional(),
});

export const updateProductSchema = createProductSchema.partial();

export type CreateProductValues = z.infer<typeof createProductSchema>;
export type UpdateProductValues = z.infer<typeof updateProductSchema>;

// ─── Variantes ───────────────────────────────────────────────────────────────
export const createVariantSchema = z.object({
  productId: z
    .string()
    .trim()
    .min(1, "El producto es obligatorio."),
  name: z
    .string()
    .trim()
    .min(1, "Ingresa el nombre de la variante.")
    .max(50, "El nombre no puede superar los 50 caracteres."),
  sku: z
    .string()
    .trim()
    .min(1, "Ingresa el SKU.")
    .max(50, "El SKU no puede superar los 50 caracteres."),
  color: z
    .string()
    .trim()
    .max(20, "El color no puede superar los 20 caracteres.")
    .optional()
    .default(""),
  size: z
    .string()
    .trim()
    .max(20, "La talla no puede superar los 20 caracteres.")
    .optional()
    .default(""),
  price: moneyField("precio"),
  cost: moneyField("costo").optional().default(0),
  stock: stockField.optional().default(0),
  isActive: z.boolean().optional(),
  image: optionalImageSchema,
});

export const updateVariantSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre no puede estar vacío.")
    .max(50, "El nombre no puede superar los 50 caracteres.")
    .optional(),
  sku: z
    .string()
    .trim()
    .min(1, "El SKU no puede estar vacío.")
    .max(50, "El SKU no puede superar los 50 caracteres.")
    .optional(),
  color: z
    .string()
    .trim()
    .max(20, "El color no puede superar los 20 caracteres.")
    .optional(),
  size: z
    .string()
    .trim()
    .max(20, "La talla no puede superar los 20 caracteres.")
    .optional(),
  price: moneyField("precio").optional(),
  cost: moneyField("costo").optional(),
  stock: stockField.optional(),
  stockReason: z.enum(["restock", "adjustment", "return"]).optional(),
  stockNote: z
    .string()
    .trim()
    .max(255, "La nota de ajuste no puede superar los 255 caracteres.")
    .optional(),
  isActive: z.boolean().optional(),
  image: optionalImageSchema,
});

export type CreateVariantValues = z.infer<typeof createVariantSchema>;
export type UpdateVariantValues = z.infer<typeof updateVariantSchema>;

// ─── Helper compartido (mismo formato que auth) ──────────────────────────────
export function extractZodFieldErrors(error: z.ZodError): Record<string, string[]> {
  const details: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!details[key]) details[key] = [];
    details[key].push(issue.message);
  }
  return details;
}
