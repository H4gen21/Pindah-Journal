import Link from "next/link";
import { Lock } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "success" | "salin" | "locked" | "band";
type Size = "md" | "lg" | "sm";

const VARIANT: Record<Variant, string> = {
  // Koral: one per screen.
  primary: "touchable bg-koral text-tinta",
  secondary: "touchable bg-white text-tinta",
  success: "touchable bg-lumut text-white",
  salin: "border-2 border-tinta bg-mentari text-tinta",
  band: "touchable bg-[#2e3d77] text-white",
  // Primary not yet available: dashed outline, lock, says what's left.
  locked: "border-2 border-dashed border-tinta/40 bg-[#f6efe9] text-tinta-soft cursor-not-allowed",
};
const SIZE: Record<Size, string> = {
  sm: "h-9 px-3 text-sm gap-1.5 rounded-full",
  md: "h-11 px-5 text-base gap-2 rounded-[12px]",
  lg: "h-14 px-6 text-lg gap-2 rounded-[14px] min-w-[min(320px,100%)]",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra = "") {
  return `inline-flex items-center justify-center font-extrabold select-none whitespace-nowrap ${VARIANT[variant]} ${SIZE[size]} ${extra}`;
}

export function Button({
  variant = "primary", size = "md", className = "", children, icon, ...rest
}: ComponentProps<"button"> & { variant?: Variant; size?: Size; icon?: ReactNode }) {
  const locked = variant === "locked";
  return (
    <button type="button" {...rest} disabled={rest.disabled || locked} aria-disabled={locked || rest.disabled}
      className={buttonClass(variant, size, `${className} disabled:opacity-100`)}>
      {locked ? <Lock aria-hidden size={18} /> : icon}
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "primary", size = "md", className = "", children, icon, ...rest
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size; icon?: ReactNode }) {
  return (
    <Link {...rest} className={buttonClass(variant, size, className)}>
      {icon}
      {children}
    </Link>
  );
}
