import { z } from "zod";

export const PAYMENT_METHODS = ["cash", "transfer"] as const;

const COLOMBIA_PHONE_REGEX = /^(?:\+?57)?3\d{9}$/;

export function normalizeCustomerPhone(value: string): string {
  return value.replace(/[\s()-]/g, "").replace(/^\+?57(?=3\d{9}$)/, "");
}

export function formatColombianPhoneInput(value: string): string {
  const digits = value.replace(/\D/g, "").replace(/^57(?=3)/, "").slice(0, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)} ${digits.slice(3)}`;
  return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
}

export function buildWhatsAppPhoneDigits(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 10) return `57${digits}`;
  if (digits.length === 12 && digits.startsWith("57")) return digits;
  return digits;
}

export const createCustomerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Ingresa el nombre completo del cliente.")
    .max(100, "El nombre no puede superar los 100 caracteres."),
  phone: z
    .string()
    .trim()
    .min(1, "Ingresa el número de teléfono.")
    .refine(
      (val) => COLOMBIA_PHONE_REGEX.test(normalizeCustomerPhone(val)),
      "Ingresa un número celular válido de Colombia (ej: 300 123 4567)."
    ),
});

export const updateCustomerSchema = createCustomerSchema.partial();

export const registerPaymentSchema = z.object({
  amount: z.coerce
    .number({ message: "Ingresa un monto válido." })
    .finite("Ingresa un monto válido.")
    .positive("El monto del abono debe ser mayor a 0.")
    .max(99_999_999.99, "El monto excede el máximo permitido."),
  paymentMethod: z.enum(PAYMENT_METHODS, {
    message: "Selecciona un método de pago válido (efectivo o transferencia).",
  }),
  note: z
    .string()
    .trim()
    .max(255, "La nota no puede superar los 255 caracteres.")
    .optional()
    .nullable(),
});

export type CreateCustomerValues = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerValues = z.infer<typeof updateCustomerSchema>;
export type RegisterPaymentValues = z.infer<typeof registerPaymentSchema>;

export function extractCustomersFieldErrors(
  error: z.ZodError
): Record<string, string[]> {
  const details: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.join(".") : "form";
    if (!details[key]) details[key] = [];
    details[key].push(issue.message);
  }
  return details;
}
