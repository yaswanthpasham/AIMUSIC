"use client";

import Link from "next/link";
import { motion, useMotionValue, useSpring } from "framer-motion";
import type { ComponentPropsWithoutRef, MouseEvent, ReactNode } from "react";
import { cn } from "@/lib/utils";

type MagneticButtonProps = ComponentPropsWithoutRef<"button"> & {
  href?: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
};

const variantClasses = {
  primary:
    "border-cyan-300/40 bg-cyan-300/14 text-white shadow-[0_0_34px_rgba(34,211,238,0.24)] hover:border-cyan-200/80",
  secondary:
    "border-pink-300/38 bg-pink-400/10 text-white shadow-[0_0_34px_rgba(236,72,153,0.18)] hover:border-pink-200/80",
  ghost:
    "border-white/14 bg-white/[0.045] text-slate-100 hover:border-white/30 hover:bg-white/[0.075]"
};

export function MagneticButton({
  href,
  children,
  className,
  variant = "primary",
  ...props
}: MagneticButtonProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 240, damping: 18 });
  const springY = useSpring(y, { stiffness: 240, damping: 18 });

  const classes = cn(
    "group relative inline-flex min-h-11 items-center justify-center gap-2 overflow-hidden rounded-lg border px-5 py-3 font-space text-sm font-bold transition duration-300",
    "before:absolute before:inset-0 before:translate-x-[-130%] before:bg-gradient-to-r before:from-transparent before:via-white/18 before:to-transparent before:transition before:duration-700 hover:before:translate-x-[130%]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/70 focus-visible:ring-offset-2 focus-visible:ring-offset-nexus-void",
    variantClasses[variant],
    props.disabled && "pointer-events-none opacity-50",
    className
  );

  const content = (
    <motion.span
      className="relative z-10 inline-flex items-center gap-2"
      style={{ x: springX, y: springY }}
    >
      {children}
    </motion.span>
  );

  const handlers = {
    onMouseMove: (event: MouseEvent<HTMLElement>) => {
      const rect = event.currentTarget.getBoundingClientRect();
      x.set((event.clientX - rect.left - rect.width / 2) * 0.16);
      y.set((event.clientY - rect.top - rect.height / 2) * 0.16);
    },
    onMouseLeave: () => {
      x.set(0);
      y.set(0);
    }
  };

  if (href) {
    return (
      <Link href={href} className={classes} {...handlers}>
        {content}
      </Link>
    );
  }

  return (
    <button className={classes} {...handlers} {...props}>
      {content}
    </button>
  );
}
