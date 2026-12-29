import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "bg-[#F1F5F9] text-[#172B4D]",
        primary: "bg-[#EAF2FF] text-[#002979]",
        teal: "bg-[#E6FAF7] text-[#003732]",
        success: "bg-[#ECFDF3] text-[#054F31]",
        warning: "bg-[#FFFAEB] text-[#7A2E0E]",
        error: "bg-[#FEF3F2] text-[#7A271A]",
        info: "bg-[#F0F9FF] text-[#0B4A6F]",
        outline: "border border-[#D0D5DD] bg-white text-[#172B4D]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
