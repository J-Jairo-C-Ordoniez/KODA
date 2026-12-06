import Link from 'next/link';

export default function Logo({ type = "dark", className, ariaLabel }: { type?: "light" | "dark", className?: string, ariaLabel?: string }) {
  const isLight = type === "light";

  return (
    <Link
      href="/"
      aria-label={ariaLabel}
      className={`flex items-center group outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-full transition-transform ${className || ''}`}
    >
      <div
        className={`w-14 h-14 md:w-15 md:h-15 rounded-full flex items-center justify-center transition-all duration-200 shadow-sm active:scale-95 border ${
          isLight
            ? "bg-background border-primary/10 group-hover:bg-primary group-hover:border-primary"
            : "bg-primary border-transparent group-hover:bg-background group-hover:border-primary/10"
        }`}
      >
        <span
          className={`font-black text-2xl md:text-3xl transition-colors duration-200 select-none ${
            isLight
              ? "text-primary group-hover:text-background"
              : "text-background group-hover:text-primary"
          }`}
        >
          K
        </span>
      </div>
    </Link>
  );
}
