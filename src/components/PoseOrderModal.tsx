"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  Flame,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface OrderableProduct {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  image: string;
  category?: string;
  notes?: string;
}

export interface CustomizedOrderPayload {
  name: string;
  price: number;
  qty: number;
  size: "Small" | "Regular" | "Large";
  serveMode: "Table Service" | "Takeaway Bag";
  tableNo: string;
  tempOrStyle: "Hot" | "Iced";
}

export function PoseOrderModal({
  product,
  onClose,
  onConfirmOrder,
}: {
  product: OrderableProduct | null;
  onClose: () => void;
  onConfirmOrder: (payload: CustomizedOrderPayload) => void;
}) {
  const [size, setSize] = useState<"Small" | "Regular" | "Large">("Regular");
  const [tempOrStyle, setTempOrStyle] = useState<"Hot" | "Iced">("Hot");
  const [serveMode, setServeMode] = useState<"Table Service" | "Takeaway Bag">(
    "Table Service",
  );
  const [tableNo, setTableNo] = useState("Table 04");
  const [qty, setQty] = useState(1);
  const [submitted, setSubmitted] = useState(false);

  if (!product) return null;

  const sizeDelta = size === "Small" ? -20 : size === "Large" ? 30 : 0;
  const unitPrice = Math.max(80, product.price + sizeDelta);
  const totalPrice = unitPrice * qty;

  const handleSubmit = (mode: "Table Service" | "Takeaway Bag") => {
    setServeMode(mode);
    setSubmitted(true);
    onConfirmOrder({
      name: `${product.name} (${size} · ${tempOrStyle})`,
      price: unitPrice,
      qty,
      size,
      serveMode: mode,
      tableNo,
      tempOrStyle,
    });
    window.setTimeout(() => {
      setSubmitted(false);
      setQty(1);
      onClose();
    }, 550);
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-100 flex items-center justify-center bg-black/65 p-4 backdrop-blur-md"
        onClick={onClose}
      >
        <motion.div
          key={product.id}
          initial={{ opacity: 0, scale: 0.9, y: 28, rotateX: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          transition={{ type: "spring", stiffness: 380, damping: 28 }}
          onClick={(e) => e.stopPropagation()}
          style={{ perspective: "1200px" }}
          className="relative w-full max-w-xl overflow-hidden rounded-3xl border-2 border-[#C19A6B]/50 bg-[#F7EFE2] text-[#461E1E] shadow-[0_10px_0_#C19A6B,0_20px_0_#36454F,0_32px_64px_rgba(0,0,0,0.65)]"
        >
          {/* Top Hero Visual */}
          <div className="relative h-56 w-full overflow-hidden bg-[#461E1E] sm:h-64">
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#461E1E] via-[#461E1E]/35 to-transparent" />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close order card"
              className="absolute right-4 top-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#461E1E]/80 text-[#F7EFE2] backdrop-blur-md transition-transform hover:scale-105 hover:bg-[#E86A24]"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E86A24] px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest text-[#F7EFE2]">
                  <Sparkles className="h-3 w-3" />
                  {product.category ?? "Artisan Craft"}
                </span>
                <h3 className="mt-1.5 font-[family-name:var(--font-dela)] text-2xl leading-tight text-[#F7EFE2] sm:text-3xl">
                  {product.name}
                </h3>
              </div>
              <span className="shrink-0 rounded-2xl bg-[#F7EFE2] px-4 py-2 font-mono text-lg font-extrabold text-[#461E1E] shadow-lg">
                ₹{unitPrice}
              </span>
            </div>
          </div>

          {/* Pose-to-Pose Customization Controls */}
          <div className="space-y-5 p-6">
            <p className="text-xs leading-relaxed text-[#36454F]">
              {product.notes ?? product.subtitle}
            </p>

            {/* Size & Temperature Row */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#461E1E]/75">
                  Cup / Portion Size
                </label>
                <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                  {(["Small", "Regular", "Large"] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      className={cn(
                        "min-h-10 cursor-pointer rounded-xl border text-xs font-bold transition-all",
                        size === s
                          ? "border-[#461E1E] bg-[#461E1E] text-[#F7EFE2]"
                          : "border-[#461E1E]/20 bg-white text-[#461E1E] hover:border-[#E86A24]",
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#461E1E]/75">
                  Preparation Style
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                  {(["Hot", "Iced"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTempOrStyle(t)}
                      className={cn(
                        "flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border text-xs font-bold transition-all",
                        tempOrStyle === t
                          ? "border-[#E86A24] bg-[#E86A24] text-[#F7EFE2]"
                          : "border-[#461E1E]/20 bg-white text-[#461E1E] hover:border-[#E86A24]",
                      )}
                    >
                      <Flame className="h-3.5 w-3.5" />
                      <span>{t}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Table Selector & Quantity Stepper */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#461E1E]/15 bg-white p-3.5">
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-bold text-[#36454F]">
                  Serve At:
                </span>
                <select
                  aria-label="Choose table"
                  value={tableNo}
                  onChange={(e) => setTableNo(e.target.value)}
                  className="h-9 rounded-xl border border-[#461E1E]/20 bg-[#F7EFE2] px-3 text-xs font-extrabold text-[#461E1E] focus:border-[#E86A24] focus:outline-none"
                >
                  <option value="Table 01">Table 01</option>
                  <option value="Table 02">Table 02</option>
                  <option value="Table 04">Table 04</option>
                  <option value="Table 07">Table 07</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#461E1E]/20 bg-[#F7EFE2] hover:bg-[#461E1E] hover:text-[#F7EFE2]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-7 text-center font-mono text-sm font-extrabold">
                  {qty}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty((q) => q + 1)}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#461E1E]/20 bg-[#F7EFE2] hover:bg-[#461E1E] hover:text-[#F7EFE2]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Fitts's Law Oversized Order Buttons */}
            {submitted ? (
              <div className="flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-emerald-700 text-sm font-extrabold uppercase tracking-widest text-white">
                <Check className="h-5 w-5" />
                <span>
                  Sent to {serveMode === "Table Service" ? tableNo : "Bag"}!
                </span>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => handleSubmit("Table Service")}
                  className="flex min-h-13 cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-[#461E1E] bg-transparent px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-[#461E1E] transition-all hover:bg-[#461E1E] hover:text-[#F7EFE2] active:scale-95"
                >
                  <UtensilsCrossed className="h-4 w-4" />
                  <span>Order to {tableNo} · ₹{totalPrice}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSubmit("Takeaway Bag")}
                  className="flex min-h-13 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#E86A24] px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-[#F7EFE2] shadow-[0_8px_22px_rgba(232,106,36,0.4)] transition-all hover:bg-[#461E1E] active:scale-95"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>Add to Bag · ₹{totalPrice}</span>
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}