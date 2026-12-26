export interface TenantSocialLinks {
  instagram?: string;
  facebook?: string;
  tiktok?: string;
}

export interface TenantSettingsData {
  tenant: {
    tenantId: string;
    businessName: string;
    description: string | null;
    type: string;
    whatsApp: string;
    slug: string;
    status: string;
  } | null;
  aboutUs: {
    aboutId: string;
    logo: string | null;
    socialLinks: TenantSocialLinks | null;
  } | null;
}

export interface UpdateTenantSettingsPayload {
  businessName?: string;
  description?: string;
  whatsApp?: string;
  type?: string;
  slug?: string;
  socialLinks?: TenantSocialLinks;
}

export interface HeroSlideData {
  slideId: string;
  kind: 'image' | 'text';
  order: number;
  isActive: boolean;
  label: string | null;
  imageUrl: string | null;
  imageAlt: string | null;
  title: string | null;
  variant: 'solid' | 'gradient' | null;
}

async function parseJsonResponse<T>(res: Response, fallbackError: string): Promise<T> {
  const payload = await res.json().catch(() => null);
  if (!res.ok || !payload || payload.success === false) {
    throw new Error(payload?.error || fallbackError);
  }
  return payload.data as T;
}

export async function fetchTenantSettingsApi(tenantId: string): Promise<TenantSettingsData> {
  const res = await fetch(`/api/${encodeURIComponent(tenantId)}/settings`, {
    cache: 'no-store',
  });
  return parseJsonResponse<TenantSettingsData>(res, 'No se pudo cargar la configuración de la tienda');
}

export async function updateTenantSettingsApi(
  tenantId: string,
  data: UpdateTenantSettingsPayload
): Promise<TenantSettingsData['tenant']> {
  const res = await fetch(`/api/${encodeURIComponent(tenantId)}/settings`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return parseJsonResponse<TenantSettingsData['tenant']>(res, 'No se pudieron guardar los cambios');
}

export async function uploadTenantLogoApi(
  tenantId: string,
  file: File
): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append('logo', file);
  const res = await fetch(`/api/${encodeURIComponent(tenantId)}/settings`, {
    method: 'POST',
    body: formData,
  });
  return parseJsonResponse<{ url: string }>(res, 'No se pudo subir el logo');
}

export async function fetchHeroSlidesApi(tenantId: string): Promise<HeroSlideData[]> {
  const res = await fetch(`/api/${encodeURIComponent(tenantId)}/settings/hero`, {
    cache: 'no-store',
  });
  return parseJsonResponse<HeroSlideData[]>(res, 'No se pudieron cargar los slides de la portada');
}

export async function createHeroSlideTextApi(
  tenantId: string,
  data: { kind: 'text'; title: string; label?: string; variant: 'solid' | 'gradient' }
): Promise<HeroSlideData> {
  const res = await fetch(`/api/${encodeURIComponent(tenantId)}/settings/hero`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return parseJsonResponse<HeroSlideData>(res, 'No se pudo crear el slide');
}

export async function createHeroSlideImageApi(
  tenantId: string,
  formData: FormData
): Promise<HeroSlideData> {
  const res = await fetch(`/api/${encodeURIComponent(tenantId)}/settings/hero`, {
    method: 'POST',
    body: formData,
  });
  return parseJsonResponse<HeroSlideData>(res, 'No se pudo subir la imagen del slide');
}

export async function updateHeroSlideApi(
  tenantId: string,
  slideId: string,
  data: { isActive?: boolean; title?: string; label?: string; imageAlt?: string; variant?: 'solid' | 'gradient' }
): Promise<HeroSlideData> {
  const res = await fetch(
    `/api/${encodeURIComponent(tenantId)}/settings/hero/${encodeURIComponent(slideId)}`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }
  );
  return parseJsonResponse<HeroSlideData>(res, 'No se pudo actualizar el slide');
}

export async function deleteHeroSlideApi(tenantId: string, slideId: string): Promise<void> {
  const res = await fetch(
    `/api/${encodeURIComponent(tenantId)}/settings/hero/${encodeURIComponent(slideId)}`,
    {
      method: 'DELETE',
    }
  );
  await parseJsonResponse<unknown>(res, 'No se pudo eliminar el slide');
}

export async function reorderHeroSlidesApi(
  tenantId: string,
  orderedIds: string[]
): Promise<HeroSlideData[]> {
  const res = await fetch(`/api/${encodeURIComponent(tenantId)}/settings/hero`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderedIds }),
  });
  return parseJsonResponse<HeroSlideData[]>(res, 'No se pudo reordenar la portada');
}
