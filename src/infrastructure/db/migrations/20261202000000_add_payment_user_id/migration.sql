-- Track which employee/admin registered each customer payment (Capa 4 traceability)
ALTER TABLE "payments" ADD COLUMN IF NOT EXISTS "userId" TEXT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'payments_userId_fkey'
  ) THEN
    ALTER TABLE "payments"
      ADD CONSTRAINT "payments_userId_fkey"
      FOREIGN KEY ("userId") REFERENCES "users"("userId")
      ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS "payments_tenantId_userId_idx" ON "payments"("tenantId", "userId");
