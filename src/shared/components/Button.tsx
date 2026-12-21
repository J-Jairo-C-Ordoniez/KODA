import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from '@/shared/utils/cn'
import Link from 'next/link'

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 font-medium leading-none transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:pointer-events-none disabled:opacity-50 disabled:active:scale-100 active:scale-95 cursor-pointer select-none",
  {
    variants: {
      variant: {
        // Clásicas (compatibilidad con vistas existentes)
        primary:   "bg-secondary text-foreground-muted hover:bg-secondary/80",
        secondary: "text-foreground border border-secondary hover:bg-secondary hover:text-foreground-muted",
        contrast:  "bg-primary text-background font-medium hover:bg-accent-hover",
        outline:   "border border-primary/12 text-primary font-medium hover:bg-primary/5",
        navy:      "bg-[#3A3D3B] text-foreground hover:bg-[#4a4d4a]",
        ambulance: "text-foreground-muted hover:text-foreground hover:scale-105",
        
        // Modernas Koda
        dark:      "bg-primary text-background hover:bg-primary/90 shadow-sm font-medium",
        light:     "bg-background text-primary hover:bg-background/90 shadow-sm border border-primary/10 font-medium",
        subtle:    "bg-primary/5 text-primary hover:bg-primary/10 font-medium",
        ghost:     "text-primary hover:bg-primary/5 bg-transparent font-medium",
        danger:    "bg-red-600 text-white hover:bg-red-700 shadow-sm font-medium",
      },
      size: {
        sm:   "px-3.5 py-1.5 text-xs font-medium tracking-tight",
        md:   "px-5 py-2.5 text-xs sm:text-sm font-medium tracking-tight",
        lg:   "px-7 py-3.5 text-sm sm:text-base font-medium tracking-tight",
        xl:   "px-6 sm:px-8 py-3 text-base sm:text-lg md:text-xl font-medium tracking-tight",
        icon: "h-10 w-10 p-0",
      },
      shape: {
        default: "rounded-xs",
        pill:    "rounded-full",
        rounded: "rounded-xl",
        card:    "rounded-2xl",
        none:    "rounded-none",
      },
      uppercase: {
        true:  "uppercase tracking-wider",
        false: "normal-case",
      }
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
      shape: "default",
      uppercase: false,
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  href?: string
  target?: string
  rel?: string
  isLoading?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  fullWidth?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      shape,
      uppercase,
      href,
      type = "button",
      disabled,
      isLoading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      children,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading;
    const buttonClasses = cn(
      buttonVariants({ variant, size, shape, uppercase }),
      fullWidth && "w-full",
      className
    );

    const content = (
      <>
        {isLoading && (
          <svg
            className="animate-spin -ml-1 mr-2 h-4 w-4 text-current shrink-0"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v8H4z"
            />
          </svg>
        )}
        {!isLoading && leftIcon && <span className="inline-flex items-center justify-center shrink-0">{leftIcon}</span>}
        <span className="inline-flex items-center leading-none">{children}</span>
        {!isLoading && rightIcon && <span className="inline-flex items-center justify-center shrink-0">{rightIcon}</span>}
      </>
    );

    if (href && !isDisabled) {
      return (
        <Link
          href={href}
          className={buttonClasses}
          {...(props as unknown as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        >
          {content}
        </Link>
      );
    }

    return (
      <button
        type={type}
        className={buttonClasses}
        ref={ref}
        disabled={isDisabled}
        {...props}
      >
        {content}
      </button>
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
export default Button;
