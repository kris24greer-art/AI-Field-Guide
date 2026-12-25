import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  buildFrameUrl,
  buildProgressiveLoadPlan,
  CANVAS_SPRING_DAMPING,
  CANVAS_SPRING_STIFFNESS,
  CardPhase,
  clamp,
  computeActiveBend,
  computeBendCenterProgress,
  computeBoundaryDissolveOpacity,
  computeCardPhaseFromZone,
  computeFrameIndex,
  computeObjectCoverRect,
  computeScrollProgress,
  computeSectionZone,
  findNearestLoadedFrameIndex,
  RevealWindow,
  RIVER_BEND_WINDOWS,
  stepCanvasSpringProgress,
} from '../utils/scrollMath';
import { springScrollTo } from '../utils/magneticScroll';
import { SectionSeam } from './SectionPhaseReveal';

export interface ScrollScrubRenderProps {
  activeBend: number | null;
  getCardPhase: (index: number) => CardPhase;
  jumpToBend: (bendIndex: number) => void;
  reducedMotion: boolean;
  progressBarRef: React.RefObject<HTMLDivElement | null>;
}

interface ScrollScrubVideoSectionProps {
  id?: string;
  frameFolder: string;
  frameCount?: number;
  posterSrc: string;
  videoAlt: string;
  revealWindows?: readonly RevealWindow[];
  trackHeightClass?: string;
  enableSkyClouds?: boolean;
  children: (props: ScrollScrubRenderProps) => React.ReactNode;
}

interface FolderCacheEntry {
  frames: Array<HTMLImageElement | null>;
  listeners: Set<() => void>;
  loadedStep: number; // Infinity = not started, 2 = mobile 120-frame pass, 1 = full 240-frame pass
  loadingStep: number;
  unavailable: boolean;
}

const DEFAULT_FRAME_COUNT = 240;
const PRELOAD_CONCURRENCY = 10;
const PASS_2_STRIDE = 4;

/**
 * Module-level decoded frame cache keyed by `frameFolder` so top and bottom
 * `lake-lines` sections share the exact same decoded HTMLImageElement array
 * without downloading or decoding 240 WebP frames twice.
 */
const FRAME_CACHE = new Map<string, FolderCacheEntry>();

function getOrCreateCacheEntry(frameFolder: string, frameCount: number): FolderCacheEntry {
  let entry = FRAME_CACHE.get(frameFolder);
  if (!entry) {
    entry = {
      frames: new Array<HTMLImageElement | null>(frameCount).fill(null),
      listeners: new Set(),
      loadedStep: Number.POSITIVE_INFINITY,
      loadingStep: Number.POSITIVE_INFINITY,
      unavailable: false,
    };
    FRAME_CACHE.set(frameFolder, entry);
  } else if (entry.frames.length < frameCount) {
    const prevLen = entry.frames.length;
    entry.frames.length = frameCount;
    entry.frames.fill(null, prevLen);
  }
  return entry;
}

function loadFrameImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';

    img.onload = () => {
      if (img.naturalWidth <= 0 || img.naturalHeight <= 0) {
        resolve(null);
        return;
      }
      if (typeof img.decode === 'function') {
        img
          .decode()
          .then(() => resolve(img))
          .catch(() => resolve(img));
      } else {
        resolve(img);
      }
    };

    img.onerror = () => {
      resolve(null);
    };

    img.src = url;
  });
}

async function ensureFolderPreloaded(
  frameFolder: string,
  frameCount: number,
  step: number
): Promise<void> {
  const entry = getOrCreateCacheEntry(frameFolder, frameCount);
  if (entry.unavailable) return;
  if (entry.loadedStep <= step || entry.loadingStep <= step) return;

  entry.loadingStep = step;
  const plan = buildProgressiveLoadPlan(frameCount, PASS_2_STRIDE, step);

  const notifyAll = () => {
    entry.listeners.forEach((fn) => fn());
  };

  const loadBatch = async (indices: number[]) => {
    const missing = indices.filter((idx) => !entry.frames[idx]);
    for (let i = 0; i < missing.length; i += PRELOAD_CONCURRENCY) {
      const batch = missing.slice(i, i + PRELOAD_CONCURRENCY);
      await Promise.all(
        batch.map(async (frameIdx) => {
          const url = buildFrameUrl(frameFolder, frameIdx);
          const img = await loadFrameImage(url);
          if (!img) return;
          entry.frames[frameIdx] = img;
          notifyAll();
        })
      );
    }
  };

  // Pass 1: load frame 0001.webp first and draw immediately
  const firstIndex = plan.pass1[0];
  if (firstIndex === undefined) return;
  if (!entry.frames[firstIndex]) {
    const firstImg = await loadFrameImage(buildFrameUrl(frameFolder, firstIndex));
    if (!firstImg) {
      entry.unavailable = true;
      entry.loadingStep = Number.POSITIVE_INFINITY;
      return;
    }
    entry.frames[firstIndex] = firstImg;
    notifyAll();
  }

  // Pass 2: every 4th frame for immediate smooth scrubbing
  await loadBatch(plan.pass2);

  // Pass 3: remaining frames (all 240 on desktop, 120 even frames on mobile)
  await loadBatch(plan.pass3);
  entry.loadedStep = Math.min(entry.loadedStep, step);
}

/**
 * Locked-60fps sticky scroll-scrubbed <canvas> WebP image-sequence engine.
 * - Shares decoded frame arrays across identical folders via module-level cache.
 * - Preloads all 240 frames on desktop (2000px rootMargin) and 120 frames on mobile (<768px, 1200px rootMargin).
 * - Draws one tack-sharp single frame at ctx.globalAlpha = 1.0 (zero double-exposure ghosting),
 *   falling back seamlessly to the nearest loaded frame or posterSrc while loading.
 * - Sizes canvas to clientWidth/Height * min(devicePixelRatio, 2) via ResizeObserver.
 */
export const ScrollScrubVideoSection: React.FC<ScrollScrubVideoSectionProps> = ({
  id,
  frameFolder,
  frameCount = DEFAULT_FRAME_COUNT,
  posterSrc,
  videoAlt,
  revealWindows = RIVER_BEND_WINDOWS,
  trackHeightClass = 'h-[520vh] md:h-[640vh]',
  enableSkyClouds = false,
  children,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const mediaLayerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const upperCloudRef = useRef<HTMLDivElement | null>(null);
  const lowerCloudRef = useRef<HTMLDivElement | null>(null);

  const initialBend = revealWindows.length > 0 ? 0 : null;
  const initialZone = revealWindows.length > 0 ? 1 : 0;

  const [activeBend, setActiveBend] = useState<number | null>(initialBend);
  const [sectionZone, setSectionZone] = useState<number>(initialZone);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [shouldPreload, setShouldPreload] = useState(false);

  const activeBendRef = useRef<number | null>(initialBend);
  const sectionZoneRef = useRef<number>(initialZone);
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const velocityRef = useRef(0);
  const lastDrawnIndexRef = useRef(-1);
  const rafIdRef = useRef<number | null>(null);

  const safeFrameCount = Math.max(1, Math.floor(frameCount));

  // Observe prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Draw 60fps video-like frames: smoothly blends adjacent frames while moving and locks
  // to a 100% tack-sharp single frame when settled.
  const drawCurrentFrame = useCallback(
    (force = false) => {
      const canvas = canvasRef.current;
      if (!canvas || canvas.width <= 0 || canvas.height <= 0) return;

      const entry = FRAME_CACHE.get(frameFolder);
      if (!entry) return;

      const frames = entry.frames;
      const exactFrame = clamp(currentProgressRef.current, 0, 1) * Math.max(0, safeFrameCount - 1);
      const lowIdx = Math.floor(exactFrame);
      const highIdx = Math.min(safeFrameCount - 1, lowIdx + 1);
      const frac = exactFrame - lowIdx;

      const lowImg = frames[lowIdx];
      const highImg = frames[highIdx];
      const canBlendAdjacent =
        lowIdx !== highIdx &&
        frac > 0.02 &&
        frac < 0.98 &&
        Boolean(lowImg && lowImg.naturalWidth > 0 && lowImg.naturalHeight > 0) &&
        Boolean(highImg && highImg.naturalWidth > 0 && highImg.naturalHeight > 0);

      if (canBlendAdjacent && lowImg && highImg) {
        const quantizedKey = Math.round(exactFrame * 64);
        if (!force && quantizedKey === lastDrawnIndexRef.current) return;

        const ctx = canvas.getContext('2d', { alpha: true });
        if (!ctx) return;

        const rect = computeObjectCoverRect(
          lowImg.naturalWidth,
          lowImg.naturalHeight,
          canvas.width,
          canvas.height
        );

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.globalAlpha = 1.0;
        ctx.drawImage(lowImg, rect.dx, rect.dy, rect.dWidth, rect.dHeight);
        ctx.globalAlpha = frac;
        ctx.drawImage(highImg, rect.dx, rect.dy, rect.dWidth, rect.dHeight);
        ctx.globalAlpha = 1.0;
        lastDrawnIndexRef.current = quantizedKey;
        return;
      }

      const targetIndex = computeFrameIndex(currentProgressRef.current, safeFrameCount);
      const nearestIdx = findNearestLoadedFrameIndex(
        targetIndex,
        (idx) => Boolean(frames[idx]),
        safeFrameCount
      );

      if (nearestIdx === -1) return;
      const exactKey = nearestIdx * 64;
      if (!force && exactKey === lastDrawnIndexRef.current) return;

      const img = frames[nearestIdx];
      if (!img || img.naturalWidth <= 0 || img.naturalHeight <= 0) return;

      const ctx = canvas.getContext('2d', { alpha: true });
      if (!ctx) return;

      const rect = computeObjectCoverRect(
        img.naturalWidth,
        img.naturalHeight,
        canvas.width,
        canvas.height
      );

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.globalAlpha = 1.0;
      ctx.drawImage(img, rect.dx, rect.dy, rect.dWidth, rect.dHeight);
      lastDrawnIndexRef.current = exactKey;
    },
    [frameFolder, safeFrameCount]
  );

  // Start progressive frame preloading (1200px rootMargin on mobile, 2000px on desktop)
  useEffect(() => {
    if (reducedMotion || shouldPreload) return;
    const track = trackRef.current;
    if (!track) return;

    if (typeof IntersectionObserver === 'undefined') {
      setShouldPreload(true);
      return;
    }

    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldPreload(true);
          observer.disconnect();
        }
      },
      { rootMargin: isMobile ? '1200px 0px' : '2000px 0px' }
    );

    observer.observe(track);
    return () => observer.disconnect();
  }, [reducedMotion, shouldPreload]);

  // Size canvas sharply to viewport * min(devicePixelRatio, 2) via ResizeObserver
  useEffect(() => {
    if (reducedMotion) return;
    const viewport = viewportRef.current;
    const canvas = canvasRef.current;
    if (!viewport || !canvas) return;

    const syncCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextWidth = Math.max(1, Math.round(viewport.clientWidth * dpr));
      const nextHeight = Math.max(1, Math.round(viewport.clientHeight * dpr));

      if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
        canvas.width = nextWidth;
        canvas.height = nextHeight;
        lastDrawnIndexRef.current = -1;
        drawCurrentFrame(true);
      }
    };

    syncCanvasSize();

    const vv = window.visualViewport;
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', syncCanvasSize, { passive: true });
      window.addEventListener('orientationchange', syncCanvasSize, { passive: true });
      vv?.addEventListener('resize', syncCanvasSize, { passive: true });
      return () => {
        window.removeEventListener('resize', syncCanvasSize);
        window.removeEventListener('orientationchange', syncCanvasSize);
        vv?.removeEventListener('resize', syncCanvasSize);
      };
    }

    const observer = new ResizeObserver(() => {
      syncCanvasSize();
    });
    observer.observe(viewport);
    window.addEventListener('resize', syncCanvasSize, { passive: true });
    window.addEventListener('orientationchange', syncCanvasSize, { passive: true });
    vv?.addEventListener('resize', syncCanvasSize, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', syncCanvasSize);
      window.removeEventListener('orientationchange', syncCanvasSize);
      vv?.removeEventListener('resize', syncCanvasSize);
    };
  }, [reducedMotion, drawCurrentFrame]);

  // Subscribe to shared cache updates and kick off desktop (240) or mobile (120) progressive preload
  useEffect(() => {
    if (reducedMotion || !frameFolder) return;

    const entry = getOrCreateCacheEntry(frameFolder, safeFrameCount);
    const onFrameLoaded = () => drawCurrentFrame(false);
    entry.listeners.add(onFrameLoaded);

    // Draw immediately if frames were already decoded by another section sharing this folder
    drawCurrentFrame(true);

    if (shouldPreload) {
      const step = typeof window !== 'undefined' && window.innerWidth < 768 ? 2 : 1;
      void ensureFolderPreloaded(frameFolder, safeFrameCount, step);
    }

    return () => {
      entry.listeners.delete(onFrameLoaded);
    };
  }, [reducedMotion, shouldPreload, frameFolder, safeFrameCount, drawCurrentFrame]);

  // Smooth rAF exponential damping mapping scroll progress 0 -> 1 to crisp single frames
  useEffect(() => {
    let lastTimestamp = performance.now();

    const updateVisuals = (visualProgress: number) => {
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.01, visualProgress)})`;
      }

      if (mediaLayerRef.current) {
        const dissolveOpacity = reducedMotion
          ? 1
          : computeBoundaryDissolveOpacity(visualProgress);
        mediaLayerRef.current.style.opacity = dissolveOpacity.toFixed(4);
      }

      if (enableSkyClouds && !reducedMotion) {
        if (upperCloudRef.current) {
          upperCloudRef.current.style.transform = `translate3d(${(-visualProgress * 18).toFixed(3)}%, 0, 0)`;
        }
        if (lowerCloudRef.current) {
          lowerCloudRef.current.style.transform = `translate3d(${(-visualProgress * 10).toFixed(3)}%, 0, 0)`;
        }
      }

      if (!reducedMotion) {
        drawCurrentFrame(false);
      }
    };

    // Smooth rAF low-tension velocity-spring glide mapping scroll progress 0 -> 1 to crisp single frames
    const stepLoop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTimestamp) / 1000));
      lastTimestamp = now;

      const target = targetProgressRef.current;

      if (reducedMotion) {
        currentProgressRef.current = target;
        velocityRef.current = 0;
        updateVisuals(target);
        rafIdRef.current = null;
        return;
      }

      const step = stepCanvasSpringProgress(
        currentProgressRef.current,
        target,
        velocityRef.current,
        dt,
        CANVAS_SPRING_STIFFNESS,
        CANVAS_SPRING_DAMPING
      );
      currentProgressRef.current = step.progress;
      velocityRef.current = step.velocity;
      updateVisuals(step.progress);

      if (step.settled) {
        rafIdRef.current = null;
        return;
      }

      rafIdRef.current = window.requestAnimationFrame(stepLoop);
    };

    const syncScrollTarget = () => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const progress = computeScrollProgress(rect.top, track.offsetHeight, window.innerHeight);
      targetProgressRef.current = progress;

      let nextBend = computeActiveBend(progress, revealWindows);
      let nextZone = computeSectionZone(progress, revealWindows);

      if (revealWindows.length > 0) {
        const lastIdx = revealWindows.length - 1;
        if (progress < revealWindows[0].start) {
          nextBend = 0;
          nextZone = 1;
        } else if (progress > revealWindows[lastIdx].end) {
          nextBend = lastIdx;
          nextZone = lastIdx * 2 + 1;
        }
      }

      if (nextBend !== activeBendRef.current) {
        activeBendRef.current = nextBend;
        setActiveBend(nextBend);
      }

      if (nextZone !== sectionZoneRef.current) {
        sectionZoneRef.current = nextZone;
        setSectionZone(nextZone);
      }

      if (rafIdRef.current === null) {
        lastTimestamp = performance.now();
        rafIdRef.current = window.requestAnimationFrame(stepLoop);
      }
    };

    syncScrollTarget();
    window.addEventListener('scroll', syncScrollTarget, { passive: true });
    window.addEventListener('resize', syncScrollTarget, { passive: true });

    return () => {
      window.removeEventListener('scroll', syncScrollTarget);
      window.removeEventListener('resize', syncScrollTarget);
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [revealWindows, reducedMotion, drawCurrentFrame, enableSkyClouds]);

  const jumpToBend = (bendIndex: number) => {
    const track = trackRef.current;
    if (!track) return;
    const trackTop = track.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    const targetProgress = computeBendCenterProgress(bendIndex, revealWindows);
    const destinationY = trackTop + targetProgress * scrollable;
    springScrollTo(destinationY);
  };

  const getCardPhase = (index: number): CardPhase => computeCardPhaseFromZone(index, sectionZone);

  return (
    <section
      id={id}
      ref={trackRef}
      className={`relative w-full ${trackHeightClass}`}
      data-testid={id ? `scrub-section-${id}` : undefined}
      data-active-step={activeBend === null ? 'none' : String(activeBend)}
    >
      <div
        ref={viewportRef}
        className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-[#0A0E12]"
      >
        {/* Media wrapper: subtle boundary dissolve ONLY at progress 0.00-0.02 & 0.98-1.00; 100% untinted in between */}
        <div
          ref={mediaLayerRef}
          data-testid={id ? `scrub-media-${id}` : undefined}
          className="absolute inset-0 will-change-[opacity]"
        >
          {/* High-res poster fallback at 100% native clarity */}
          <img
            src={posterSrc}
            alt={videoAlt}
            loading="eager"
            decoding="async"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-100"
          />

          {/* Full-bleed WebP frame sequence canvas at 100% native clarity */}
          {!reducedMotion && (
            <canvas
              ref={canvasRef}
              aria-label={videoAlt}
              role="img"
              data-testid={id ? `scrub-canvas-${id}` : undefined}
              className="absolute inset-0 h-full w-full opacity-100"
            />
          )}
        </div>

        {/* Scroll-linked upper-sky twilight clouds — strictly confined to top 48% and masked to 0% before ridgeline */}
        {enableSkyClouds && (
          <div
            aria-hidden="true"
            data-testid={id ? `sky-clouds-${id}` : 'sky-clouds'}
            className="twilight-sky-mask pointer-events-none absolute inset-x-0 top-0 z-[4] h-[48%] overflow-hidden"
          >
            {/* Upper cool alpine twilight wisps: -18% scroll drift + gentle ambient float */}
            <div
              ref={upperCloudRef}
              className="absolute inset-y-0 left-0 w-[142%] will-change-transform"
              style={{ transform: 'translate3d(0%, 0, 0)' }}
            >
              <div className="twilight-cloud-upper h-full w-full blur-[22px] opacity-90" />
            </div>

            {/* Horizon dusk peach-gold mist band: -10% scroll drift + gentle ambient float */}
            <div
              ref={lowerCloudRef}
              className="absolute inset-y-0 left-0 w-[132%] will-change-transform"
              style={{ transform: 'translate3d(0%, 0, 0)' }}
            >
              <div className="twilight-cloud-lower h-full w-full blur-[26px] opacity-85" />
            </div>
          </div>
        )}

        {/* Subtle h-14 edge feathers + hairline seams — keeps canyon and evergreen river scenes bright */}
        <SectionSeam className="pointer-events-none absolute inset-x-0 top-0 z-[6]" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-14 bg-gradient-to-b from-[#0A0E12]/70 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-14 bg-gradient-to-t from-[#0A0E12]/70 to-transparent"
        />
        <SectionSeam className="pointer-events-none absolute inset-x-0 bottom-0 z-[6]" />

        {/* Foreground content sits strictly in compact glass cards */}
        <div className="relative z-10 h-full w-full pointer-events-none">
          {children({
            activeBend,
            getCardPhase,
            jumpToBend,
            reducedMotion,
            progressBarRef,
          })}
        </div>
      </div>
    </section>
  );
};
