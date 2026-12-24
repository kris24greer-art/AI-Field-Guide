import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  buildFrameUrl,
  buildProgressiveLoadPlan,
  computeActiveBend,
  computeBendCenterProgress,
  computeFrameIndex,
  computeObjectCoverRect,
  computeScrollProgress,
  findNearestLoadedFrameIndex,
  lerp,
  RevealWindow,
  RIVER_BEND_WINDOWS,
} from '../utils/scrollMath';

export interface ScrollScrubRenderProps {
  activeBend: number | null;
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
  children: (props: ScrollScrubRenderProps) => React.ReactNode;
}

const DEFAULT_FRAME_COUNT = 240;
const PRELOAD_CONCURRENCY = 10;
const PASS_2_STRIDE = 4;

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

/**
 * Locked-60fps sticky scroll-scrubbed <canvas> WebP image-sequence engine.
 * - Progressively preloads 240 native 24fps frames when within 2500px of viewport:
 *   Pass 1: frame 0001.webp (drawn immediately; bails cleanly to posterSrc if absent)
 *   Pass 2: every 4th frame for immediate smooth scrubbing
 *   Pass 3: remaining frames in batches of 10 concurrent requests
 * - Draws one tack-sharp single frame at ctx.globalAlpha = 1.0 (zero double-exposure ghosting),
 *   falling back to the nearest loaded frame or posterSrc while loading.
 * - Sizes canvas to clientWidth/Height * min(devicePixelRatio, 2) via ResizeObserver.
 * - Uses smooth rAF exponential scroll damping (1 - Math.exp(-8 * dt)), settling at diff < 0.0004.
 * - Uses narrow h-20 top/bottom obsidian edge feathers so adjacent sections blend seamlessly while
 *   keeping the center 85%+ of the artwork 100% untinted.
 */
export const ScrollScrubVideoSection: React.FC<ScrollScrubVideoSectionProps> = ({
  id,
  frameFolder,
  frameCount = DEFAULT_FRAME_COUNT,
  posterSrc,
  videoAlt,
  revealWindows = RIVER_BEND_WINDOWS,
  trackHeightClass = 'h-[520vh] md:h-[640vh]',
  children,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const [activeBend, setActiveBend] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [shouldPreload, setShouldPreload] = useState(false);

  const activeBendRef = useRef<number | null>(null);
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const lastDrawnIndexRef = useRef(-1);
  const framesRef = useRef<Array<HTMLImageElement | null>>([]);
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

  // Draw one 100% sharp single frame (nearest loaded fallback if still preloading)
  const drawCurrentFrame = useCallback(
    (force = false) => {
      const canvas = canvasRef.current;
      if (!canvas || canvas.width <= 0 || canvas.height <= 0) return;

      const frames = framesRef.current;
      const targetIndex = computeFrameIndex(currentProgressRef.current, safeFrameCount);
      const nearestIdx = findNearestLoadedFrameIndex(
        targetIndex,
        (idx) => Boolean(frames[idx]),
        safeFrameCount
      );

      // Keep canvas transparent while no frames are loaded so posterSrc shows undisturbed
      if (nearestIdx === -1) return;
      if (!force && nearestIdx === lastDrawnIndexRef.current) return;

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
      lastDrawnIndexRef.current = nearestIdx;
    },
    [safeFrameCount]
  );

  // Start progressive frame preloading when section comes within 2500px of viewport
  useEffect(() => {
    if (reducedMotion || shouldPreload) return;
    const track = trackRef.current;
    if (!track) return;

    if (typeof IntersectionObserver === 'undefined') {
      setShouldPreload(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldPreload(true);
          observer.disconnect();
        }
      },
      { rootMargin: '2500px 0px' }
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

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', syncCanvasSize, { passive: true });
      return () => window.removeEventListener('resize', syncCanvasSize);
    }

    const observer = new ResizeObserver(() => {
      syncCanvasSize();
    });
    observer.observe(viewport);
    window.addEventListener('resize', syncCanvasSize, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', syncCanvasSize);
    };
  }, [reducedMotion, drawCurrentFrame]);

  // Progressive 3-pass WebP frame preloader (Pass 1: frame 1, Pass 2: stride 4, Pass 3: rest in batches of 10)
  useEffect(() => {
    if (reducedMotion || !shouldPreload || !frameFolder) return;

    let cancelled = false;
    framesRef.current = new Array<HTMLImageElement | null>(safeFrameCount).fill(null);
    lastDrawnIndexRef.current = -1;

    const plan = buildProgressiveLoadPlan(safeFrameCount, PASS_2_STRIDE);

    const loadBatch = async (indices: number[]) => {
      for (let i = 0; i < indices.length; i += PRELOAD_CONCURRENCY) {
        if (cancelled) return;
        const batch = indices.slice(i, i + PRELOAD_CONCURRENCY);
        await Promise.all(
          batch.map(async (frameIdx) => {
            const url = buildFrameUrl(frameFolder, frameIdx);
            const img = await loadFrameImage(url);
            if (cancelled || !img) return;
            framesRef.current[frameIdx] = img;
            drawCurrentFrame(false);
          })
        );
      }
    };

    const runPreload = async () => {
      // Pass 1: load frame 0001.webp first and draw immediately
      const firstIndex = plan.pass1[0];
      if (firstIndex === undefined) return;
      const firstImg = await loadFrameImage(buildFrameUrl(frameFolder, firstIndex));
      if (cancelled) return;

      if (!firstImg) {
        // Frames are not present yet; keep clean posterSrc fallback without firing 404 storms
        return;
      }

      framesRef.current[firstIndex] = firstImg;
      drawCurrentFrame(true);

      // Pass 2: every 4th frame so smooth scrubbing fills in quickly without mid-river jumps
      await loadBatch(plan.pass2);
      if (cancelled) return;

      // Pass 3: all remaining frames in batches of 10 concurrent requests
      await loadBatch(plan.pass3);
    };

    void runPreload();

    return () => {
      cancelled = true;
    };
  }, [reducedMotion, shouldPreload, frameFolder, safeFrameCount, drawCurrentFrame]);

  // Smooth rAF exponential damping mapping scroll progress 0 -> 1 to crisp single frames
  useEffect(() => {
    let lastTimestamp = performance.now();

    const updateVisuals = (visualProgress: number) => {
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.01, visualProgress)})`;
      }

      if (!reducedMotion) {
        drawCurrentFrame(false);
      }
    };

    const stepLoop = (now: number) => {
      const dt = Math.min(0.1, Math.max(0.008, (now - lastTimestamp) / 1000));
      lastTimestamp = now;

      const target = targetProgressRef.current;
      const current = currentProgressRef.current;
      const diff = Math.abs(target - current);

      if (reducedMotion || diff < 0.0004) {
        currentProgressRef.current = target;
        updateVisuals(target);
        rafIdRef.current = null;
        return;
      }

      const smoothFactor = 1 - Math.exp(-8 * dt);
      const next = lerp(current, target, smoothFactor);
      currentProgressRef.current = next;
      updateVisuals(next);
      rafIdRef.current = window.requestAnimationFrame(stepLoop);
    };

    const syncScrollTarget = () => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const progress = computeScrollProgress(rect.top, track.offsetHeight, window.innerHeight);
      targetProgressRef.current = progress;

      const nextBend = computeActiveBend(progress, revealWindows);
      if (nextBend !== activeBendRef.current) {
        activeBendRef.current = nextBend;
        setActiveBend(nextBend);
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
  }, [revealWindows, reducedMotion, drawCurrentFrame]);

  const jumpToBend = (bendIndex: number) => {
    const track = trackRef.current;
    if (!track) return;
    const trackTop = track.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    const targetProgress = computeBendCenterProgress(bendIndex, revealWindows);
    const destinationY = trackTop + targetProgress * scrollable;
    window.scrollTo({
      top: destinationY,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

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
        className="sticky top-0 h-screen w-full overflow-hidden bg-[#0A0E12]"
      >
        {/* High-res poster fallback at 100% native clarity */}
        <img
          src={posterSrc}
          alt={videoAlt}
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

        {/* Narrow feathered obsidian top/bottom edge blends — center 85%+ stays 100% untinted */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-20 bg-gradient-to-b from-[#0A0E12] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-20 bg-gradient-to-t from-[#0A0E12] to-transparent"
        />

        {/* Foreground content sits strictly in compact glass cards */}
        <div className="relative z-10 h-full w-full pointer-events-none">
          {children({
            activeBend,
            jumpToBend,
            reducedMotion,
            progressBarRef,
          })}
        </div>
      </div>
    </section>
  );
};
