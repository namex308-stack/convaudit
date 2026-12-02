"use client";

import { forwardRef } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ShimmerButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  href?: string;
}

export const ShimmerButton = forwardRef<HTMLButtonElement, ShimmerButtonProps>(
  ({ className, children, loading, href, disabled, ...props }, ref) => {
    const classes = cn(
      "btn-sheen group relative inline-flex items-center justify-center gap-2 rounded-full",
      "bg-emerald-500 px-6 py-3 font-display text-sm font-bold tracking-tight text-emerald-950",
      "shadow-[0_0_0_1px_rgba(16,185,129,0.45),0_8px_32px_-8px_rgba(16,185,129,0.55)]",
      "transition-all duration-200 hover:bg-emerald-400",
      "hover:shadow-[0_0_0_1px_rgba(52,211,153,0.65),0_10px_40px_-8px_rgba(16,185,129,0.7)]",
      "active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60",
      className,
    );

    if (href) {
      return (
        <a href={href} className={classes}>
          {children}
        </a>
      );
    }

    return (
      <button ref={ref} className={classes} disabled={disabled || loading} {...props}>
        {loading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
        {children}
      </button>
    );
  },
);
ShimmerButton.displayName = "ShimmerButton";