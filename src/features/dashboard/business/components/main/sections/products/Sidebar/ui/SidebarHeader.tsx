'use client';

interface SidebarHeaderProps {
  selectedProductId?: string | null;
  onSelectAll?: () => void;
}

export default function SidebarHeader({}: SidebarHeaderProps) {
  return (
    <h2 className="mb-6 flex min-h-11 items-center px-3 text-xl font-semibold leading-[1.08] tracking-[-0.03em] text-primary sm:text-2xl">
      Productos
    </h2>
  );
}
