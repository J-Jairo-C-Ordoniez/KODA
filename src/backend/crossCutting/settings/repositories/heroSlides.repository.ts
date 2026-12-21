import { type HeroSlideKind, type HeroTextVariant } from "@prisma/client";
import prisma from "@/infrastructure/db/client";

export interface CreateHeroSlideInput {
  tenantId: string;
  kind: HeroSlideKind;
  order: number;
  isActive?: boolean;
  label?: string | null;
  imageUrl?: string | null;
  imageAlt?: string | null;
  title?: string | null;
  variant?: HeroTextVariant | null;
}

export interface UpdateHeroSlideInput {
  isActive?: boolean;
  order?: number;
  label?: string | null;
  imageUrl?: string | null;
  imageAlt?: string | null;
  title?: string | null;
  variant?: HeroTextVariant | null;
}

const SLIDE_SELECT = {
  slideId: true,
  tenantId: true,
  kind: true,
  order: true,
  isActive: true,
  label: true,
  imageUrl: true,
  imageAlt: true,
  title: true,
  variant: true,
  createdAt: true,
  updatedAt: true,
} as const;

const heroSlidesRepository = {
  findByTenant(tenantId: string) {
    return prisma.storeHeroSlide.findMany({
      where: { tenantId },
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      select: SLIDE_SELECT,
    });
  },

  findById(tenantId: string, slideId: string) {
    return prisma.storeHeroSlide.findFirst({
      where: { tenantId, slideId },
      select: SLIDE_SELECT,
    });
  },

  countByTenant(tenantId: string) {
    return prisma.storeHeroSlide.count({ where: { tenantId } });
  },

  create(data: CreateHeroSlideInput) {
    return prisma.storeHeroSlide.create({
      data,
      select: SLIDE_SELECT,
    });
  },

  update(slideId: string, data: UpdateHeroSlideInput) {
    return prisma.storeHeroSlide.update({
      where: { slideId },
      data,
      select: SLIDE_SELECT,
    });
  },

  remove(slideId: string) {
    return prisma.storeHeroSlide.delete({
      where: { slideId },
      select: { slideId: true, imageUrl: true },
    });
  },

  reorder(tenantId: string, orderedSlideIds: string[]) {
    return prisma.$transaction(
      orderedSlideIds.map((slideId, index) =>
        prisma.storeHeroSlide.updateMany({
          where: { tenantId, slideId },
          data: { order: index },
        })
      )
    );
  },
};

export default heroSlidesRepository;
