"use client";

import { motion } from "framer-motion";

/**
 * A small emerald beam that travels along the parent's border.
 * Drop it inside any `relative` element; it inherits the border radius.
 */
export function BorderBeam({
  size = 72,
  duration = 7,
  delay = 0,
  borderRadius = "1rem",
}: {
  size?: number;
  duration?: number;
  delay?: number;
  borderRadius?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[inherit] border border-transparent [mask-clip:padding-box,border-box] [mask-composite:intersect] [mask-image:linear-gradient(transparent,transparent),linear-gradient(#000,#000)]"
    >
      <motion.div
        className="absolute aspect-square bg-gradient-to-l from-emerald-300 via-emerald-500 to-transparent"
        style={
          {
            width: size,
            offsetPath: `rect(0 auto auto 0 round ${borderRadius})`,
          } as React.CSSProperties
        }
        initial={{ offsetDistance: "0%" }}
        animate={{ offsetDistance: "100%" }}
        transition={{ repeat: Infinity, ease: "linear", duration, delay }}
      />
    </div>
  );
}