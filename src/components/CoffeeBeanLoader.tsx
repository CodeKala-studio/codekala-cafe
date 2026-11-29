"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface CoffeeBeanLoaderProps {
  /** 0 to 100 percentage based on loaded frames */
  progress: number;
  /** True once frames are ready */
  isReady: boolean;
}

export function CoffeeBeanLoader({ progress, isReady }: CoffeeBeanLoaderProps) {
  const [visible, setVisible] = useState(true);
  const [visualFill, setVisualFill] = useState(0);

  // Smooth visual fill + hard 2.4s failsafe so it NEVER gets stuck
  useEffect(() => {
    const start = performance.now();
    let rafId: number;

    const tick = (now: number) => {
      const elapsed = now - start;
      const timeFill = Math.min(100, (elapsed / 1400) * 100);
      const target = isReady ? 100 : Math.max(progress, timeFill);
      setVisualFill(target);

      if (target >= 100 && elapsed >= 1450) {
        setVisible(false);
        return;
      }

      if (elapsed >= 2400) {
        setVisualFill(100);
        setVisible(false);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isReady, progress]);

  // SVG liquid Y coordinate: 120 (empty bottom) -> 0 (full top)
  const liquidY = 120 - (visualFill / 100) * 120;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="codekala-loader"
          initial={{ y: "0%" }}
          exit={{
            y: "-115%",
            transition: {
              duration: 0.95,
              ease: [0.76, 0, 0.24, 1],
            },
          }}
          className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#F7EFE2] text-[#461E1E] select-none"
        >
          {/* Center Two Hollow Coffee Beans Filling Up */}
          <div className="relative flex flex-col items-center">
            <svg
              width="240"
              height="180"
              viewBox="0 55 240 160"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="Loading Codekala Cafe"
            >
              <defs>
                <clipPath id="left-bean-clip">
                  <path d="M74 92 C48 92, 34 118, 38 148 C42 178, 64 198, 86 196 C108 194, 118 168, 114 138 C110 108, 96 92, 74 92 Z" />
                </clipPath>

                <clipPath id="right-bean-clip">
                  <path d="M166 92 C144 92, 130 108, 126 138 C122 168, 132 194, 154 196 C176 198, 198 178, 202 148 C206 118, 192 92, 166 92 Z" />
                </clipPath>
              </defs>

              {/* LEFT BEAN: Rising Brown Liquid Fill */}
              <g clipPath="url(#left-bean-clip)">
                <rect
                  x="30"
                  y={85 + liquidY}
                  width="95"
                  height="130"
                  fill="#461E1E"
                />
                <ellipse
                  cx="76"
                  cy={85 + liquidY}
                  rx="42"
                  ry="4"
                  fill="#E86A24"
                  opacity="0.7"
                />
              </g>

              {/* RIGHT BEAN: Rising Brown Liquid Fill */}
              <g clipPath="url(#right-bean-clip)">
                <rect
                  x="115"
                  y={85 + liquidY}
                  width="95"
                  height="130"
                  fill="#461E1E"
                />
                <ellipse
                  cx="164"
                  cy={85 + liquidY}
                  rx="42"
                  ry="4"
                  fill="#E86A24"
                  opacity="0.7"
                />
              </g>

              {/* LEFT BEAN: 2D Outer Border & Center Crease */}
              <path
                d="M74 92 C48 92, 34 118, 38 148 C42 178, 64 198, 86 196 C108 194, 118 168, 114 138 C110 108, 96 92, 74 92 Z"
                stroke="#461E1E"
                strokeWidth="5"
                fill="none"
              />
              <path
                d="M72 98 C84 126, 68 162, 82 190"
                stroke={visualFill > 52 ? "#F7EFE2" : "#461E1E"}
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
                className="transition-colors duration-200"
              />

              {/* RIGHT BEAN: 2D Outer Border & Center Crease */}
              <path
                d="M166 92 C144 92, 130 108, 126 138 C122 168, 132 194, 154 196 C176 198, 198 178, 202 148 C206 118, 192 92, 166 92 Z"
                stroke="#461E1E"
                strokeWidth="5"
                fill="none"
              />
              <path
                d="M168 98 C156 126, 172 162, 158 190"
                stroke={visualFill > 52 ? "#F7EFE2" : "#461E1E"}
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
                className="transition-colors duration-200"
              />
            </svg>

            <p className="mt-2 font-[family-name:var(--font-dela)] text-lg tracking-wider text-[#461E1E]">
              CODEKALA CAFE
            </p>
          </div>

          {/* Curved Bottom Arch SVG for the Slide-Up Curtain Transition */}
          <svg
            viewBox="0 0 1440 160"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-[119px] left-0 h-[120px] w-full fill-[#F7EFE2]"
          >
            <path d="M0,0 L1440,0 L1440,20 Q720,160 0,20 Z" />
          </svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}