-- CreateEnum
CREATE TYPE "HeroSlideKind" AS ENUM ('image', 'text');

-- CreateEnum
CREATE TYPE "HeroTextVariant" AS ENUM ('solid', 'gradient');

-- CreateTable
CREATE TABLE "store_hero_slides" (
    "slideId" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "kind" "HeroSlideKind" NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "label" VARCHAR(80),
    "imageUrl" VARCHAR(255),
    "imageAlt" VARCHAR(160),
    "title" VARCHAR(120),
    "variant" "HeroTextVariant",
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "store_hero_slides_pkey" PRIMARY KEY ("slideId")
);

-- CreateIndex
CREATE UNIQUE INDEX "store_hero_slides_slideId_key" ON "store_hero_slides"("slideId");

-- CreateIndex
CREATE INDEX "store_hero_slides_tenantId_isActive_order_idx" ON "store_hero_slides"("tenantId", "isActive", "order");

-- AddForeignKey
ALTER TABLE "store_hero_slides" ADD CONSTRAINT "store_hero_slides_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("tenantId") ON DELETE CASCADE ON UPDATE CASCADE;
