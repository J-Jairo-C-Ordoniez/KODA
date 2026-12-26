export interface ProfileData {
  userId: string;
  name: string;
  email: string;
  role: string;
  avatar: string | null;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

async function parseJsonResponse<T>(res: Response, fallbackError: string): Promise<T> {
  const payload = await res.json().catch(() => null);
  if (!res.ok || !payload || payload.success === false) {
    throw new Error(payload?.error || fallbackError);
  }
  return payload.data as T;
}

export async function fetchProfileApi(tenantId: string): Promise<ProfileData> {
  const res = await fetch(`/api/${encodeURIComponent(tenantId)}/profile`, {
    cache: 'no-store',
  });
  return parseJsonResponse<ProfileData>(res, 'No se pudo cargar tu perfil');
}

export async function updateProfileApi(
  tenantId: string,
  data: { name: string }
): Promise<ProfileData> {
  const res = await fetch(`/api/${encodeURIComponent(tenantId)}/profile`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return parseJsonResponse<ProfileData>(res, 'No se pudo actualizar tu perfil');
}

export async function uploadAvatarApi(
  tenantId: string,
  file: File
): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append('avatar', file);
  const res = await fetch(`/api/${encodeURIComponent(tenantId)}/profile`, {
    method: 'POST',
    body: formData,
  });
  return parseJsonResponse<{ url: string }>(res, 'No se pudo subir la foto de perfil');
}

export async function removeAvatarApi(tenantId: string): Promise<void> {
  const res = await fetch(`/api/${encodeURIComponent(tenantId)}/profile`, {
    method: 'DELETE',
  });
  await parseJsonResponse<unknown>(res, 'No se pudo quitar la foto de perfil');
}

export async function changePasswordApi(
  tenantId: string,
  data: { currentPassword: string; newPassword: string; confirmPassword: string }
): Promise<void> {
  const res = await fetch(`/api/${encodeURIComponent(tenantId)}/profile/password`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  await parseJsonResponse<unknown>(res, 'No se pudo actualizar la contraseña');
}

export async function revokeAllSessionsApi(tenantId: string): Promise<void> {
  const res = await fetch(`/api/${encodeURIComponent(tenantId)}/profile/sessions`, {
    method: 'POST',
  });
  await parseJsonResponse<unknown>(res, 'No se pudieron cerrar las sesiones');
}
