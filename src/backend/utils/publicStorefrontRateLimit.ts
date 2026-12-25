import { type NextRequest, NextResponse } from 'next/server';
import { consumeRateLimit } from '@/backend/utils/rateLimiter';
import { apiResponse } from '@/backend/utils/apiResponse';

function getClientIdentifier(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || request.headers.get('x-real-ip')?.trim() || 'unknown';
}

export async function enforcePublicStorefrontRateLimit(
  request: NextRequest,
  scope: 'catalog' | 'profile' | 'product' | 'hero'
): Promise<NextResponse | null> {
  const maxAttempts = scope === 'catalog' ? 60 : 120;
  const result = await consumeRateLimit(`public-storefront:${scope}:${getClientIdentifier(request)}`, {
    maxAttempts,
    windowMs: 60_000,
  });

  if (result.allowed) return null;

  const response = apiResponse.error('Demasiadas solicitudes. Intenta de nuevo en un minuto.', 429);
  response.headers.set('Retry-After', String(Math.ceil((result.resetAt - Date.now()) / 1_000)));
  response.headers.set('RateLimit-Limit', String(maxAttempts));
  response.headers.set('RateLimit-Remaining', '0');
  return response;
}

export function setPublicStorefrontCache(
  response: NextResponse,
  maxAgeSeconds: number
): NextResponse {
  if (response.ok) {
    response.headers.set(
      'Cache-Control',
      `public, max-age=${maxAgeSeconds}, s-maxage=${maxAgeSeconds}, stale-while-revalidate=${maxAgeSeconds * 5}`
    );
  }
  return response;
}
