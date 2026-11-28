"use client";

import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export function MotionSubtitle({
  text,
  direction = "top",
  speed = 1,
  stagger = 0.018,
  className,
}: {
  text: string;
  direction?: "top" | "bottom";
  speed?: number;
  stagger?: number;
  className?: string;
}) {
  const yOffset = direction === "top" ? -10 : 10;

  return (
    <AnimatePresence mode="wait">
      <motion.p
        key={text}
        initial={{ opacity: 0, y: yOffset }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -yOffset }}
        transition={{ duration: 0.28 / speed, ease: "easeOut" }}
        className={cn("uppercase font-semibold", className)}
      >
        {text.split("").map((char, idx) => (
          <motion.span
            key={`${text}-${idx}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: idx * stagger, duration: 0.16 }}
          >
            {char}
          </motion.span>
        ))}
      </motion.p>
    </AnimatePresence>
  );
}