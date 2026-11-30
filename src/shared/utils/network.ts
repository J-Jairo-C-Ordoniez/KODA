export function isClientOffline(): boolean {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}

export function ensureOnline(): void {
  if (isClientOffline()) {
    throw new Error(
      "Sin conexión a internet. Verifica tu red e intenta de nuevo."
    );
  }
}
