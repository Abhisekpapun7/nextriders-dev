"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import {
  HERO_AUTOPLAY_MS,
  HERO_SLIDES,
  HERO_SLIDE_SPEED_MS,
} from "@/constants/hero";
import { buildImageKitUrl } from "@/lib/imagekit";

export function HeroCarousel() {
  const totalSlides = HERO_SLIDES.length;

  // Clone first and last slides for seamless infinite horizontal looping
  const trackSlides = [
    { ...HERO_SLIDES[totalSlides - 1], _trackKey: "clone-last" },
    ...HERO_SLIDES.map((s) => ({ ...s, _trackKey: s.id })),
    { ...HERO_SLIDES[0], _trackKey: "clone-first" },
  ];

  // Track index starts at 1 (first real slide)
  const [trackIndex, setTrackIndex] = useState(1);
  const [isTransitioning, setIsTransitioning] = useState(true);
  const [dragOffsetPx, setDragOffsetPx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [progressCycle, setProgressCycle] = useState(0);

  const isAnimatingRef = useRef(false);
  const unlockTimerRef = useRef<number | null>(null);
  const snapRafRef = useRef<number | null>(null);
  const pointerStartXRef = useRef<number | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLElement | null>(null);

  // Logical active slide index (0 .. totalSlides - 1)
  const activeIndex =
    trackIndex === 0
      ? totalSlides - 1
      : trackIndex === totalSlides + 1
        ? 0
        : trackIndex - 1;

  const scheduleUnlock = useCallback(() => {
    if (unlockTimerRef.current !== null) {
      window.clearTimeout(unlockTimerRef.current);
    }
    unlockTimerRef.current = window.setTimeout(() => {
      isAnimatingRef.current = false;
      unlockTimerRef.current = null;
    }, HERO_SLIDE_SPEED_MS + 80);
  }, []);

  const moveToTrackIndex = useCallback(
    (rawNextIndex: number) => {
      if (isAnimatingRef.current) return;
      const clampedIndex = Math.max(0, Math.min(totalSlides + 1, rawNextIndex));
      isAnimatingRef.current = true;
      setIsTransitioning(true);
      setTrackIndex(clampedIndex);
      setProgressCycle((c) => c + 1);
      scheduleUnlock();
    },
    [scheduleUnlock, totalSlides]
  );

  const handleNext = useCallback(() => {
    moveToTrackIndex(trackIndex + 1);
  }, [moveToTrackIndex, trackIndex]);

  const handlePrev = useCallback(() => {
    moveToTrackIndex(trackIndex - 1);
  }, [moveToTrackIndex, trackIndex]);

  const goToSlide = useCallback(
    (logicalIndex: number) => {
      const targetTrackIndex = logicalIndex + 1;
      if (targetTrackIndex === trackIndex) return;
      moveToTrackIndex(targetTrackIndex);
    },
    [moveToTrackIndex, trackIndex]
  );

  // Seamless invisible snap-back when landing on a cloned edge slide
  const snapSilentlyTo = useCallback((targetIndex: number) => {
    setIsTransitioning(false);
    setTrackIndex(targetIndex);
    if (snapRafRef.current !== null) {
      window.cancelAnimationFrame(snapRafRef.current);
    }
    snapRafRef.current = window.requestAnimationFrame(() => {
      snapRafRef.current = window.requestAnimationFrame(() => {
        setIsTransitioning(true);
        isAnimatingRef.current = false;
        snapRafRef.current = null;
      });
    });
  }, []);

  const handleTrackTransitionEnd = (
    event: React.TransitionEvent<HTMLDivElement>
  ) => {
    if (event.target !== event.currentTarget) return;
    if (event.propertyName !== "transform") return;

    if (unlockTimerRef.current !== null) {
      window.clearTimeout(unlockTimerRef.current);
      unlockTimerRef.current = null;
    }

    if (trackIndex === totalSlides + 1) {
      snapSilentlyTo(1);
    } else if (trackIndex === 0) {
      snapSilentlyTo(totalSlides);
    } else {
      isAnimatingRef.current = false;
    }
  };

  // Cleanup any pending timers/frames on unmount
  useEffect(() => {
    return () => {
      if (unlockTimerRef.current !== null) {
        window.clearTimeout(unlockTimerRef.current);
      }
      if (snapRafRef.current !== null) {
        window.cancelAnimationFrame(snapRafRef.current);
      }
    };
  }, []);

  // Also ensure snap-back happens if transitionend was skipped (e.g. background tab)
  useEffect(() => {
    if (trackIndex !== totalSlides + 1 && trackIndex !== 0) return;
    const safetySnap = window.setTimeout(() => {
      snapSilentlyTo(trackIndex === totalSlides + 1 ? 1 : totalSlides);
    }, HERO_SLIDE_SPEED_MS + 120);
    return () => window.clearTimeout(safetySnap);
  }, [snapSilentlyTo, totalSlides, trackIndex]);

  // Continuous infinite autoplay (10s per slide)
  useEffect(() => {
    if (isDragging) return;
    const timer = window.setTimeout(() => {
      moveToTrackIndex(trackIndex + 1);
    }, HERO_AUTOPLAY_MS);

    return () => window.clearTimeout(timer);
  }, [isDragging, moveToTrackIndex, progressCycle, trackIndex]);

  // Touch & mouse drag swipe support
  const handlePointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest("a, button")) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pointerStartXRef.current = event.clientX;
    pointerIdRef.current = event.pointerId;
    setIsDragging(true);
    setDragOffsetPx(0);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (!isDragging || pointerStartXRef.current === null) return;
    setDragOffsetPx(event.clientX - pointerStartXRef.current);
  };

  const finishDrag = (event: React.PointerEvent<HTMLElement>) => {
    if (!isDragging) return;
    if (
      pointerIdRef.current !== null &&
      event.currentTarget.hasPointerCapture(pointerIdRef.current)
    ) {
      event.currentTarget.releasePointerCapture(pointerIdRef.current);
    }

    const deltaX = dragOffsetPx;
    const width = containerRef.current?.offsetWidth || 1000;
    const threshold = Math.min(80, width * 0.12);

    setIsDragging(false);
    setDragOffsetPx(0);
    pointerStartXRef.current = null;
    pointerIdRef.current = null;

    if (deltaX < -threshold) {
      handleNext();
    } else if (deltaX > threshold) {
      handlePrev();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      handleNext();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      handlePrev();
    }
  };

  const translateValue = isDragging
    ? `calc(${-trackIndex * 100}% + ${dragOffsetPx}px)`
    : `${-trackIndex * 100}%`;

  return (
    <section
      ref={containerRef}
      aria-label="Hero showcase"
      aria-roledescription="carousel"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      className="relative h-[100svh] min-h-[640px] w-full overflow-hidden bg-[#0a0a0a] outline-none select-none touch-pan-y"
    >
      {/* Horizontal Sliding Track (800ms ease, matches Ather Energy) */}
      <div
        onTransitionEnd={handleTrackTransitionEnd}
        className="flex h-full w-full will-change-transform"
        style={{
          transform: `translate3d(${translateValue}, 0, 0)`,
          transition:
            isDragging || !isTransitioning
              ? "none"
              : `transform ${HERO_SLIDE_SPEED_MS}ms ease`,
        }}
      >
        {trackSlides.map((slide, idx) => {
          // Keep matching real slide already settled when snapping off a clone edge (zero flash)
          const isActiveTrackSlide =
            idx === trackIndex ||
            (trackIndex === totalSlides + 1 && idx === 1) ||
            (trackIndex === 0 && idx === totalSlides);
          const isFirstSlide = idx === 1;

          const bgDesktopUrl = buildImageKitUrl(slide.bgPath, {
            format: "webp",
            quality: 80,
            width: 1920,
          });
          const bgMobileUrl = buildImageKitUrl(slide.bgPath, {
            format: "webp",
            quality: 78,
            width: 1080,
          });
          const subjectDesktopUrl = buildImageKitUrl(slide.subjectPath, {
            format: "webp",
            quality: 85,
            width: 1200,
          });
          const subjectMobileUrl = buildImageKitUrl(slide.subjectPath, {
            format: "webp",
            quality: 82,
            width: 800,
          });

          const { subjectPlacement } = slide;

          return (
            <div
              key={slide._trackKey}
              aria-hidden={!isActiveTrackSlide}
              className="relative h-full w-full shrink-0 overflow-hidden"
            >
              {/* Layer 1: Full-bleed Background Image (WebP via ImageKit) */}
              <div
                className="absolute inset-0 h-full w-full will-change-transform"
                style={{
                  transform: isActiveTrackSlide ? "scale(1)" : "scale(1.05)",
                  transition: isActiveTrackSlide
                    ? "transform 1.4s cubic-bezier(0.22, 1, 0.36, 1)"
                    : "none",
                }}
              >
                <picture>
                  <source media="(max-width: 767px)" srcSet={bgMobileUrl} />
                  <img
                    src={bgDesktopUrl}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    loading={isFirstSlide ? "eager" : "lazy"}
                    decoding="async"
                    className={`h-full w-full object-cover ${subjectPlacement.bgPositionClass ?? "object-center"}`}
                  />
                </picture>
              </div>

              {/* Subtle Top Scrim for Navbar & Mobile Heading Legibility */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[52%] lg:h-[30%]"
                style={{
                  background:
                    "linear-gradient(rgba(0, 0, 0, 0.72) 0%, rgba(0, 0, 0, 0.34) 48%, rgba(0, 0, 0, 0) 100%)",
                }}
              />

              {/* Left-Side Scrim for Crisp Desktop Copy Legibility (leaves subject bright on right) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[4] hidden lg:block"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(0, 0, 0, 0.74) 0%, rgba(0, 0, 0, 0.45) 42%, rgba(0, 0, 0, 0.08) 68%, rgba(0, 0, 0, 0) 100%)",
                }}
              />

              {/* Layer 2: Grounded Transparent Subject (center on mobile, right side on desktop/laptop) */}
              <div
                className={`pointer-events-none absolute inset-x-0 z-[5] flex justify-center lg:inset-x-auto lg:right-[2%] lg:w-[54%] xl:right-[4%] xl:w-[52%] ${subjectPlacement.bottomClass}`}
              >
                <div
                  className={`relative flex items-end justify-center will-change-transform ${subjectPlacement.heightClass}`}
                  style={{
                    opacity: isActiveTrackSlide ? 1 : 0,
                    transform: isActiveTrackSlide
                      ? `translate3d(${subjectPlacement.offsetXPercent}%, 0, 0) scale(1)`
                      : `translate3d(${subjectPlacement.offsetXPercent}%, 20px, 0) scale(0.96)`,
                    transition: isActiveTrackSlide
                      ? "opacity 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.2s, transform 0.95s cubic-bezier(0.22, 1, 0.36, 1) 0.2s"
                      : "none",
                  }}
                >
                  {/* Soft Radial Ground Contact Shadow directly beneath tires/feet/base */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-[2%] left-1/2 h-8 -translate-x-1/2 rounded-full blur-xl md:h-11"
                    style={{
                      width: subjectPlacement.shadowWidth,
                      background:
                        "radial-gradient(ellipse at center, rgba(0,0,0,0.68) 0%, rgba(0,0,0,0.28) 52%, transparent 78%)",
                    }}
                  />

                  <picture className="relative flex h-full items-end justify-center">
                    <source
                      media="(max-width: 767px)"
                      srcSet={subjectMobileUrl}
                    />
                    <img
                      src={subjectDesktopUrl}
                      alt={slide.imageAlt}
                      draggable={false}
                      loading={isFirstSlide ? "eager" : "lazy"}
                      decoding="async"
                      style={{ filter: subjectPlacement.filter }}
                      className="h-full max-h-full w-auto max-w-[94vw] object-contain object-bottom drop-shadow-[0_18px_36px_rgba(0,0,0,0.42)] lg:max-w-[50vw]"
                    />
                  </picture>
                </div>
              </div>

              {/* Subtle Bottom Scrim for CTA & Pagination Legibility */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[6]"
                style={{
                  background:
                    "linear-gradient(rgba(0, 0, 0, 0) 64%, rgba(0, 0, 0, 0.54) 100%)",
                }}
              />

              {/* Layer 3: Responsive Copy & CTA (stacked top/bottom on mobile, left-aligned on desktop/laptop) */}
              <div className="relative z-10 mx-auto flex h-full w-full max-w-[1280px] flex-col items-center justify-between px-5 pt-[92px] pb-[82px] text-center sm:pt-[98px] md:px-8 lg:items-start lg:justify-center lg:px-12 lg:pt-[84px] lg:pb-[88px] lg:text-left xl:px-14">
                <div className="flex max-w-3xl flex-col items-center lg:max-w-[500px] lg:items-start xl:max-w-[540px]">
                  <span
                    className="mb-2.5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/35 px-3.5 py-1 text-[11px] font-medium tracking-[0.12em] text-white/95 uppercase backdrop-blur-md md:mb-3 md:text-[12px] lg:mb-4"
                    style={{
                      opacity: isActiveTrackSlide ? 1 : 0,
                      transform: isActiveTrackSlide
                        ? "translateY(0)"
                        : "translateY(-6px)",
                      transition: isActiveTrackSlide
                        ? "opacity 0.85s ease-in-out 0.2s, transform 0.85s ease-in-out 0.2s"
                        : "none",
                    }}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-[#6DC000]"
                      aria-hidden="true"
                    />
                    {slide.eyebrow}
                  </span>

                  <h1
                    className="mb-2 text-[28px] leading-[1.12] font-medium tracking-[-0.02em] text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.55)] sm:text-[38px] md:mb-3 md:text-[46px] lg:mb-4 lg:text-[50px] xl:text-[56px]"
                    style={{
                      opacity: isActiveTrackSlide ? 1 : 0,
                      transform: isActiveTrackSlide
                        ? "translateY(0)"
                        : "translateY(-6px)",
                      transition: isActiveTrackSlide
                        ? "opacity 0.85s ease-in-out 0.3s, transform 0.85s ease-in-out 0.3s"
                        : "none",
                    }}
                  >
                    {slide.title}
                  </h1>

                  <p
                    className="max-w-xl text-[13px] leading-[1.5] font-normal text-white/90 drop-shadow-[0_1px_12px_rgba(0,0,0,0.5)] sm:text-[15px] md:text-[17px] md:leading-[1.5] lg:max-w-[460px] lg:text-[18px]"
                    style={{
                      opacity: isActiveTrackSlide ? 1 : 0,
                      transform: isActiveTrackSlide
                        ? "translateY(0)"
                        : "translateY(-6px)",
                      transition: isActiveTrackSlide
                        ? "opacity 0.85s ease-in-out 0.35s, transform 0.85s ease-in-out 0.35s"
                        : "none",
                    }}
                  >
                    {slide.subtitle}
                  </p>

                  {/* Desktop/Laptop Inline Left-Aligned CTA */}
                  <div
                    className="mt-7 hidden lg:flex"
                    style={{
                      opacity: isActiveTrackSlide ? 1 : 0,
                      transform: isActiveTrackSlide
                        ? "translateY(0)"
                        : "translateY(6px)",
                      transition: isActiveTrackSlide
                        ? "opacity 0.85s ease-in-out 0.65s, transform 0.85s ease-in-out 0.65s"
                        : "none",
                    }}
                  >
                    <a
                      href={slide.cta.href}
                      tabIndex={isActiveTrackSlide ? 0 : -1}
                      className="group inline-flex h-[52px] min-w-[192px] items-center justify-center gap-2 rounded-[56px] border border-white/85 bg-white/85 px-7 text-[14px] leading-[16px] font-medium tracking-[0.16px] text-[#191919] shadow-[0_8px_28px_rgba(0,0,0,0.28)] backdrop-blur-md transition-all duration-[350ms] ease-linear hover:border-white hover:bg-white"
                    >
                      <span>{slide.cta.label}</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </a>
                  </div>
                </div>

                {/* Mobile/Tablet Bottom Center CTA */}
                <div
                  className="flex items-center justify-center lg:hidden"
                  style={{
                    opacity: isActiveTrackSlide ? 1 : 0,
                    transform: isActiveTrackSlide
                      ? "translateY(0)"
                      : "translateY(6px)",
                    transition: isActiveTrackSlide
                      ? "opacity 0.85s ease-in-out 0.65s, transform 0.85s ease-in-out 0.65s"
                      : "none",
                  }}
                >
                  <a
                    href={slide.cta.href}
                    tabIndex={isActiveTrackSlide ? 0 : -1}
                    className="group inline-flex h-[44px] min-w-[168px] items-center justify-center gap-2 rounded-[56px] border border-white/85 bg-white/85 px-6 text-[13px] leading-[16px] font-medium tracking-[0.16px] text-[#191919] shadow-[0_8px_28px_rgba(0,0,0,0.28)] backdrop-blur-md transition-all duration-[350ms] ease-linear hover:border-white hover:bg-white md:h-[52px] md:min-w-[192px] md:px-7 md:text-[14px]"
                  >
                    <span>{slide.cta.label}</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Centered Pagination Progress Bars (matches Ather exactly) */}
      <div
        role="tablist"
        aria-label="Hero slides"
        className="absolute inset-x-0 bottom-8 z-20 flex items-center justify-center gap-1 md:bottom-10"
      >
        {HERO_SLIDES.map((slide, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`Go to slide ${index + 1}: ${slide.eyebrow}`}
              onClick={() => goToSlide(index)}
              className="flex h-6 cursor-pointer items-center py-2"
            >
              <span
                className={`relative block h-[2px] overflow-hidden rounded-[18px] bg-white transition-[width] duration-[350ms] ease-linear ${
                  isActive ? "w-8" : "w-4"
                }`}
              >
                {isActive && (
                  <span
                    key={`${slide.id}-${progressCycle}`}
                    aria-hidden="true"
                    className="block h-full w-full bg-[#b6b6b6]"
                    style={{
                      animation: `atherProgressSlide ${HERO_AUTOPLAY_MS}ms linear forwards`,
                      animationPlayState: isDragging ? "paused" : "running",
                    }}
                  />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
