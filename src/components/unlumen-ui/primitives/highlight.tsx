"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type HighlightContextValue = {
  activeId: string | null;
  setActiveId: (id: string | null) => void;
  className?: string;
  style?: React.CSSProperties;
};

const HighlightContext = React.createContext<HighlightContextValue | null>(
  null,
);

export function Highlight({
  children,
  className,
  containerClassName,
  style,
}: {
  children: React.ReactNode;
  mode?: "parent" | "item";
  controlledItems?: boolean;
  hover?: boolean;
  className?: string;
  containerClassName?: string;
  style?: React.CSSProperties;
}) {
  const [activeId, setActiveId] = React.useState<string | null>(null);

  return (
    <HighlightContext.Provider
      value={{ activeId, setActiveId, className, style }}
    >
      <div
        className={cn("relative", containerClassName)}
        onMouseLeave={() => setActiveId(null)}
      >
        {children}
      </div>
    </HighlightContext.Provider>
  );
}

export function HighlightItem({
  children,
  asChild,
}: {
  children: React.ReactElement;
  asChild?: boolean;
}) {
  const ctx = React.useContext(HighlightContext);
  const id = React.useId();
  const isActive = ctx?.activeId === id;

  const content = (
    <div
      className="relative"
      onMouseEnter={() => ctx?.setActiveId(id)}
    >
      {isActive && (
        <motion.div
          layoutId="nav-highlight-pill"
          transition={{ type: "spring", stiffness: 420, damping: 32 }}
          className={cn("absolute inset-0", ctx?.className)}
          style={ctx?.style}
        />
      )}
      {children}
    </div>
  );

  return asChild ? content : content;
}