import Logo from "@/shared/components/Logo";

export default function Brand() {
  return (
    <div className="space-y-4">
      <Logo />
      <p className="max-w-xs text-sm font-normal leading-relaxed text-foreground/70 sm:text-base">
        Orden, ventas, fiados y catálogo en un solo lugar para tu tienda.
      </p>
    </div>
  );
}
