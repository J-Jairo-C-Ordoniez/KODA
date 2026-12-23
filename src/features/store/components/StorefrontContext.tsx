'use client';

import { createContext, useContext } from 'react';
import type { StorefrontProfile } from '@/features/store/api/store.api';

const StorefrontContext = createContext<StorefrontProfile | null>(null);

export function StorefrontProvider({
  tenant,
  children,
}: {
  tenant: StorefrontProfile;
  children: React.ReactNode;
}) {
  return <StorefrontContext.Provider value={tenant}>{children}</StorefrontContext.Provider>;
}

export function useStorefrontTenant(): StorefrontProfile {
  const tenant = useContext(StorefrontContext);
  if (!tenant) {
    throw new Error('useStorefrontTenant debe usarse dentro de StorefrontProvider');
  }
  return tenant;
}
