import { NextRequest, NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';
import {
  getTenantContext,
  requireRoles,
  requireTenantContext,
  secureHeaders,
} from '@/backend/utils/routeGuard';

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const ALLOWED_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> }
) {
  const { tenantId } = await params;
  const ctx = getTenantContext(req);
  const tenantGuard = requireTenantContext(ctx, tenantId);
  if (tenantGuard) return tenantGuard;

  const guard = requireRoles(ctx, ['admin', 'superAdmin']);
  if (guard) return guard;

  try {
    const formData = await req.formData();
    const file = formData.get('image');

    if (!(file instanceof File)) {
      return secureHeaders(
        NextResponse.json(
          { success: false, error: 'Selecciona una imagen válida.' },
          { status: 400 }
        )
      );
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return secureHeaders(
        NextResponse.json(
          { success: false, error: 'Formato no soportado. Usa PNG, JPG o WebP.' },
          { status: 400 }
        )
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return secureHeaders(
        NextResponse.json(
          { success: false, error: 'La imagen no debe superar los 8 MB.' },
          { status: 400 }
        )
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const base64 = `data:${file.type};base64,${buffer.toString('base64')}`;

    const result = await cloudinary.uploader.upload(base64, {
      folder: `koda/${ctx.tenantId}/variants`,
      transformation: [{ width: 1200, height: 1200, crop: 'limit' }],
    });

    return secureHeaders(
      NextResponse.json({
        success: true,
        data: { url: result.secure_url },
      })
    );
  } catch (err: unknown) {
    console.error('[variant upload] Error uploading image:', err);
    return secureHeaders(
      NextResponse.json(
        { success: false, error: 'No se pudo subir la imagen. Intenta de nuevo.' },
        { status: 500 }
      )
    );
  }
}
