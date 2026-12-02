"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  type HTMLMotionProps,
  type Variants,
} from "framer-motion";

const EASE: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98];

export function Reveal({
  children,
  delay = 0,
  duration = 0.65,
  x = 0,
  y = 24,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  x?: number;
  y?: number;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, x, y, scale: 0.98 }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, amount: "some" }}
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : { type: "tween", duration, delay, ease: EASE }
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}

function getContainerVariants(prefersReducedMotion: boolean): Variants {
  return {
    hidden: {},
    show: {
      transition: {
        staggerChildren: prefersReducedMotion ? 0 : 0.08,
        delayChildren: prefersReducedMotion ? 0 : 0.04,
      },
    },
  };
}

function getItemVariants(prefersReducedMotion: boolean): Variants {
  return {
    hidden: prefersReducedMotion
      ? { opacity: 1, y: 0, scale: 1 }
      : { opacity: 0, y: 18, scale: 0.98 },
    show: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: prefersReducedMotion
        ? { duration: 0 }
        : { type: "spring", stiffness: 190, damping: 24 },
    },
  };
}

export function Stagger({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion() === true;

  return (
    <motion.div
      variants={getContainerVariants(prefersReducedMotion)}
      initial={prefersReducedMotion ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, amount: "some" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion() === true;

  return (
    <motion.div
      variants={getItemVariants(prefersReducedMotion)}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedCounter({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  className,
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: "some" });
  const prefersReducedMotion = useReducedMotion() === true;
  const source = useMotionValue(0);
  const spring = useSpring(source, { stiffness: 90, damping: 24 });
  const [text, setText] = useState((0).toFixed(decimals));

  useEffect(() => {
    if (!inView || prefersReducedMotion) return;
    source.set(value);
  }, [decimals, inView, prefersReducedMotion, source, value]);

  useMotionValueEvent(spring, "change", (currentValue) => {
    if (prefersReducedMotion) return;
    setText(
      currentValue.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }),
    );
  });
  const displayText =
    prefersReducedMotion && inView
      ? value.toLocaleString("en-US", {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })
      : text;

  return (
    <span ref={ref} className={className}>
      {prefix}
      {displayText}
      {suffix}
    </span>
  );
}

export function FloatCard({
  children,
  className,
  ...props
}: HTMLMotionProps<"article">) {
  const prefersReducedMotion = useReducedMotion() === true;

  return (
    <motion.article
      {...props}
      className={className}
      whileHover={
        prefersReducedMotion
          ? undefined
          : { y: -5, borderColor: "rgba(52, 211, 153, 0.42)" }
      }
      whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : { type: "spring", stiffness: 320, damping: 26 }
      }
    >
      {children}
    </motion.article>
  );
}

export function PulseGlow({ className }: { className?: string }) {
  const prefersReducedMotion = useReducedMotion() === true;

  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex size-2 shrink-0 ${className ?? ""}`}
    >
      {!prefersReducedMotion && (
        <motion.span
          className="absolute inset-0 rounded-full bg-emerald-400"
          initial={{ scale: 1, opacity: 0.6 }}
          animate={{ scale: 2.5, opacity: 0 }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
        />
      )}
      <span className="relative size-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.75)]" />
    </span>
  );
}
