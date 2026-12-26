import { NextRequest } from 'next/server';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import prisma from '@/infrastructure/db/client';
import { apiResponse } from '@/backend/utils/apiResponse';
import {
  getTenantContext,
  requireTenantContext,
  secureHeaders,
} from '@/backend/utils/routeGuard';

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Ingresa tu contraseña actual'),
    newPassword: z
      .string()
      .min(8, 'La nueva contraseña debe tener al menos 8 caracteres')
      .max(100),
    confirmPassword: z.string().min(1, 'Confirma tu nueva contraseña'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  });

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> }
) {
  const { tenantId } = await params;
  const ctx = getTenantContext(req);
  const tenantGuard = requireTenantContext(ctx, tenantId);
  if (tenantGuard) return tenantGuard;

  const body = await req.json().catch(() => null);
  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) {
    return secureHeaders(
      apiResponse.error(parsed.error.issues[0]?.message || 'Datos inválidos', 400)
    );
  }

  const user = await prisma.user.findUnique({
    where: { userId: ctx.userId },
    select: { userId: true, password: true },
  });

  if (!user) {
    return secureHeaders(apiResponse.error('Usuario no encontrado', 404));
  }

  const isMatch = await bcrypt.compare(parsed.data.currentPassword, user.password);
  if (!isMatch) {
    return secureHeaders(apiResponse.error('La contraseña actual es incorrecta', 400));
  }

  const hashedPassword = await bcrypt.hash(parsed.data.newPassword, 12);
  await prisma.user.update({
    where: { userId: ctx.userId },
    data: { password: hashedPassword },
  });

  return secureHeaders(apiResponse.success({ updated: true }));
}
