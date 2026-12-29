export default function VariantCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col justify-between rounded-3xl border border-primary/[0.06] bg-background p-6 shadow-[0_14px_38px_rgba(9,9,11,0.06)] animate-pulse"
    >
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="h-6 w-20 rounded-full bg-primary/[0.07]" />
          <span className="h-4 w-24 rounded-full bg-primary/[0.05]" />
        </div>

        <div className="aspect-[4/3] w-full rounded-2xl bg-primary/[0.05]" />

        <div className="mt-5 space-y-2.5">
          <div className="h-6 w-3/4 rounded-full bg-primary/[0.07]" />
          <div className="space-y-2 pt-1">
            <div className="h-4 w-1/2 rounded-full bg-primary/[0.05]" />
            <div className="h-4 w-2/5 rounded-full bg-primary/[0.05]" />
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-primary/8 pt-4">
        <span className="h-7 w-24 rounded-full bg-primary/[0.07]" />
        <span className="h-10 w-28 rounded-full bg-primary/[0.06]" />
      </div>
    </div>
  );
}
