"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Coffee,
  Flame,
  Home,
  ShoppingBag,
  Sparkles,
  Ticket,
  Trash2,
  X,
} from "lucide-react";
import { CoffeeBeanLoader } from "@/components/CoffeeBeanLoader";
import { Dock } from "@/components/unlumen-ui/dock";
import {
  MotionNavigationMenu,
  MotionNavigationMenuContent,
  MotionNavigationMenuItem,
  MotionNavigationMenuLink,
  MotionNavigationMenuList,
  MotionNavigationMenuTrigger,
} from "@/components/unlumen-ui/motion-navigation-menu";
import {
  OrbitalImageWheel,
  type OrbitalImageWheelImage,
} from "@/components/unlumen-ui/orbital-image-wheel";
import { CoffeeLazySusanHero } from "@/components/CoffeeLazySusanHero";
import {
  PoseOrderModal,
  type CustomizedOrderPayload,
  type OrderableProduct,
} from "@/components/PoseOrderModal";

gsap.registerPlugin(ScrollTrigger);

const TOTAL_FRAMES = 235;

function getFramePath(index: number) {
  const padded = String(index).padStart(3, "0");
  return `/frames/frame-${padded}.webp`;
}

const SCROLL_BEATS = [
  {
    step: "01 / 04",
    title: "POUR THE SPIRAL.",
    subtitle:
      "Scroll slowly to scrub all 240 macro frames — from raw roasted bean to golden 9-bar crema.",
  },
  {
    step: "02 / 04",
    title: "MICRO-BURR PRECISION.",
    subtitle:
      "Milled seconds before extraction at 93°C so every volatile aromatic note stays intact.",
  },
  {
    step: "03 / 04",
    title: "SILKY VELVET VORTEX.",
    subtitle:
      "Steamed microfoam folds into rich hazelnut crema in a seamless 28-second spiral.",
  },
  {
    step: "04 / 04",
    title: "SERVED AT YOUR TABLE.",
    subtitle:
      "Paired with toasted sourdough melts, artisan cookies, and cold-pressed fruit infusions.",
  },
];

const ORBITAL_MENU_ITEMS: OrbitalImageWheelImage[] = [
  {
    id: "orbital-flat-white",
    src: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=85",
    label: "Signature Flat White",
    subtitle: "9 Bar · Double Ristretto",
    price: "₹165",
    numericPrice: 165,
  },
  {
    id: "orbital-caramel-pourover",
    src: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=85",
    label: "Caramel Pour-Over",
    subtitle: "Single-Estate Chikmagalur",
    price: "₹185",
    numericPrice: 185,
  },
  {
    id: "orbital-alphonso-brew",
    src: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=85",
    label: "Alphonso Cold Brew",
    subtitle: "80ml Concentrate · Zero Sugar",
    price: "₹150",
    numericPrice: 150,
  },
  {
    id: "orbital-sourdough-melt",
    src: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=85",
    label: "Smoked Sourdough Melt",
    subtitle: "Aged Cheddar & Herb Aioli",
    price: "₹210",
    numericPrice: 210,
  },
  {
    id: "orbital-choc-cookie",
    src: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=800&q=85",
    label: "Sea-Salt Choc Cookie",
    subtitle: "70% Dark Couverture Chunk",
    price: "₹110",
    numericPrice: 110,
  },
  {
    id: "orbital-cinnamon-latte",
    src: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=800&q=85",
    label: "Spiced Cinnamon Latte",
    subtitle: "62°C Velvet Microfoam",
    price: "₹175",
    numericPrice: 175,
  },
];

interface CartEntry {
  name: string;
  price: number;
  qty: number;
  destination: string;
}

export default function CodekalaCafePage() {
  const scrollerSectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const frameIndexRef = useRef(0);

  const [loadedCount, setLoadedCount] = useState(0);
  const [activeBeat, setActiveBeat] = useState(0);

  // Active Pose-to-Pose Order Card Modal State
  const [selectedProduct, setSelectedProduct] =
    useState<OrderableProduct | null>(null);

  // Free Token State
  const [guestName, setGuestName] = useState("");
  const [tokenCode, setTokenCode] = useState<string | null>(null);

  // Cart Drawer State
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState<CartEntry[]>([
    {
      name: "Velvet Cappuccino (Regular · Hot)",
      price: 160,
      qty: 1,
      destination: "Table 04",
    },
  ]);

  const handleConfirmPoseOrder = (payload: CustomizedOrderPayload) => {
    const destination =
      payload.serveMode === "Table Service" ? payload.tableNo : "Takeaway Bag";
    setCart((prev) => {
      const existing = prev.find(
        (i) => i.name === payload.name && i.destination === destination,
      );
      if (existing) {
        return prev.map((i) =>
          i.name === payload.name && i.destination === destination
            ? { ...i, qty: i.qty + payload.qty }
            : i,
        );
      }
      return [
        ...prev,
        {
          name: payload.name,
          price: payload.price,
          qty: payload.qty,
          destination,
        },
      ];
    });
    setCartOpen(true);
  };

  // Preload Frame 1 immediately, then batch-load remaining frames
  useEffect(() => {
    const canvas = canvasRef.current;
    const section = scrollerSectionRef.current;
    if (!canvas || !section) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const drawFrame = (index: number) => {
      const img = imagesRef.current[index];
      if (!img || !img.complete || img.naturalWidth === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = canvas.clientWidth || window.innerWidth;
      const ch = canvas.clientHeight || window.innerHeight;
      if (cw === 0 || ch === 0) return;

      if (canvas.width !== cw * dpr || canvas.height !== ch * dpr) {
        canvas.width = cw * dpr;
        canvas.height = ch * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = "#461E1E";
      ctx.fillRect(0, 0, cw, ch);

      const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const dx = (cw - dw) / 2;
      const dy = (ch - dh) / 2;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();
    };

    let cancelled = false;
    const imgs: HTMLImageElement[] = new Array(TOTAL_FRAMES);
    imagesRef.current = imgs;
    let count = 0;

    const loadSingleFrame = (zeroBasedIdx: number): Promise<void> =>
      new Promise((resolve) => {
        if (cancelled) return resolve();
        const img = new Image();
        img.decoding = "async";
        img.src = getFramePath(zeroBasedIdx + 1);
        imgs[zeroBasedIdx] = img;

        img.onload = () => {
          if (cancelled) return resolve();
          count += 1;
          setLoadedCount(count);
          if (zeroBasedIdx === frameIndexRef.current) {
            requestAnimationFrame(() => drawFrame(zeroBasedIdx));
          }
          resolve();
        };

        img.onerror = () => {
          if (zeroBasedIdx === 0) {
            console.error("Failed to load hero frame:", img.src);
          }
          count += 1;
          setLoadedCount(count);
          resolve();
        };
      });

    // Load frame 0 first so hero paints immediately, then load the rest in batches of 12
    (async () => {
      await loadSingleFrame(0);
      const BATCH_SIZE = 12;
      for (let start = 1; start < TOTAL_FRAMES; start += BATCH_SIZE) {
        if (cancelled) break;
        const batch: Promise<void>[] = [];
        for (let i = start; i < Math.min(start + BATCH_SIZE, TOTAL_FRAMES); i++) {
          batch.push(loadSingleFrame(i));
        }
        await Promise.all(batch);
      }
    })();

    const onResize = () => drawFrame(frameIndexRef.current);
    window.addEventListener("resize", onResize);

    const gsapCtx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.4,
        onUpdate: (self) => {
          const idx = Math.min(
            TOTAL_FRAMES - 1,
            Math.floor(self.progress * (TOTAL_FRAMES - 1)),
          );
          if (idx !== frameIndexRef.current) {
            frameIndexRef.current = idx;
            requestAnimationFrame(() => drawFrame(idx));
          }

          const beatIdx = Math.min(
            SCROLL_BEATS.length - 1,
            Math.floor(self.progress * SCROLL_BEATS.length),
          );
          setActiveBeat(beatIdx);
        },
      });
    }, scrollerSectionRef);

    return () => {
      cancelled = true;
      window.removeEventListener("resize", onResize);
      gsapCtx.revert();
    };
  }, []);

  const totalAmount = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  const totalCount = cart.reduce((acc, item) => acc + item.qty, 0);
  const beat = SCROLL_BEATS[activeBeat];
  const loadProgress = Math.min(
    100,
    Math.round((loadedCount / TOTAL_FRAMES) * 100),
  );

  return (
    <div className="min-h-screen bg-[#461E1E] text-[#F7EFE2]">
      <CoffeeBeanLoader
        progress={loadProgress}
        isReady={loadedCount >= TOTAL_FRAMES}
      />

      {/* Fully Translucent & Blurry Floating Glass Header */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-transparent backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
          <a
            href="#frame-story"
            className="flex items-center gap-2.5 font-[family-name:var(--font-dela)] text-base tracking-tight text-[#F7EFE2] drop-shadow-xs sm:text-lg"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E86A24] text-[#F7EFE2]">
              <Coffee className="h-4 w-4" />
            </span>
            <span>CODEKALA CAFE</span>
          </a>

          <MotionNavigationMenu className="hidden md:flex">
            <MotionNavigationMenuList>
              <MotionNavigationMenuItem value="story">
                <MotionNavigationMenuTrigger className="text-[#F7EFE2] hover:text-[#E86A24]">
                  Brew Story
                </MotionNavigationMenuTrigger>
                <MotionNavigationMenuContent>
                  <div className="grid w-[320px] gap-2 p-2">
                    <MotionNavigationMenuLink href="#frame-story">
                      <span className="font-bold text-[#461E1E]">
                        240-Frame Extraction Scrub
                      </span>
                      <span className="text-xs text-[#36454F]">
                        Scroll through every frame of our pour
                      </span>
                    </MotionNavigationMenuLink>
                    <MotionNavigationMenuLink href="#signature-carousel">
                      <span className="font-bold text-[#461E1E]">
                        Lazy-Susan Signatures
                      </span>
                      <span className="text-xs text-[#36454F]">
                        Tap any cup to customize &amp; order
                      </span>
                    </MotionNavigationMenuLink>
                  </div>
                </MotionNavigationMenuContent>
              </MotionNavigationMenuItem>

              <MotionNavigationMenuItem value="menu">
                <MotionNavigationMenuTrigger className="text-[#F7EFE2] hover:text-[#E86A24]">
                  Menu Wheel
                </MotionNavigationMenuTrigger>
                <MotionNavigationMenuContent>
                  <div className="grid w-[300px] gap-2 p-2">
                    <MotionNavigationMenuLink href="#orbital-menu">
                      <span className="font-bold text-[#461E1E]">
                        Orbital Roastery Wheel
                      </span>
                      <span className="text-xs text-[#36454F]">
                        Interactive wheel &amp; full 3D menu page
                      </span>
                    </MotionNavigationMenuLink>
                    <MotionNavigationMenuLink href="/menu">
                      <span className="font-bold text-[#E86A24]">
                        Open Full 3D Menu →
                      </span>
                      <span className="text-xs text-[#36454F]">
                        Browse all categories &amp; table ordering
                      </span>
                    </MotionNavigationMenuLink>
                  </div>
                </MotionNavigationMenuContent>
              </MotionNavigationMenuItem>

              <MotionNavigationMenuItem value="tokens">
                <MotionNavigationMenuTrigger className="text-[#F7EFE2] hover:text-[#E86A24]">
                  Free Token
                </MotionNavigationMenuTrigger>
                <MotionNavigationMenuContent>
                  <div className="w-[280px] p-2">
                    <MotionNavigationMenuLink href="#token-pass">
                      <span className="font-bold text-[#E86A24]">
                        Claim Counter Reward Pass
                      </span>
                      <span className="text-xs text-[#36454F]">
                        Generate a KALA-XXXX code for a free treat
                      </span>
                    </MotionNavigationMenuLink>
                  </div>
                </MotionNavigationMenuContent>
              </MotionNavigationMenuItem>
            </MotionNavigationMenuList>
          </MotionNavigationMenu>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#E86A24] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#F7EFE2] shadow-md transition-transform hover:scale-105"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Bag ({totalCount})</span>
          </button>
        </div>
      </header>

      {/* SECTION 1: 240-Frame Scroll-Scrubbed Canvas */}
      <section
        ref={scrollerSectionRef}
        id="frame-story"
        className="relative h-[450vh] w-full bg-[#461E1E]"
      >
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <canvas
            ref={canvasRef}
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#461E1E]/90 via-[#461E1E]/25 to-[#461E1E]/55"
          />

          {/* Static Codeकला STUDIO Logo covering the bottom-right watermark */}
          <div className="pointer-events-none absolute bottom-4 right-4 z-30 flex items-center gap-2.5 rounded-2xl border border-[#F7EFE2]/20 bg-[#F7EFE2]/95 px-3 py-2 shadow-[0_12px_32px_rgba(0,0,0,0.45)] backdrop-blur-md sm:bottom-6 sm:right-6">
            <img
              src="/codekala-studio-logo.jpeg"
              alt="Codeकला STUDIO"
              className="h-10 w-10 rounded-xl object-cover sm:h-12 sm:w-12"
            />
            <div className="pr-1 leading-none">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#461E1E]/70">
                Crafted By
              </p>
              <p className="mt-0.5 text-xs font-extrabold tracking-tight text-[#461E1E] sm:text-sm">
                Codeकला <span className="text-[#C8232C]">STUDIO</span>
              </p>
            </div>
          </div>

          <div className="relative z-20 mx-auto flex h-full max-w-6xl flex-col justify-between px-6 pb-24 pt-28 sm:px-10">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#E86A24]/50 bg-[#461E1E]/70 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.22em] text-[#E86A24] backdrop-blur-md">
                <Flame className="h-3.5 w-3.5" />
                BEAT {beat.step}
              </span>

              <span className="hidden rounded-full border border-[#F7EFE2]/20 bg-[#461E1E]/65 px-3.5 py-1 font-mono text-xs text-[#F7EFE2]/80 backdrop-blur-md sm:inline-block">
                9 BAR · 93°C · 240 FRAMES
              </span>
            </div>

            <div className="max-w-2xl">
              <h1 className="font-[family-name:var(--font-dela)] text-4xl leading-[1.05] tracking-tight text-[#F7EFE2] drop-shadow-md sm:text-6xl lg:text-7xl">
                {beat.title}
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#F7EFE2]/90 sm:text-base">
                {beat.subtitle}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Marble Lazy-Susan Rotating Signature Menu (Click any bowl to open Pose Order Card) */}
      <CoffeeLazySusanHero
        onSelectProduct={(product) => setSelectedProduct(product)}
      />

      {/* SECTION 3: Orbital Image Wheel Menu (Click any card to open Pose Order Card) */}
      <OrbitalImageWheel
        images={ORBITAL_MENU_ITEMS}
        onSelectOrder={(item) =>
          setSelectedProduct({
            id: item.id ?? item.label ?? "craft-item",
            name: item.label ?? "Codekala Craft Brew",
            subtitle: item.subtitle ?? "Artisan Preparation",
            price:
              item.numericPrice ??
              (Number((item.price ?? "180").replace(/[^0-9]/g, "")) || 180),
            image: item.src,
            category: "Orbital Roastery Wheel",
            notes: item.subtitle,
          })
        }
      />

      {/* SECTION 4: Free Counter Reward Token Section */}
      <section
        id="token-pass"
        className="border-t border-[#F7EFE2]/10 bg-[#461E1E] px-6 py-24 pb-36 text-[#F7EFE2] sm:px-10"
      >
        <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-10 rounded-3xl border border-[#F7EFE2]/15 bg-[#36454F]/45 p-8 backdrop-blur-md lg:grid-cols-12 sm:p-12">
          <div className="space-y-3 lg:col-span-6">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-[#E86A24]">
              <Ticket className="h-4 w-4" />
              Loyalty Counter Pass
            </span>
            <h2 className="font-[family-name:var(--font-dela)] text-3xl leading-tight sm:text-4xl">
              CLAIM YOUR FREE CAFE TOKEN.
            </h2>
            <p className="text-sm leading-relaxed text-[#F7EFE2]/80">
              Show your instant code at the Codekala Cafe counter to unlock a
              complimentary Sea-Salt Chocolate Cookie or 15% off your first
              espresso pour.
            </p>
          </div>

          <div className="lg:col-span-6">
            {!tokenCode ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!guestName.trim()) return;
                  setTokenCode(`KALA-${Math.floor(1000 + Math.random() * 9000)}`);
                }}
                className="space-y-4 rounded-2xl bg-[#F7EFE2] p-6 text-[#461E1E]"
              >
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Sudipta Roy"
                    className="mt-1.5 w-full rounded-xl border border-[#461E1E]/20 bg-white px-4 py-3 text-sm text-[#461E1E] focus:border-[#E86A24] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#E86A24] px-6 py-3.5 text-xs font-bold uppercase tracking-widest text-[#F7EFE2] transition-colors hover:bg-[#461E1E]"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Generate Free Pass</span>
                </button>
              </form>
            ) : (
              <div className="rounded-2xl border-2 border-[#E86A24] bg-[#F7EFE2] p-6 text-center text-[#461E1E]">
                <p className="text-xs font-bold uppercase tracking-widest text-[#E86A24]">
                  Active Counter Pass · {guestName}
                </p>
                <p className="mt-2 font-mono text-3xl font-extrabold tracking-wider">
                  {tokenCode}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setTokenCode(null);
                    setGuestName("");
                  }}
                  className="mt-3 cursor-pointer text-xs font-bold underline"
                >
                  Reset Pass
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Pose-to-Pose Customizer & Order Card Modal */}
      <PoseOrderModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onConfirmOrder={handleConfirmPoseOrder}
      />

      {/* Floating Bottom Mac-Style Dock Navigation */}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center">
        <Dock
          className="pointer-events-auto border-[#461E1E]/20 bg-[#F7EFE2]/90 text-[#461E1E]"
          items={[
            {
              icon: <Home />,
              label: "240-Frame Story",
              href: "#frame-story",
            },
            {
              icon: <Coffee />,
              label: "Signature Carousel",
              href: "#signature-carousel",
            },
            {
              icon: <Sparkles />,
              label: "Orbital Menu",
              href: "#orbital-menu",
              separator: true,
            },
            {
              icon: <Ticket />,
              label: "Free Token",
              href: "#token-pass",
            },
            {
              icon: <ShoppingBag />,
              label: `Order Bag (${totalCount})`,
              onClick: () => setCartOpen(true),
            },
          ]}
        />
      </div>

      {/* Slide-Over Cart & Table Order Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-md flex-col justify-between bg-[#F7EFE2] p-6 text-[#461E1E] shadow-2xl">
            <div>
              <div className="flex items-center justify-between border-b border-[#461E1E]/15 pb-4">
                <h3 className="font-[family-name:var(--font-dela)] text-lg">
                  TABLE &amp; BAG ({totalCount})
                </h3>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="cursor-pointer rounded-full p-2 hover:bg-[#461E1E]/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-6 max-h-[60vh] space-y-3 overflow-y-auto pr-1">
                {cart.length === 0 ? (
                  <p className="text-sm text-[#36454F]">
                    Tap any cup or card to customize your order.
                  </p>
                ) : (
                  cart.map((item, idx) => (
                    <div
                      key={`${item.name}-${item.destination}-${idx}`}
                      className="flex items-center justify-between rounded-2xl border border-[#461E1E]/10 bg-white p-3.5"
                    >
                      <div>
                        <span className="inline-block rounded-full bg-[#36454F] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F7EFE2]">
                          {item.destination}
                        </span>
                        <p className="mt-1 text-sm font-bold">{item.name}</p>
                        <p className="font-mono text-xs text-[#36454F]">
                          ₹{item.price} × {item.qty} = ₹{item.price * item.qty}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setCart((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="cursor-pointer p-1.5 text-[#E86A24] hover:opacity-75"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="border-t border-[#461E1E]/15 pt-4">
              <div className="flex items-center justify-between text-base font-bold">
                <span>Total</span>
                <span className="font-mono text-lg text-[#E86A24]">
                  ₹{totalAmount}
                </span>
              </div>
              <a
                href={`https://wa.me/919876543210?text=${encodeURIComponent(
                  `Hi Codekala Cafe! Order: ${cart
                    .map((c) => `[${c.destination}] ${c.name} x${c.qty}`)
                    .join(", ")} (Total: ₹${totalAmount})`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex min-h-12 w-full items-center justify-center rounded-2xl bg-[#E86A24] py-3.5 text-xs font-extrabold uppercase tracking-widest text-[#F7EFE2] transition-colors hover:bg-[#461E1E]"
              >
                Confirm &amp; Send Order
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}