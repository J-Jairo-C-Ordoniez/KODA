import VariantCardSkeleton from '@/features/dashboard/business/components/main/sections/products/Main/ui/VariantCardSkeleton';

export default function ProductsLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Cargando productos"
      className="flex min-h-screen w-full bg-background"
    >
      <div className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 2xl:px-[8vw] py-8 pt-20 md:pt-8">
        <div className="@container w-full space-y-5">
          <div className="flex flex-col gap-4 pt-2 pb-3 sm:pt-4 sm:pb-5 animate-pulse @2xl:flex-row @2xl:items-end @2xl:justify-between">
            <div className="h-7 w-64 rounded-full bg-primary/[0.07] sm:h-8 sm:w-80" />
            <div className="h-10 w-36 rounded-full bg-primary/[0.07]" />
          </div>

          <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <VariantCardSkeleton key={index} />
            ))}
          </div>
        </div>
      </div>

      <div className="hidden shrink-0 border-l border-primary/10 bg-background md:block md:w-80">
        <div className="space-y-6 p-6 animate-pulse">
          <div className="h-6 w-28 rounded-full bg-primary/[0.07]" />
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-10 w-full rounded-2xl bg-primary/[0.05]" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
