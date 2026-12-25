-- CreateEnum
CREATE TYPE "DiscountType" AS ENUM ('percentage', 'fixed', 'negotiated');

-- AlterTable: sales (consolidados con subtotal y total de descuentos)
ALTER TABLE "sales"
  ADD COLUMN "subtotal" DECIMAL(10,2),
  ADD COLUMN "discountTotal" DECIMAL(10,2) NOT NULL DEFAULT 0;

UPDATE "sales"
SET "subtotal" = "total"
WHERE "subtotal" IS NULL;

ALTER TABLE "sales"
  ALTER COLUMN "subtotal" SET NOT NULL;

-- AlterTable: sale_items (costo histórico congelado y detalle de descuento)
-- costAtSale queda NULL en ventas históricas para no alterar retrospectivamente el histórico
ALTER TABLE "sale_items"
  ADD COLUMN "costAtSale" DECIMAL(10,2),
  ADD COLUMN "finalPriceAtSale" DECIMAL(10,2),
  ADD COLUMN "discountAmount" DECIMAL(10,2) NOT NULL DEFAULT 0,
  ADD COLUMN "discountType" "DiscountType";

UPDATE "sale_items"
SET "finalPriceAtSale" = "priceAtSale"
WHERE "finalPriceAtSale" IS NULL;

ALTER TABLE "sale_items"
  ALTER COLUMN "finalPriceAtSale" SET NOT NULL;
