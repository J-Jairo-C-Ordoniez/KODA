import { z } from "zod";

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 72;

export const PASSWORD_REQUIREMENT_HINT =
  "Mínimo 8 caracteres, combinando letras y números.";

export const BUSINESS_TYPES = ["ropa", "calzado", "accesorios"] as const;

const COLOMBIA_WHATSAPP_REGEX = /^(?:\+?57)?3\d{9}$/;

export function normalizeColombianWhatsApp(value: string): string {
  return value.replace(/[\s()-]/g, "").replace(/^\+?57(?=3\d{9}$)/, "");
}

export const passwordSchema = z
  .string()
  .min(1, "Ingresa tu contraseña.")
  .min(
    PASSWORD_MIN_LENGTH,
    `La contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres.`
  )
  .max(
    PASSWORD_MAX_LENGTH,
    `La contraseña no puede superar los ${PASSWORD_MAX_LENGTH} caracteres.`
  )
  .regex(/[A-Za-z]/, "La contraseña debe incluir al menos una letra.")
  .regex(/\d/, "La contraseña debe incluir al menos un número.");

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Ingresa tu correo electrónico.")
  .email("Ingresa un correo electrónico válido.");

export const registerEmailSchema = emailSchema.max(
  50,
  "El correo electrónico no puede superar los 50 caracteres."
);

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerStepOneSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(2, "Ingresa el nombre de tu negocio.")
    .max(100, "El nombre del negocio no puede superar los 100 caracteres."),
  type: z.enum(BUSINESS_TYPES, {
    message: "Selecciona un tipo de tienda válido.",
  }),
  whatsApp: z
    .string()
    .trim()
    .min(1, "Ingresa el número de WhatsApp.")
    .refine(
      (val) => COLOMBIA_WHATSAPP_REGEX.test(normalizeColombianWhatsApp(val)),
      "Ingresa un número de WhatsApp válido de Colombia (ej: 300 123 4567)."
    ),
});

export const registerStepTwoSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Ingresa tu nombre completo.")
    .max(100, "El nombre no puede superar los 100 caracteres."),
  email: registerEmailSchema,
  password: passwordSchema,
});

export const registerSchema = registerStepOneSchema.merge(registerStepTwoSchema);

export type RegisterFormValues = z.infer<typeof registerSchema>;

export const verifyEmailSchema = z.object({
  email: emailSchema,
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Ingresa el código de 6 dígitos."),
});

export type VerifyEmailFormValues = z.infer<typeof verifyEmailSchema>;

export const resendVerificationSchema = z.object({
  email: emailSchema,
});

export type ResendVerificationValues = z.infer<typeof resendVerificationSchema>;

export const forgotPasswordRequestSchema = z.object({
  email: emailSchema,
});

export type ForgotPasswordRequestValues = z.infer<
  typeof forgotPasswordRequestSchema
>;

export const forgotPasswordVerifySchema = z.object({
  email: emailSchema,
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Ingresa el código de 6 dígitos."),
});

export type ForgotPasswordVerifyValues = z.infer<
  typeof forgotPasswordVerifySchema
>;

export const forgotPasswordResetSchema = z.object({
  email: emailSchema,
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "El código de verificación es obligatorio."),
  password: passwordSchema,
});

export type ForgotPasswordResetValues = z.infer<
  typeof forgotPasswordResetSchema
>;
