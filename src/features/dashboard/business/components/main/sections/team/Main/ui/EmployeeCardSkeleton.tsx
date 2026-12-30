export default function EmployeeCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col justify-between gap-6 rounded-3xl border border-primary/[0.06] bg-background p-6 shadow-[0_14px_38px_rgba(9,9,11,0.06)] animate-pulse"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <span className="size-11 shrink-0 rounded-full bg-primary/[0.07]" />
          <div className="space-y-2">
            <span className="block h-5 w-36 rounded-full bg-primary/[0.07]" />
            <span className="block h-4 w-40 rounded-full bg-primary/[0.05]" />
          </div>
        </div>
        <span className="h-5 w-14 shrink-0 rounded-full bg-primary/[0.06]" />
      </div>

      <div className="flex items-end justify-between gap-3">
        <div className="space-y-2">
          <span className="block h-3.5 w-20 rounded-full bg-primary/[0.05]" />
          <span className="block h-8 w-32 rounded-full bg-primary/[0.08]" />
        </div>
        <div className="space-y-2 text-right">
          <span className="ml-auto block h-3.5 w-12 rounded-full bg-primary/[0.05]" />
          <span className="ml-auto block h-7 w-10 rounded-full bg-primary/[0.07]" />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-primary/8 pt-4">
        <span className="h-10 w-24 rounded-full bg-primary/[0.07]" />
        <div className="flex items-center gap-1">
          <span className="size-9 rounded-full bg-primary/[0.05]" />
          <span className="size-9 rounded-full bg-primary/[0.05]" />
        </div>
      </div>
    </div>
  );
}
