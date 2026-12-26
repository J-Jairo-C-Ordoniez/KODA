import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { v2 as cloudinary } from 'cloudinary';
import prisma from '@/infrastructure/db/client';
import { apiResponse } from '@/backend/utils/apiResponse';
import {
  getTenantContext,
  requireTenantContext,
  secureHeaders,
} from '@/backend/utils/routeGuard';

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres').max(100),
});

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> }
) {
  const { tenantId } = await params;
  const ctx = getTenantContext(req);
  const tenantGuard = requireTenantContext(ctx, tenantId);
  if (tenantGuard) return tenantGuard;

  const user = await prisma.user.findUnique({
    where: { userId: ctx.userId },
    select: {
      userId: true,
      name: true,
      email: true,
      role: true,
      avatar: true,
      isVerified: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    return secureHeaders(apiResponse.error('Usuario no encontrado', 404));
  }

  return secureHeaders(apiResponse.success(user));
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> }
) {
  const { tenantId } = await params;
  const ctx = getTenantContext(req);
  const tenantGuard = requireTenantContext(ctx, tenantId);
  if (tenantGuard) return tenantGuard;

  const body = await req.json().catch(() => null);
  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return secureHeaders(
      apiResponse.error(parsed.error.issues[0]?.message || 'Datos inválidos', 400)
    );
  }

  const updated = await prisma.user.update({
    where: { userId: ctx.userId },
    data: { name: parsed.data.name },
    select: {
      userId: true,
      name: true,
      email: true,
      role: true,
      avatar: true,
      isVerified: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return secureHeaders(apiResponse.success(updated));
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> }
) {
  const { tenantId } = await params;
  const ctx = getTenantContext(req);
  const tenantGuard = requireTenantContext(ctx, tenantId);
  if (tenantGuard) return tenantGuard;

  const formData = await req.formData();
  const file = formData.get('avatar');
  if (!(file instanceof File)) {
    return secureHeaders(apiResponse.error('No se recibió ninguna imagen', 400));
  }

  const allowedTypes = ['image/png', 'image/jpeg', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    return secureHeaders(apiResponse.error('Formato no permitido. Usa PNG, JPG o WebP', 400));
  }

  const maxBytes = 4 * 1024 * 1024;
  if (file.size > maxBytes) {
    return secureHeaders(apiResponse.error('La imagen no puede superar los 4 MB', 400));
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const base64 = `data:${file.type};base64,${buffer.toString('base64')}`;

  const result = await cloudinary.uploader.upload(base64, {
    folder: `koda/${ctx.tenantId || 'global'}/avatars/${ctx.userId}`,
    transformation: [{ width: 320, height: 320, crop: 'fill', gravity: 'face' }],
  });

  await prisma.user.update({
    where: { userId: ctx.userId },
    data: { avatar: result.secure_url },
  });

  return secureHeaders(apiResponse.success({ url: result.secure_url }));
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> }
) {
  const { tenantId } = await params;
  const ctx = getTenantContext(req);
  const tenantGuard = requireTenantContext(ctx, tenantId);
  if (tenantGuard) return tenantGuard;

  await prisma.user.update({
    where: { userId: ctx.userId },
    data: { avatar: null },
  });

  return secureHeaders(NextResponse.json({ success: true, data: { avatar: null } }));
}
