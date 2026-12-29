export default function BusinessDashboardLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Cargando sección"
      className="flex min-h-screen w-full bg-background"
    >
      <div className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 2xl:px-[8vw] py-8 pt-20 md:pt-8">
        <div className="w-full space-y-6 animate-pulse">
          <div className="space-y-2.5 pt-2 sm:pt-4">
            <div className="h-8 w-56 rounded-full bg-primary/[0.07] sm:h-10 sm:w-72" />
            <div className="h-4 w-40 rounded-full bg-primary/[0.05]" />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="flex flex-col justify-between gap-6 rounded-3xl border border-primary/[0.06] bg-background p-6 shadow-[0_14px_38px_rgba(9,9,11,0.06)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="size-8 rounded-xl bg-primary/[0.07]" />
                  <span className="h-4 w-20 rounded-full bg-primary/[0.05]" />
                </div>
                <div className="space-y-2.5">
                  <span className="block h-4 w-28 rounded-full bg-primary/[0.06]" />
                  <span className="block h-8 w-36 rounded-full bg-primary/[0.08]" />
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-primary/8 pt-3.5">
                  <span className="h-4 w-40 rounded-full bg-primary/[0.05]" />
                  <span className="size-8 shrink-0 rounded-full bg-primary/[0.07]" />
                </div>
              </div>
            ))}
          </div>

          <div className="h-64 w-full rounded-3xl border border-primary/[0.06] bg-background p-6 shadow-[0_14px_38px_rgba(9,9,11,0.06)]" />
        </div>
      </div>

      <div className="hidden shrink-0 border-l border-primary/10 bg-background md:block md:w-80">
        <div className="space-y-6 p-6 animate-pulse">
          <div className="h-6 w-28 rounded-full bg-primary/[0.07]" />
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="h-10 w-full rounded-2xl bg-primary/[0.05]" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
