"use client";

import { motion } from "framer-motion";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "soft";
type Size = "sm" | "md" | "lg";

type NativeButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  | "onAnimationStart"
  | "onDragStart"
  | "onDragEnd"
  | "onDrag"
  | "ref"
>;

export interface ButtonProps extends NativeButtonProps {
  variant?: Variant;
  size?: Size;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  block?: boolean;
}

const sizeClasses: Record<Size, string> = {
  sm: "h-9 px-3.5 text-[13px] gap-1.5 rounded-xl",
  md: "h-11 px-5 text-sm gap-2 rounded-2xl",
  lg: "h-[58px] px-7 text-base gap-2.5 rounded-2xl",
};

const variantClasses: Record<Variant, string> = {
  primary: "text-white shadow-glow",
  secondary:
    "bg-white text-ink border border-slate-200 shadow-soft hover:border-slate-300",
  ghost: "text-slate-600 hover:bg-slate-100/70",
  soft: "bg-soft/15 text-brand-2 hover:bg-soft/25",
};

export function Button({
  variant = "primary",
  size = "md",
  leftIcon,
  rightIcon,
  block,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <motion.button
      whileHover={disabled ? undefined : { scale: 1.02 }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 420, damping: 26 }}
      className={cn(
        "relative inline-flex select-none items-center justify-center overflow-hidden font-semibold",
        "transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-soft focus-visible:ring-offset-2",
        "disabled:cursor-not-allowed disabled:opacity-50",
        sizeClasses[size],
        variantClasses[variant],
        block && "w-full",
        className,
      )}
      disabled={disabled}
      {...props}
    >
      {variant === "primary" && (
        <>
          <span className="absolute inset-0 bg-brand-gradient" />
          <span className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/25 to-transparent" />
          <motion.span
            aria-hidden
            className="absolute inset-y-0 -left-1/3 w-1/3 skew-x-[-18deg] bg-white/25 blur-md"
            initial={{ x: "-120%" }}
            whileHover={{ x: "420%" }}
            transition={{ duration: 0.9, ease: "easeInOut" }}
          />
        </>
      )}
      <span className="relative inline-flex items-center justify-center gap-[inherit]">
        {leftIcon && <span className="text-[1.15em]">{leftIcon}</span>}
        {children}
        {rightIcon && <span className="text-[1.15em]">{rightIcon}</span>}
      </span>
    </motion.button>
  );
}
