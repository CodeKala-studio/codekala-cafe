"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { MotionSubtitle } from "@/components/unlumen-ui/motion-subtitle";

gsap.registerPlugin(ScrollTrigger);

export interface OrbitalImageWheelImage {
  id?: string;
  src: string;
  alt?: string;
  label?: string;
  subtitle?: string;
  price?: string;
  numericPrice?: number;
}

export interface OrbitalImageWheelProps {
  images: OrbitalImageWheelImage[];
  turns?: number;
  blur?: number;
  dim?: number;
  brightnessBoost?: number;
  darknessStrength?: number;
  minSaturation?: number;
  saturationStrength?: number;
  focusSpread?: number;
  scaleEffect?: number;
  scrollSensitivity?: number;
  itemWidth?: number;
  itemHeight?: number;
  wheelSize?: number;
  cropRatio?: number;
  scrollLength?: number;
  captionOffset?: number;
  showCaption?: boolean;
  subtitleDirection?: "top" | "bottom";
  subtitleSpeed?: number;
  subtitleStagger?: number;
  scrollContainerRef?: RefObject<HTMLElement | null>;
  className?: string;
  onSelectOrder?: (item: OrbitalImageWheelImage) => void;
}

const DEFAULT_TURNS = 1.5;
const DEFAULT_BLUR = 1;
const DEFAULT_DIM = 82;
const DEFAULT_BRIGHTNESS_BOOST = 12;
const DEFAULT_DARKNESS_STRENGTH = 0.85;
const DEFAULT_MIN_SATURATION = 85;
const DEFAULT_SATURATION_STRENGTH = 0.45;
const DEFAULT_FOCUS_SPREAD = 0.46;
const DEFAULT_SCALE_EFFECT = 0.1;
const DEFAULT_SCROLL_SENSITIVITY = 0.85;
const DEFAULT_ITEM_WIDTH = 225;
const DEFAULT_ITEM_HEIGHT = 275;
const DEFAULT_SCROLL_LENGTH = 240;
const DEFAULT_CROP_RATIO = 0.58;
const DEFAULT_CAPTION_OFFSET = 11;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function shortestAngleDistance(a: number, b: number) {
  const full = Math.PI * 2;
  const raw = ((a - b + Math.PI) % full) - Math.PI;
  const normalized = raw < -Math.PI ? raw + full : raw;
  return Math.abs(normalized);
}

function applyScrollSensitivity(progress: number, sensitivity: number) {
  const safeSensitivity = clamp(sensitivity, 0.25, 1.6);
  return Math.pow(clamp(progress, 0, 1), 1 / safeSensitivity);
}

function getFocusedImageIndexWithHysteresis(
  progress: number,
  total: number,
  turns: number,
  currentIndex: number,
  hysteresis = 0.18,
) {
  if (total <= 0 || turns <= 0) return 0;

  const phaseRaw = total * (0.25 + progress * turns);
  const phase = ((phaseRaw % total) + total) % total;

  if (currentIndex < 0) return Math.round(phase) % total;

  let next = currentIndex;
  let delta = phase - next;

  if (delta > total / 2) delta -= total;
  if (delta < -total / 2) delta += total;

  const threshold = 0.5 + clamp(hysteresis, 0, 0.35);

  while (delta > threshold) {
    next = (next + 1) % total;
    delta -= 1;
  }

  while (delta < -threshold) {
    next = (next - 1 + total) % total;
    delta += 1;
  }

  return next;
}

function getSnapProgressForIndex(
  index: number,
  total: number,
  turns: number,
  currentProgress: number,
) {
  if (total <= 0 || turns <= 0) return clamp(currentProgress, 0, 1);

  const safeIndex = ((index % total) + total) % total;
  const minCycle = Math.floor(-turns - 2);
  const maxCycle = Math.ceil(turns + 2);
  let nearest = clamp(currentProgress, 0, 1);
  let minDistance = Number.POSITIVE_INFINITY;

  for (let cycle = minCycle; cycle <= maxCycle; cycle += 1) {
    const progress = (safeIndex / total - 0.25 - cycle) / turns;
    if (progress < 0 || progress > 1) continue;

    const distance = Math.abs(progress - currentProgress);
    if (distance < minDistance) {
      minDistance = distance;
      nearest = progress;
    }
  }

  if (!Number.isFinite(minDistance)) {
    return clamp((safeIndex / total - 0.25) / turns, 0, 1);
  }

  return nearest;
}

function useViewportWidth(viewportRef: RefObject<HTMLDivElement | null>) {
  const [width, setWidth] = useState(1200);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const update = () => setWidth(viewport.clientWidth || 1200);
    update();

    const observer = new ResizeObserver(update);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [viewportRef]);

  return width;
}

export function OrbitalImageWheel({
  images,
  turns = DEFAULT_TURNS,
  blur = DEFAULT_BLUR,
  dim = DEFAULT_DIM,
  brightnessBoost = DEFAULT_BRIGHTNESS_BOOST,
  darknessStrength = DEFAULT_DARKNESS_STRENGTH,
  minSaturation = DEFAULT_MIN_SATURATION,
  saturationStrength = DEFAULT_SATURATION_STRENGTH,
  focusSpread = DEFAULT_FOCUS_SPREAD,
  scaleEffect = DEFAULT_SCALE_EFFECT,
  scrollSensitivity = DEFAULT_SCROLL_SENSITIVITY,
  itemWidth = DEFAULT_ITEM_WIDTH,
  itemHeight = DEFAULT_ITEM_HEIGHT,
  wheelSize,
  cropRatio = DEFAULT_CROP_RATIO,
  scrollLength = DEFAULT_SCROLL_LENGTH,
  captionOffset = DEFAULT_CAPTION_OFFSET,
  showCaption = true,
  subtitleDirection = "top",
  subtitleSpeed = 1,
  subtitleStagger = 0.018,
  scrollContainerRef,
  className,
  onSelectOrder,
}: OrbitalImageWheelProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const wheelRef = useRef<HTMLDivElement>(null);
  const wheelScrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const titleClickTweenRef = useRef<gsap.core.Tween | null>(null);
  const titleViewportRef = useRef<HTMLDivElement>(null);
  const titleTrackRef = useRef<HTMLDivElement>(null);
  const titleStartSpacerRef = useRef<HTMLSpanElement>(null);
  const titleEndSpacerRef = useRef<HTMLSpanElement>(null);
  const titleTrackXToRef = useRef<((value: number) => void) | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);

  const viewportWidth = useViewportWidth(viewportRef);
  const isDesktop = viewportWidth >= 1024;

  const boundedTurns = clamp(turns, 0.2, 4);
  const boundedBlur = clamp(blur, 0, 36);
  const boundedDim = clamp(dim, 0, 100);
  const boundedBrightnessBoost = clamp(brightnessBoost, 0, 120);
  const boundedDarknessStrength = clamp(darknessStrength, 0.2, 3);
  const boundedMinSaturation = clamp(minSaturation, 0, 100);
  const boundedSaturationStrength = clamp(saturationStrength, 0.2, 3);
  const boundedFocusSpread = clamp(focusSpread, 0.08, 0.8);
  const boundedScaleEffect = clamp(scaleEffect, 0, 0.3);
  const boundedScrollSensitivity = clamp(scrollSensitivity, 0.25, 1.6);

  const effectiveItemWidth = isDesktop ? 225 : 185;
  const effectiveItemHeight = isDesktop ? 275 : 220;
  const effectiveCropRatio = isDesktop ? 0.58 : 0.06;
  const effectiveCaptionOffset = isDesktop
    ? clamp(captionOffset, 2, 22)
    : 13;

  const responsiveWheelSize = isDesktop
    ? clamp(viewportWidth * 0.72, 720, 960)
    : clamp(viewportWidth * 1.45, 520, 640);
  const boundedWheelSize = clamp(wheelSize ?? responsiveWheelSize, 500, 1200);
  const radius = boundedWheelSize / 2;

  const titleLabels = useMemo(
    () => images.map((img, i) => img.label ?? img.alt ?? `Item ${i + 1}`),
    [images],
  );
  const activeTitleTrackIndex = Math.max(
    0,
    Math.min(activeIndex, Math.max(0, titleLabels.length - 1)),
  );

  const handleTitleClick = useCallback(
    (index: number) => {
      const trigger = wheelScrollTriggerRef.current;
      if (!trigger || images.length === 0) return;

      const currentProgress = clamp(trigger.progress, 0, 1);
      const targetProgress = getSnapProgressForIndex(
        index,
        images.length,
        boundedTurns,
        currentProgress,
      );

      const scrollStart = trigger.start;
      const scrollEnd = trigger.end;
      const scrollRange = scrollEnd - scrollStart;
      if (scrollRange <= 0) return;

      const fromScroll = scrollStart + currentProgress * scrollRange;
      const toScroll = scrollStart + targetProgress * scrollRange;

      setActiveIndex(index);
      titleClickTweenRef.current?.kill();

      const proxy = { scroll: fromScroll };
      titleClickTweenRef.current = gsap.to(proxy, {
        scroll: toScroll,
        duration: 0.55,
        ease: "power3.out",
        overwrite: true,
        onUpdate: () => trigger.scroll(proxy.scroll),
        onComplete: () => setActiveIndex(index),
      });
    },
    [images.length, boundedTurns],
  );

  const stepWheel = (delta: number) => {
    const total = images.length;
    if (total === 0) return;
    const next = (((activeIndex + delta) % total) + total) % total;
    handleTitleClick(next);
  };

  useEffect(() => {
    const section = sectionRef.current;
    const wheel = wheelRef.current;
    if (!section || !wheel || images.length === 0) return;

    let previousActive = -1;

    const context = gsap.context(() => {
      const cards = Array.from(
        wheel.querySelectorAll<HTMLElement>(".oiw-item"),
      );
      if (cards.length === 0) return;

      const topAnchor = -Math.PI / 2;
      const focusArc = Math.PI * boundedFocusSpread;

      const applyState = (rawProgress: number) => {
        const p = applyScrollSensitivity(rawProgress, boundedScrollSensitivity);
        const rotation = -p * boundedTurns * Math.PI * 2;
        const focusedIndex = getFocusedImageIndexWithHysteresis(
          p,
          cards.length,
          boundedTurns,
          previousActive,
        );

        cards.forEach((card, index) => {
          const base = (index / cards.length) * Math.PI * 2 - Math.PI;
          const theta = base + rotation;
          const x = Math.cos(theta) * radius;
          const y = Math.sin(theta) * radius;

          const distanceToFocus = shortestAngleDistance(theta, topAnchor);
          const focusIntensity = clamp(distanceToFocus / focusArc, 0, 1);

          const isBackHalf = Math.sin(theta) > 0.25;
          const darkIntensity = clamp(
            focusIntensity * boundedDarknessStrength,
            0,
            1,
          );
          const saturationIntensity = clamp(
            focusIntensity * boundedSaturationStrength,
            0,
            1,
          );

          const currentBlur = isBackHalf ? 3 : darkIntensity * boundedBlur;
          const peakBrightness = clamp(100 + boundedBrightnessBoost, 100, 130);
          const currentBrightness = isBackHalf
            ? 45
            : boundedDim + (1 - darkIntensity) * (peakBrightness - boundedDim);
          const currentSaturation =
            boundedMinSaturation +
            (1 - saturationIntensity) * (100 - boundedMinSaturation);
          const currentScale = 1 - darkIntensity * boundedScaleEffect;
          const drift = clamp(x / radius, -1, 1);
          const tilt = drift * 7;
          const depth = clamp((1 - focusIntensity) * 100, 0, 100);

          gsap.set(card, {
            x,
            y,
            xPercent: -50,
            yPercent: -50,
            z: depth,
            rotate: tilt,
            scale: currentScale,
            opacity: isBackHalf ? 0.1 : 1,
            filter: `blur(${currentBlur}px) brightness(${currentBrightness}%) saturate(${currentSaturation}%)`,
            zIndex: Math.round(depth),
          });
        });

        if (focusedIndex !== previousActive) {
          previousActive = focusedIndex;
          setActiveIndex(focusedIndex);
        }
      };

      applyState(0);

      const trigger = ScrollTrigger.create({
        trigger: section,
        scroller: scrollContainerRef?.current ?? undefined,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => applyState(self.progress),
      });

      wheelScrollTriggerRef.current = trigger;
    }, sectionRef);

    ScrollTrigger.refresh();
    return () => context.revert();
  }, [
    scrollContainerRef,
    images,
    radius,
    boundedTurns,
    boundedBlur,
    boundedDim,
    boundedBrightnessBoost,
    boundedDarknessStrength,
    boundedMinSaturation,
    boundedSaturationStrength,
    boundedFocusSpread,
    boundedScaleEffect,
    boundedScrollSensitivity,
  ]);

  useLayoutEffect(() => {
    const viewport = titleViewportRef.current;
    const track = titleTrackRef.current;
    const startSpacer = titleStartSpacerRef.current;
    const endSpacer = titleEndSpacerRef.current;
    if (!viewport || !track || titleLabels.length === 0) return;

    if (!titleTrackXToRef.current) {
      titleTrackXToRef.current = gsap.quickTo(track, "x", {
        duration: 0.62,
        ease: "power4.out",
        overwrite: true,
      });
    }

    const firstTitle = track.querySelector<HTMLElement>(`[data-title-index="0"]`);
    const lastTitle = track.querySelector<HTMLElement>(
      `[data-title-index="${titleLabels.length - 1}"]`,
    );
    const activeTitle = track.querySelector<HTMLElement>(
      `[data-title-index="${activeTitleTrackIndex}"]`,
    );
    if (!activeTitle || !firstTitle || !lastTitle) return;

    const viewportWidthPx = viewport.clientWidth;
    const startPad = Math.max(0, viewportWidthPx / 2 - firstTitle.offsetWidth / 2);
    const endPad = Math.max(0, viewportWidthPx / 2 - lastTitle.offsetWidth / 2);

    if (startSpacer) startSpacer.style.width = `${Math.round(startPad)}px`;
    if (endSpacer) endSpacer.style.width = `${Math.round(endPad)}px`;

    const activeCenter = activeTitle.offsetLeft + activeTitle.offsetWidth / 2;
    let targetX = Math.round(viewportWidthPx / 2 - activeCenter);

    if (track.scrollWidth <= viewportWidthPx) {
      targetX = Math.round((viewportWidthPx - track.scrollWidth) / 2);
    } else {
      const minX = viewportWidthPx - track.scrollWidth;
      targetX = Math.round(clamp(targetX, minX, 0));
    }

    titleTrackXToRef.current(targetX);
  }, [activeTitleTrackIndex, titleLabels, viewportWidth]);

  const activeImage = images[activeIndex] ?? images[0];

  if (images.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      id="orbital-menu"
      className={cn(
        "relative w-full bg-gradient-to-b from-[#36454F] via-[#2B3740] to-[#461E1E] text-[#F7EFE2]",
        className,
      )}
      style={{ height: `${clamp(scrollLength, 180, 700)}vh` }}
    >
      <div
        ref={viewportRef}
        className="sticky top-0 h-screen w-full overflow-hidden"
      >
        {/* Center Stage Focus Spotlight Halo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[38%] h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E86A24]/20 blur-[85px] lg:top-[48%] lg:h-[420px] lg:w-[420px]"
        />

        {/* Top Header + View All CTA */}
        <div className="relative z-30 mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 pt-20 sm:flex-row sm:px-10">
          <div className="text-center sm:text-left">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E86A24]/45 bg-[#461E1E]/60 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.24em] text-[#E86A24] backdrop-blur-md">
              <Sparkles className="h-3 w-3" />
              Orbital Roastery Stage
            </span>
            <h2 className="mt-1 font-[family-name:var(--font-dela)] text-xl tracking-tight text-[#F7EFE2] sm:text-3xl">
              EXPLORE THE CRAFT WHEEL
            </h2>
          </div>

          <Link
            href="/menu"
            className="group inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-[#E86A24] bg-[#E86A24] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.18em] text-[#F7EFE2] shadow-[0_10px_28px_rgba(232,106,36,0.35)] transition-all hover:scale-105 hover:bg-[#F7EFE2] hover:text-[#461E1E]"
          >
            <span>View All Menu</span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        {/* Left / Right Arrow Controls for Wheel Items */}
        <button
          type="button"
          onClick={() => stepWheel(-1)}
          aria-label="Previous menu item"
          className="absolute left-4 top-[42%] z-30 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#F7EFE2]/30 bg-[#461E1E]/75 text-[#F7EFE2] backdrop-blur-md transition-transform hover:scale-110 hover:border-[#E86A24] lg:top-1/2 lg:h-12 lg:w-12 sm:left-8"
        >
          <ChevronLeft className="h-5 w-5 lg:h-6 lg:w-6" />
        </button>

        <button
          type="button"
          onClick={() => stepWheel(1)}
          aria-label="Next menu item"
          className="absolute right-4 top-[42%] z-30 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#F7EFE2]/30 bg-[#461E1E]/75 text-[#F7EFE2] backdrop-blur-md transition-transform hover:scale-110 hover:border-[#E86A24] lg:top-1/2 lg:h-12 lg:w-12 sm:right-8"
        >
          <ChevronRight className="h-5 w-5 lg:h-6 lg:w-6" />
        </button>

        {/* Orbital Wheel Arc */}
        <div
          ref={wheelRef}
          className="absolute left-1/2 -translate-x-1/2"
          style={{
            width: boundedWheelSize,
            height: boundedWheelSize,
            bottom: `-${boundedWheelSize * effectiveCropRatio}px`,
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-6 rounded-full border border-dashed border-[#F7EFE2]/15"
          />

          <div
            className="relative h-full w-full"
            style={{ perspective: "1400px" }}
          >
            {images.map((img, i) => {
              const isFocused = i === activeIndex;
              const isHovered = hoveredCard === i;

              return (
                <figure
                  key={i}
                  onClick={() => {
                    handleTitleClick(i);
                    onSelectOrder?.(img);
                  }}
                  onMouseEnter={() => setHoveredCard(i)}
                  onMouseLeave={() => setHoveredCard(null)}
                  style={{
                    width: effectiveItemWidth,
                    height: effectiveItemHeight,
                  }}
                  className={cn(
                    "oiw-item group absolute left-1/2 top-1/2 m-0 cursor-pointer overflow-hidden rounded-3xl bg-[#461E1E] transition-shadow duration-300",
                    isFocused || isHovered
                      ? "ring-4 ring-[#E86A24] shadow-[0_28px_60px_rgba(0,0,0,0.55)]"
                      : "ring-1 ring-[#F7EFE2]/25 shadow-xl",
                  )}
                >
                  <div
                    className={cn(
                      "absolute inset-0 h-full w-full bg-cover bg-center transition-transform duration-500",
                      isHovered ? "scale-110" : "scale-100",
                    )}
                    style={{ backgroundImage: `url(${img.src})` }}
                    role="img"
                    aria-label={img.alt ?? img.label ?? `Menu ${i + 1}`}
                  />

                  <div
                    className={cn(
                      "absolute inset-x-3 top-3 flex items-center justify-between rounded-full bg-[#461E1E]/85 px-3 py-1.5 backdrop-blur-md transition-all duration-200",
                      isFocused || isHovered
                        ? "translate-y-0 opacity-100"
                        : "-translate-y-2 opacity-0",
                    )}
                  >
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#E86A24]">
                      Tap to Order
                    </span>
                    <span className="font-mono text-xs font-bold text-[#F7EFE2]">
                      {img.price ?? "₹180"}
                    </span>
                  </div>

                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#461E1E] via-[#461E1E]/90 to-transparent p-4 text-left">
                    <p className="text-sm font-bold leading-snug text-[#F7EFE2]">
                      {img.label}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#F7EFE2]/75">
                      {img.subtitle}
                    </p>
                  </div>
                </figure>
              );
            })}
          </div>
        </div>

        {/* Bottom Focused Stage Dock & CTA */}
        {showCaption && activeImage && (
          <div
            className="pointer-events-none absolute inset-x-0 z-30 flex flex-col items-center justify-center"
            style={{ bottom: `${effectiveCaptionOffset}vh` }}
          >
            <div className="w-full max-w-3xl px-4 text-center">
              <MotionSubtitle
                text={
                  activeImage.subtitle ?? activeImage.alt ?? "Codekala Craft"
                }
                direction={subtitleDirection}
                speed={subtitleSpeed}
                stagger={subtitleStagger}
                className="mb-1.5 text-xs tracking-[0.18em] text-[#E86A24]"
              />

              <div
                ref={titleViewportRef}
                className="pointer-events-auto mx-auto w-[min(92vw,760px)] overflow-hidden py-1"
                style={{
                  WebkitMaskImage:
                    "linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%)",
                  maskImage:
                    "linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%)",
                }}
              >
                <div ref={titleTrackRef} className="flex w-max items-center">
                  <span
                    ref={titleStartSpacerRef}
                    aria-hidden
                    className="block h-px shrink-0"
                  />

                  {titleLabels.map((title, i) => (
                    <button
                      type="button"
                      key={`${title}-${i}`}
                      data-title-index={i}
                      onClick={() => handleTitleClick(i)}
                      aria-current={
                        i === activeTitleTrackIndex ? "true" : undefined
                      }
                      style={{
                        opacity:
                          Math.abs(i - activeTitleTrackIndex) === 0
                            ? 1
                            : Math.abs(i - activeTitleTrackIndex) === 1
                              ? 0.65
                              : 0.3,
                        transform:
                          Math.abs(i - activeTitleTrackIndex) === 0
                            ? "scale(1)"
                            : "scale(0.95)",
                      }}
                      className={cn(
                        "oiw-title-item mr-3 inline-flex shrink-0 cursor-pointer appearance-none items-center justify-center whitespace-nowrap rounded-full border px-5 py-2 text-center leading-none text-sm sm:text-lg font-semibold tracking-tight transition-[opacity,transform,color,border-color,background-color] duration-300",
                        i === activeTitleTrackIndex
                          ? "border-[#E86A24] bg-[#461E1E] text-[#F7EFE2] shadow-lg"
                          : "border-[#F7EFE2]/25 bg-[#461E1E]/40 text-[#F7EFE2]/70",
                      )}
                    >
                      {title}
                    </button>
                  ))}

                  <span
                    ref={titleEndSpacerRef}
                    aria-hidden
                    className="block h-px shrink-0"
                  />
                </div>
              </div>

              <div className="pointer-events-auto mt-2.5 flex flex-wrap items-center justify-center gap-3">
                {onSelectOrder && (
                  <button
                    type="button"
                    onClick={() => onSelectOrder(activeImage)}
                    className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full bg-[#E86A24] px-5 py-2 text-xs font-bold uppercase tracking-widest text-[#F7EFE2] shadow-lg transition-transform hover:scale-105"
                  >
                    <span>
                      Customize &amp; Order {activeImage.label} ·{" "}
                      {activeImage.price}
                    </span>
                  </button>
                )}

                <Link
                  href="/menu"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#F7EFE2]/35 bg-[#461E1E]/70 px-5 py-2 text-xs font-bold uppercase tracking-widest text-[#F7EFE2] backdrop-blur-md transition-colors hover:border-[#E86A24] hover:text-[#E86A24]"
                >
                  <span>Full Menu Page</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default OrbitalImageWheel;