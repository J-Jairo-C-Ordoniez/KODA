-- Repair legacy data before enforcing the invariant. Inventory rows may be split
-- per variant, but none may contribute a negative amount to the aggregate stock.
UPDATE "inventories"
SET "stock" = 0
WHERE "stock" < 0;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'inventories_stock_nonnegative_check'
      AND conrelid = 'inventories'::regclass
  ) THEN
    ALTER TABLE "inventories"
    ADD CONSTRAINT "inventories_stock_nonnegative_check" CHECK ("stock" >= 0);
  END IF;
END $$;
