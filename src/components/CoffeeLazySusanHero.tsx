"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ShoppingBag, Sparkles } from "lucide-react";
import type { OrderableProduct } from "./PoseOrderModal";

export interface CafeSignatureItem {
  id: string;
  nameLines: [string, string];
  plainName: string;
  price: number;
  bg: string;
  ink: string;
  accent: string;
  notes: string;
  image: string;
}

export const CAFE_SIGNATURES: CafeSignatureItem[] = [
  {
    id: "velvet-cappuccino",
    nameLines: ["VELVET /", "CAPPUCCINO"],
    plainName: "Velvet Cappuccino",
    price: 160,
    bg: "#F7EFE2",
    ink: "#461E1E",
    accent: "#E86A24",
    notes: "9 Bar Extraction · 62°C Silky Microfoam",
    image:
      "https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "spiced-orange-brew",
    nameLines: ["BLOOD ORANGE /", "COLD BREW"],
    plainName: "Blood Orange Cold Brew",
    price: 190,
    bg: "#E86A24",
    ink: "#F7EFE2",
    accent: "#461E1E",
    notes: "18-Hour Slow Steep · Zested Valencia Peel",
    image:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "dark-mocha-roast",
    nameLines: ["DARK CACAO /", "HAZELNUT MOCHA"],
    plainName: "Dark Cacao Hazelnut Mocha",
    price: 210,
    bg: "#461E1E",
    ink: "#F7EFE2",
    accent: "#E86A24",
    notes: "70% Single-Origin Ganache · Roasted Praline",
    image:
      "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "charcoal-flat-white",
    nameLines: ["CHARCOAL /", "HONEY CORTADO"],
    plainName: "Charcoal Honey Cortado",
    price: 175,
    bg: "#36454F",
    ink: "#F7EFE2",
    accent: "#E86A24",
    notes: "Double Ristretto · Wildflower Forest Honey",
    image:
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "sourdough-melt",
    nameLines: ["SMOKED PANEER /", "SOURDOUGH MELT"],
    plainName: "Smoked Paneer Sourdough Melt",
    price: 220,
    bg: "#EDE0CC",
    ink: "#461E1E",
    accent: "#E86A24",
    notes: "Artisan Levain · Charred Cottage Cheese & Herb Aioli",
    image:
      "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=900&q=85",
  },
];

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function lerpColor(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const bl = Math.round(b1 + (b2 - b1) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

function easeInOutBezier(x: number): number {
  const p1x = 0.42,
    p2x = 0.58;
  let t = x;
  for (let i = 0; i < 6; i++) {
    const cx = 3 * p1x;
    const bx = 3 * (p2x - p1x) - cx;
    const ax = 1 - cx - bx;
    const xEst = ((ax * t + bx) * t + cx) * t;
    const dx = (3 * ax * t + 2 * bx) * t + cx;
    if (Math.abs(dx) < 1e-6) break;
    t -= (xEst - x) / dx;
  }
  const cy = 0;
  const by = 3 - cy;
  const ay = 1 - cy - by;
  return ((ay * t + by) * t + cy) * t;
}

export function CoffeeLazySusanHero({
  onSelectProduct,
  onAddToCart,
}: {
  onSelectProduct?: (product: OrderableProduct) => void;
  onAddToCart?: (item: CafeSignatureItem) => void;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [isInView, setIsInView] = useState(true);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isInView || hoverPaused) return;
    const HOLD = 1900;
    const TURN = 550;
    let currentStep = step;
    let phaseStart = performance.now();
    let lastNow = phaseStart;
    let rafId = 0;

    const tick = (now: number) => {
      const gap = now - lastNow;
      if (gap > 250) {
        phaseStart += gap;
      }
      lastNow = now;

      const elapsed = now - phaseStart;
      if (elapsed < HOLD) {
        setProgress(currentStep);
      } else if (elapsed < HOLD + TURN) {
        const t = easeInOutBezier((elapsed - HOLD) / TURN);
        setProgress(currentStep + t);
      } else {
        currentStep = (currentStep + 1) % CAFE_SIGNATURES.length;
        phaseStart += HOLD + TURN;
        setStep(currentStep);
        setProgress(currentStep);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, hoverPaused, step]);

  const handleStepNav = (delta: number) => {
    const total = CAFE_SIGNATURES.length;
    const next = (((Math.round(step) + delta) % total) + total) % total;
    setStep(next);
    setProgress(next);
  };

  const floorIdx = Math.floor(progress) % CAFE_SIGNATURES.length;
  const nextIdx = (floorIdx + 1) % CAFE_SIGNATURES.length;
  const frac = progress - Math.floor(progress);

  const currentItem = CAFE_SIGNATURES[floorIdx];
  const nextItem = CAFE_SIGNATURES[nextIdx];

  const bg = lerpColor(currentItem.bg, nextItem.bg, frac);
  const ink = lerpColor(currentItem.ink, nextItem.ink, frac);

  const displayItem = frac < 0.5 ? currentItem : nextItem;
  const textOpacity = frac < 0.5 ? 1 - frac * 2 : 1 - (1 - frac) * 2;
  const textTranslateY = frac < 0.5 ? -frac * 14 : (1 - frac) * 14;

  const openPoseOrder = (item: CafeSignatureItem) => {
    if (typeof onSelectProduct === "function") {
      onSelectProduct({
        id: item.id,
        name: item.plainName,
        subtitle: item.notes,
        price: item.price,
        image: item.image,
        category: "Signature Lazy-Susan",
        notes: item.notes,
      });
    } else if (typeof onAddToCart === "function") {
      onAddToCart(item);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="signature-carousel"
      style={{ backgroundColor: bg, color: ink }}
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden px-6 pb-28 pt-24 transition-colors duration-75 select-none sm:px-12"
    >
      {/* Subtle Wavy Background Pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='28' viewBox='0 0 120 28'%3E%3Cpath d='M0 14 C 15 4, 30 4, 45 14 S 75 24, 90 14 S 112 6, 120 14' fill='none' stroke='rgba(70,30,30,0.18)' stroke-width='1.1'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Lazy-Susan Circular Bowl Track */}
      <div className="relative mx-auto my-auto flex h-[340px] w-full max-w-5xl items-center justify-center sm:h-[420px]">
        {/* Pale Marble Lazy-Susan Ring */}
        <div
          style={{
            transform: `rotate(${progress * 72}deg)`,
            borderColor: ink,
          }}
          className="pointer-events-none absolute -top-[215px] h-[600px] w-[600px] rounded-full border-[34px] border-current/10 shadow-inner sm:-top-[285px] sm:h-[750px] sm:w-[750px] sm:border-[44px]"
        />

        {/* Left / Right Arrow Buttons */}
        <button
          type="button"
          onClick={() => handleStepNav(-1)}
          aria-label="Previous signature drink"
          style={{ borderColor: ink }}
          className="absolute left-0 top-1/2 z-30 flex h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-2 bg-white/15 backdrop-blur-md transition-transform hover:scale-110 sm:left-4"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>

        <button
          type="button"
          onClick={() => handleStepNav(1)}
          aria-label="Next signature drink"
          style={{ borderColor: ink }}
          className="absolute right-0 top-1/2 z-30 flex h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-2 bg-white/15 backdrop-blur-md transition-transform hover:scale-110 sm:right-4"
        >
          <ChevronRight className="h-6 w-6" />
        </button>

        {/* 5 Rotating Top-Down Cafe Plates/Bowls (Hovering a cup pauses rotation cleanly) */}
        {CAFE_SIGNATURES.map((item, i) => {
          let diff = (((i - progress) % 5) + 5) % 5;
          if (diff >= 2.5) diff -= 5;
          const angleDeg = 90 - diff * 72;
          const angleRad = (angleDeg * Math.PI) / 180;
          const radius = 280;
          const x = Math.cos(angleRad) * radius;
          const y = Math.sin(angleRad) * radius - 180;

          const ad = Math.abs(diff);
          const scale =
            ad <= 1
              ? 1 + (0.58 - 1) * ad
              : Math.max(0.38, 0.58 - (ad - 1) * 0.12);
          const zIndex = 10 + Math.round(30 - ad * 10);
          const opacity = ad > 1.7 ? 0 : 1;

          return (
            <button
              key={item.id}
              type="button"
              onMouseEnter={() => setHoverPaused(true)}
              onMouseLeave={() => setHoverPaused(false)}
              onClick={() => {
                setStep(i);
                setProgress(i);
                openPoseOrder(item);
              }}
              aria-label={`Customize and order ${item.plainName}`}
              style={{
                transform: `translate(${x}px, ${y}px) scale(${scale}) rotate(${(progress - i) * 45}deg)`,
                zIndex,
                opacity,
              }}
              className="group absolute flex h-56 w-56 cursor-pointer items-center justify-center rounded-full border-4 border-[#F7EFE2] bg-[#461E1E] shadow-[0_24px_48px_rgba(25,12,20,0.35)] transition-shadow duration-200 hover:ring-4 hover:ring-[#E86A24] sm:h-68 sm:w-68"
            >
              <img
                src={item.image}
                alt={item.plainName}
                className="h-full w-full rounded-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <span className="absolute -bottom-3 rounded-full bg-[#E86A24] px-4 py-1 text-xs font-extrabold text-[#F7EFE2] shadow-md">
                Tap to Order · ₹{item.price}
              </span>
            </button>
          );
        })}
      </div>

      {/* Bottom Editorial Controls + Oversized Display Title */}
      <div className="relative z-20 mx-auto flex w-full max-w-6xl flex-col justify-between gap-6 pt-4 lg:flex-row lg:items-end">
        <div className="space-y-3">
          <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.35em]">
            <span className="h-px w-10 bg-current" />
            <span>ARTISAN ROAST</span>
            <span className="h-px w-10 bg-current" />
          </div>

          <div
            style={{
              opacity: textOpacity,
              transform: `translateY(${textTranslateY}px)`,
            }}
          >
            <h3 className="font-[family-name:var(--font-archivo)] text-2xl font-bold leading-tight tracking-[0.14em] sm:text-3xl">
              {displayItem.nameLines[0]}
              <br />
              {displayItem.nameLines[1]}
            </h3>
            <p className="mt-1 text-xs font-medium opacity-80">
              {displayItem.notes}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => openPoseOrder(displayItem)}
              style={{ borderColor: ink }}
              className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border-2 px-6 py-3 text-xs font-extrabold uppercase tracking-[0.2em] transition-transform hover:scale-105"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>CUSTOMIZE &amp; ORDER · ₹{displayItem.price}</span>
            </button>

            <div className="flex items-center gap-1.5">
              {CAFE_SIGNATURES.map((dot, idx) => (
                <button
                  key={dot.id}
                  type="button"
                  aria-label={`Select ${dot.plainName}`}
                  onClick={() => {
                    setStep(idx);
                    setProgress(idx);
                  }}
                  style={{
                    backgroundColor: idx === floorIdx ? ink : "transparent",
                    borderColor: ink,
                  }}
                  className="h-3 w-3 cursor-pointer rounded-full border transition-all"
                />
              ))}
            </div>
          </div>
        </div>

        {/* Display Brand Wordmark */}
        <div className="text-left lg:text-right">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.22em] opacity-75">
            <Sparkles className="h-3.5 w-3.5" />
            Click Any Cup to Open Order Card
          </span>
          <h2 className="mt-1 font-[family-name:var(--font-dela)] text-3xl leading-none tracking-tight sm:text-5xl lg:text-6xl">
            CODEKALA CAFE
          </h2>
        </div>
      </div>
    </section>
  );
}