"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Coffee,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Category =
  | "All"
  | "Espresso & Hot"
  | "Cold Brews"
  | "Sourdough & Bakes"
  | "Desserts";

interface MenuItem {
  id: string;
  name: string;
  category: Exclude<Category, "All">;
  price: number;
  volume: string;
  badge?: string;
  description: string;
  image: string;
}

const MENU_ITEMS: MenuItem[] = [
  {
    id: "velvet-cappuccino",
    name: "Velvet Cappuccino",
    category: "Espresso & Hot",
    price: 160,
    volume: "220 ml · 9 Bar",
    badge: "Bestseller",
    description:
      "Double Chikmagalur ristretto folded into glossy 62°C microfoam with dark cocoa dust.",
    image:
      "https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=800&q=85",
  },
  {
    id: "signature-flat-white",
    name: "Signature Flat White",
    category: "Espresso & Hot",
    price: 165,
    volume: "180 ml · Double Shot",
    description:
      "Velvety textured whole or oat milk poured over a syrupy double-origin espresso base.",
    image:
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=85",
  },
  {
    id: "charcoal-honey-cortado",
    name: "Charcoal Honey Cortado",
    category: "Espresso & Hot",
    price: 175,
    volume: "140 ml · Ristretto",
    badge: "Chef's Pick",
    description:
      "Equal parts bold espresso and warm silky milk kissed with wildflower forest honey.",
    image:
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=85",
  },
  {
    id: "blood-orange-cold-brew",
    name: "Blood Orange Cold Brew",
    category: "Cold Brews",
    price: 190,
    volume: "300 ml · 18h Steep",
    badge: "Signature",
    description:
      "18-hour slow-steeped single-estate cold brew shaken over ice with Valencia orange zest.",
    image:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=85",
  },
  {
    id: "alphonso-cold-brew",
    name: "Alphonso Mango Infusion",
    category: "Cold Brews",
    price: 180,
    volume: "250 ml · Cold Pressed",
    description:
      "Ratnagiri Alphonso puree layered beneath crisp floral cold brew concentrate.",
    image:
      "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=85",
  },
  {
    id: "smoked-paneer-sourdough",
    name: "Smoked Paneer Sourdough Melt",
    category: "Sourdough & Bakes",
    price: 220,
    volume: "240 g · Wild Levain",
    badge: "Fresh Bake",
    description:
      "Char-grilled cottage cheese, caramelized onions, aged cheddar, and roasted garlic aioli.",
    image:
      "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=85",
  },
  {
    id: "truffle-mushroom-toast",
    name: "Truffle Mushroom Brioche",
    category: "Sourdough & Bakes",
    price: 235,
    volume: "210 g · Warm",
    description:
      "Sautéed wild button and shiitake mushrooms on butter-toasted brioche with thyme.",
    image:
      "https://images.unsplash.com/photo-1525351484163-7529414342d8?auto=format&fit=crop&w=800&q=85",
  },
  {
    id: "sea-salt-choc-cookie",
    name: "Sea-Salt Dark Choc Cookie",
    category: "Desserts",
    price: 110,
    volume: "95 g · Warm Center",
    badge: "Pair w/ Espresso",
    description:
      "70% dark couverture chocolate chunks baked crisp at the edges and gooey in the center.",
    image:
      "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=800&q=85",
  },
  {
    id: "tiramisu-affogato",
    name: "Espresso Tiramisu Cup",
    category: "Desserts",
    price: 210,
    volume: "160 g · Chilled",
    description:
      "Mascarpone cream layered with espresso-soaked savoiardi and Valrhona cocoa powder.",
    image:
      "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=800&q=85",
  },
];

const CATEGORIES: Category[] = [
  "All",
  "Espresso & Hot",
  "Cold Brews",
  "Sourdough & Bakes",
  "Desserts",
];

/**
 * Solid Drawing 3D Menu Card:
 * Volumetric multi-layer thickness, mouse-reactive 3D tilt, specular lighting,
 * and oversized Fitts's Law action buttons with Doherty-threshold (<100ms) feedback.
 */
function Solid3DMenuCard({
  item,
  justAdded,
  onAdd,
}: {
  item: MenuItem;
  justAdded: boolean;
  onAdd: (item: MenuItem, mode: "table" | "bag") => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 14,
      ry: (px - 0.5) * 14,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  return (
    <div style={{ perspective: "1100px" }} className="h-full">
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transformStyle: "preserve-3d",
        }}
        className="group relative flex h-full flex-col justify-between rounded-3xl border-2 border-[#461E1E]/15 bg-[#F7EFE2] p-5 text-[#461E1E] shadow-[0_6px_0_#C19A6B,0_14px_0_#36454F,0_24px_42px_rgba(0,0,0,0.45)] transition-transform duration-150 ease-out"
      >
        {/* Dynamic Specular Glare Overlay */}
        <div
          aria-hidden="true"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.38) 0%, transparent 62%)`,
          }}
          className="pointer-events-none absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        />

        <div>
          {/* 3D Floating Image Frame */}
          <div
            style={{ transform: "translateZ(28px)" }}
            className="relative h-52 w-full overflow-hidden rounded-2xl border-2 border-[#461E1E]/15 bg-[#461E1E] shadow-[0_14px_26px_rgba(70,30,30,0.3)]"
          >
            <img
              src={item.image}
              alt={item.name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {item.badge && (
              <span className="absolute left-3 top-3 rounded-full bg-[#E86A24] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#F7EFE2] shadow-md">
                {item.badge}
              </span>
            )}
            <span className="absolute bottom-3 right-3 rounded-full bg-[#461E1E]/90 px-3 py-1 font-mono text-xs font-bold text-[#F7EFE2] backdrop-blur-xs">
              {item.volume}
            </span>
          </div>

          {/* Card Title & Price */}
          <div
            style={{ transform: "translateZ(18px)" }}
            className="mt-5 flex items-start justify-between gap-3"
          >
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E86A24]">
                {item.category}
              </span>
              <h3 className="mt-0.5 text-xl font-extrabold leading-tight text-[#461E1E]">
                {item.name}
              </h3>
            </div>
            <span className="shrink-0 rounded-xl bg-[#461E1E] px-3 py-1.5 font-mono text-base font-extrabold text-[#F7EFE2] shadow-sm">
              ₹{item.price}
            </span>
          </div>

          <p
            style={{ transform: "translateZ(12px)" }}
            className="mt-2.5 text-xs leading-relaxed text-[#36454F]"
          >
            {item.description}
          </p>
        </div>

        {/* Fitts's Law Oversized Action Targets + Doherty Threshold Instant Confirmation */}
        <div
          style={{ transform: "translateZ(24px)" }}
          className="mt-6 grid grid-cols-2 gap-2.5 pt-2"
        >
          <button
            type="button"
            onClick={() => onAdd(item, "table")}
            className={cn(
              "flex min-h-12 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border-2 px-3 py-3 text-xs font-extrabold uppercase tracking-wider transition-all duration-100 active:scale-95",
              justAdded
                ? "border-emerald-700 bg-emerald-700 text-white"
                : "border-[#461E1E] bg-transparent text-[#461E1E] hover:bg-[#461E1E] hover:text-[#F7EFE2]",
            )}
          >
            {justAdded ? (
              <>
                <Check className="h-4 w-4" />
                <span>Added!</span>
              </>
            ) : (
              <>
                <UtensilsCrossed className="h-4 w-4" />
                <span>Add to Table</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onAdd(item, "bag")}
            className="flex min-h-12 cursor-pointer items-center justify-center gap-1.5 rounded-2xl bg-[#E86A24] px-3 py-3 text-xs font-extrabold uppercase tracking-wider text-[#F7EFE2] shadow-[0_6px_16px_rgba(232,106,36,0.35)] transition-all duration-100 hover:bg-[#461E1E] active:scale-95"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Add to Bag</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface OrderLine {
  item: MenuItem;
  qty: number;
  mode: "table" | "bag";
}

export default function FullMenuPage() {
  const [selectedCategory, setSelectedCategory] = useState<Category>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [tableNumber, setTableNumber] = useState("Table 04");
  const [orderLines, setOrderLines] = useState<OrderLine[]>([
    { item: MENU_ITEMS[0], qty: 1, mode: "table" },
  ]);
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const [orderConfirmed, setOrderConfirmed] = useState(false);

  // Instant Doherty Threshold (<100ms) filtering
  const filteredItems = useMemo(() => {
    return MENU_ITEMS.filter((item) => {
      const matchesCategory =
        selectedCategory === "All" || item.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [selectedCategory, searchQuery]);

  const handleAdd = (item: MenuItem, mode: "table" | "bag") => {
    setOrderConfirmed(false);
    setOrderLines((prev) => {
      const idx = prev.findIndex(
        (l) => l.item.id === item.id && l.mode === mode,
      );
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [...prev, { item, qty: 1, mode }];
    });

    // Immediate < 100ms visual confirmation pulse
    setRecentlyAddedId(item.id);
    window.setTimeout(() => {
      setRecentlyAddedId((cur) => (cur === item.id ? null : cur));
    }, 650);
  };

  const updateQty = (index: number, delta: number) => {
    setOrderLines((prev) => {
      const next = [...prev];
      const updated = next[index].qty + delta;
      if (updated <= 0) {
        next.splice(index, 1);
      } else {
        next[index] = { ...next[index], qty: updated };
      }
      return next;
    });
  };

  const totalItems = orderLines.reduce((acc, l) => acc + l.qty, 0);
  const subtotal = orderLines.reduce((acc, l) => acc + l.item.price * l.qty, 0);

  return (
    <div className="min-h-screen bg-[#461E1E] text-[#F7EFE2]">
      {/* Jakob's Law: Familiar Top Storefront Bar */}
      <header className="sticky top-0 z-40 border-b border-[#F7EFE2]/15 bg-[#461E1E]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#F7EFE2]/25 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#F7EFE2] transition-colors hover:border-[#E86A24] hover:text-[#E86A24]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Story</span>
            </Link>

            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E86A24] text-[#F7EFE2]">
                <Coffee className="h-4 w-4" />
                
              </span>
              <span className="font-[family-name:var(--font-dela)] text-lg tracking-tight">
                CODEKALA MENU
              </span>
            </div>
          </div>

          {/* Instant Search Input */}
          <div className="relative w-full sm:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#F7EFE2]/50" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search espresso, cold brew, sourdough..."
              className="h-11 w-full rounded-full border border-[#F7EFE2]/20 bg-[#36454F]/50 pl-10 pr-4 text-xs text-[#F7EFE2] placeholder:text-[#F7EFE2]/50 focus:border-[#E86A24] focus:outline-none"
            />
          </div>
        </div>

        {/* Jakob's Law: Familiar Horizontal Category Filter Tabs */}
        <div className="border-t border-[#F7EFE2]/10 bg-[#36454F]/35">
          <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-3 sm:px-8">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={cn(
                    "min-h-10 shrink-0 cursor-pointer rounded-full px-5 py-2 text-xs font-bold uppercase tracking-wider transition-all duration-100",
                    active
                      ? "bg-[#E86A24] text-[#F7EFE2] shadow-md"
                      : "bg-[#461E1E]/60 text-[#F7EFE2]/75 hover:bg-[#461E1E] hover:text-[#F7EFE2]",
                  )}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content Grid: 3D Solid Drawing Menu Cards + Sticky Order Panel */}
      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-10 sm:px-8 lg:grid-cols-12">
        {/* Left 8 Columns: 3D Solid Drawing Menu Grid */}
        <div className="lg:col-span-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.22em] text-[#E86A24]">
                <Sparkles className="h-3.5 w-3.5" />
                3D Solid Craft Menu
              </span>
              <h1 className="mt-1 font-[family-name:var(--font-dela)] text-2xl sm:text-3xl">
                {selectedCategory === "All"
                  ? "ALL ARTISAN PREPARATIONS"
                  : selectedCategory.toUpperCase()}
              </h1>
            </div>
            <span className="font-mono text-xs text-[#F7EFE2]/70">
              {filteredItems.length} items
            </span>
          </div>

          {filteredItems.length === 0 ? (
            <div className="rounded-3xl border border-[#F7EFE2]/15 bg-[#36454F]/35 p-12 text-center">
              <p className="text-base font-bold">No matching items found.</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("All");
                  setSearchQuery("");
                }}
                className="mt-4 min-h-11 cursor-pointer rounded-full bg-[#E86A24] px-6 py-2.5 text-xs font-bold uppercase tracking-widest text-[#F7EFE2]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
              {filteredItems.map((item) => (
                <Solid3DMenuCard
                  key={item.id}
                  item={item}
                  justAdded={recentlyAddedId === item.id}
                  onAdd={handleAdd}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right 4 Columns: Fitts's Law Ergonomic Table & Bag Checkout Panel */}
        <aside className="lg:col-span-4">
          <div className="sticky top-36 rounded-3xl border-2 border-[#C19A6B]/40 bg-[#F7EFE2] p-6 text-[#461E1E] shadow-[0_24px_48px_rgba(0,0,0,0.45)]">
            <div className="flex items-center justify-between border-b border-[#461E1E]/15 pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E86A24]">
                  Instant Live Order
                </span>
                <h2 className="font-[family-name:var(--font-dela)] text-xl">
                  TABLE &amp; BAG ({totalItems})
                </h2>
              </div>

              <select
                aria-label="Select Table"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                className="h-10 rounded-xl border border-[#461E1E]/20 bg-white px-3 text-xs font-bold text-[#461E1E] focus:border-[#E86A24] focus:outline-none"
              >
                <option value="Table 01">Table 01</option>
                <option value="Table 02">Table 02</option>
                <option value="Table 04">Table 04</option>
                <option value="Table 07">Table 07</option>
                <option value="Takeaway Bag">Takeaway Bag</option>
              </select>
            </div>

            {/* Order Lines */}
            <div className="mt-5 max-h-[340px] space-y-3 overflow-y-auto pr-1">
              {orderLines.length === 0 ? (
                <p className="py-8 text-center text-xs text-[#36454F]">
                  Tap &ldquo;Add to Table&rdquo; or &ldquo;Add to Bag&rdquo; on
                  any 3D card to start your order.
                </p>
              ) : (
                orderLines.map((line, idx) => (
                  <div
                    key={`${line.item.id}-${line.mode}`}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#461E1E]/10 bg-white p-3.5 shadow-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                          line.mode === "table"
                            ? "bg-[#36454F] text-[#F7EFE2]"
                            : "bg-[#E86A24]/15 text-[#E86A24]",
                        )}
                      >
                        {line.mode === "table" ? tableNumber : "Takeaway Bag"}
                      </span>
                      <p className="mt-1 truncate text-sm font-extrabold">
                        {line.item.name}
                      </p>
                      <p className="font-mono text-xs text-[#36454F]">
                        ₹{line.item.price} × {line.qty} = ₹
                        {line.item.price * line.qty}
                      </p>
                    </div>

                    {/* Large Fitts's Law Quantity Steppers */}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => updateQty(idx, -1)}
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#461E1E]/20 bg-[#F7EFE2] text-[#461E1E] hover:bg-[#461E1E] hover:text-[#F7EFE2]"
                      >
                        {line.qty === 1 ? (
                          <Trash2 className="h-3.5 w-3.5 text-[#E86A24]" />
                        ) : (
                          <Minus className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <span className="w-6 text-center font-mono text-xs font-bold">
                        {line.qty}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => updateQty(idx, 1)}
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#461E1E]/20 bg-[#F7EFE2] text-[#461E1E] hover:bg-[#461E1E] hover:text-[#F7EFE2]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Totals & Oversized Fitts's Law Primary CTA */}
            <div className="mt-6 border-t border-[#461E1E]/15 pt-4">
              <div className="flex items-center justify-between text-xs text-[#36454F]">
                <span>Items Total</span>
                <span className="font-mono font-bold">₹{subtotal}</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-base font-extrabold">
                <span>Payable Total</span>
                <span className="font-mono text-lg text-[#E86A24]">
                  ₹{subtotal}
                </span>
              </div>

              {orderConfirmed ? (
                <div className="mt-4 rounded-2xl bg-emerald-700 p-4 text-center text-[#F7EFE2]">
                  <p className="text-xs font-extrabold uppercase tracking-wider">
                    Order Sent to Barista Station!
                  </p>
                  <p className="mt-1 text-[11px] opacity-90">
                    Preparing for {tableNumber} · Est. 6 mins
                  </p>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={orderLines.length === 0}
                  onClick={() => setOrderConfirmed(true)}
                  className="mt-4 flex min-h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#E86A24] px-6 py-4 text-sm font-extrabold uppercase tracking-widest text-[#F7EFE2] shadow-[0_10px_24px_rgba(232,106,36,0.4)] transition-all duration-100 hover:bg-[#461E1E] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span>Confirm &amp; Place Order · ₹{subtotal}</span>
                </button>
              )}
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}