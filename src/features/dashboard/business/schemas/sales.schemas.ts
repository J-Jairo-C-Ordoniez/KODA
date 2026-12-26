import { z } from "zod";

export const POS_PAYMENT_METHODS = ["cash", "transfer", "debt"] as const;
export const DISCOUNT_TYPES = ["percentage", "fixed", "negotiated"] as const;

export const saleItemInputSchema = z.object({
  variantId: z
    .string()
    .trim()
    .min(1, "La variante es obligatoria."),
  quantity: z.coerce
    .number({ message: "La cantidad debe ser un número válido." })
    .int("La cantidad debe ser un número entero.")
    .positive("La cantidad debe ser mayor a cero.")
    .max(10_000, "La cantidad excede el máximo permitido."),
  discountType: z.enum(DISCOUNT_TYPES).optional().nullable(),
  discountValue: z.coerce
    .number({ message: "El valor del descuento debe ser un número válido." })
    .finite("El valor del descuento no es válido.")
    .min(0, "El descuento no puede ser negativo.")
    .optional()
    .nullable(),
});

export const createSaleSchema = z
  .object({
    items: z
      .array(saleItemInputSchema)
      .min(1, "Debes agregar al menos una prenda al ticket."),
    paymentMethod: z.enum(POS_PAYMENT_METHODS, {
      message: "Selecciona un método de pago válido (efectivo, transferencia o fiado).",
    }),
    customerId: z.string().trim().min(1).optional().nullable(),
    notes: z
      .string()
      .trim()
      .max(255, "La nota no puede superar los 255 caracteres.")
      .optional()
      .nullable(),
  })
  .refine(
    (data) => data.paymentMethod !== "debt" || Boolean(data.customerId),
    {
      message: "Un fiado requiere seleccionar un cliente.",
      path: ["customerId"],
    }
  );

export type SaleItemPayload = z.infer<typeof saleItemInputSchema>;
export type CreateSalePayload = z.infer<typeof createSaleSchema>;
export type POSPaymentMethod = (typeof POS_PAYMENT_METHODS)[number];
export type SaleDiscountType = (typeof DISCOUNT_TYPES)[number];

export function extractSalesFieldErrors(error: z.ZodError): Record<string, string[]> {
  const details: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.join(".") : "form";
    if (!details[key]) details[key] = [];
    details[key].push(issue.message);
  }
  return details;
}
