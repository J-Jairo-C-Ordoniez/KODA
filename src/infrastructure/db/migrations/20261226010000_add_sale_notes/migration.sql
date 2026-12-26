-- AlterTable: optional note for sales registered from POS
ALTER TABLE "sales"
  ADD COLUMN IF NOT EXISTS "notes" VARCHAR(255);
