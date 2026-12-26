import { z } from "zod";
import {
  passwordSchema,
  registerEmailSchema,
} from "@/features/auth/schemas/auth.schemas";

export const createEmployeeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Ingresa el nombre completo del empleado.")
    .max(100, "El nombre no puede superar los 100 caracteres."),
  email: registerEmailSchema,
  password: passwordSchema,
});

export const updateEmployeeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres.")
    .max(100, "El nombre no puede superar los 100 caracteres.")
    .optional(),
  email: registerEmailSchema.optional(),
  password: passwordSchema.optional(),
});

export type CreateEmployeeValues = z.infer<typeof createEmployeeSchema>;
export type UpdateEmployeeValues = z.infer<typeof updateEmployeeSchema>;

export function extractTeamFieldErrors(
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
