import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CANVAS_SPRING_DAMPING,
  CANVAS_SPRING_STIFFNESS,
  CardPhase,
  clamp,
  computeActiveBend,
  computeBendCenterProgress,
  computeBoundaryDissolveOpacity,
  computeCardPhaseFromZone,
  computeObjectCoverRect,
  computeScrollProgress,
  computeSectionZone,
  RevealWindow,
  RIVER_BEND_WINDOWS,
  stepCanvasSpringProgress,
} from '../utils/scrollMath';
import { springScrollTo } from '../utils/magneticScroll';
import { getFrameStore, pickFrameProfile } from '../utils/frameStore';
import { FULL_BLEED_SIZES, HdPicture } from './HdPicture';
import { LightMotes } from './LightMotes';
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
  posterBase: string;
  posterHas4k?: boolean;
  /** Colour of the drifting light motes over the water. */
  accent: 'copper' | 'alpine' | 'both';
  videoAlt: string;
  revealWindows?: readonly RevealWindow[];
  trackHeightClass?: string;
  enableSkyClouds?: boolean;
  children: (props: ScrollScrubRenderProps) => React.ReactNode;
}

const DEFAULT_FRAME_COUNT = 240;
/** How long the page must rest before the full-quality frame is fetched. */
const SHARP_DELAY_MS = 140;
const SHARP_FADE_MS = 260;

/**
 * Sticky scroll-scrubbed canvas scene.
 * Light frames play while the page moves; the original 2560px frame fades in once it rests.
 * See `frameStore` for how frames are downloaded and decoded.
 */
function prefersLessData(): boolean {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return Boolean(connection?.saveData);
}

export const ScrollScrubVideoSection: React.FC<ScrollScrubVideoSectionProps> = ({
  id,
  frameFolder,
  frameCount = DEFAULT_FRAME_COUNT,
  posterBase,
  posterHas4k = false,
  accent,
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
  const [isNear, setIsNear] = useState(false);

  const activeBendRef = useRef<number | null>(initialBend);
  const sectionZoneRef = useRef<number>(initialZone);
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const velocityRef = useRef(0);
  const lastDrawnKeyRef = useRef(-1);
  const rafIdRef = useRef<number | null>(null);

  const store = getFrameStore(frameFolder, Math.max(1, Math.floor(frameCount)));

  // Observe prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const framePosition = useCallback(
    () => clamp(currentProgressRef.current, 0, 1) * (store.length - 1),
    [store]
  );

  const paint = useCallback((image: ImageBitmap, alpha = 1) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    // A closed bitmap reports zero size.
    if (!canvas || !ctx || image.width === 0) return;
    const rect = computeObjectCoverRect(image.width, image.height, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.globalAlpha = alpha;
    ctx.drawImage(image, rect.dx, rect.dy, rect.dWidth, rect.dHeight);
    ctx.globalAlpha = 1;
  }, []);

  // Blends neighbouring frames while moving so slow scrolling still looks like video
  const drawCurrentFrame = useCallback(
    (force = false) => {
      const position = framePosition();
      store.setFocus(position);

      const { low, high, mix, key } = store.between(position);
      if (low && high) {
        const drawKey = Math.round((key + mix) * 64);
        if (!force && drawKey === lastDrawnKeyRef.current) return;
        paint(low);
        if (mix > 0.02) paint(high, mix);
        lastDrawnKeyRef.current = drawKey;
        return;
      }

      const nearest = store.nearest(position);
      if (!nearest) return;
      const drawKey = nearest.slot * 64 + 0.5;
      if (!force && drawKey === lastDrawnKeyRef.current) return;
      paint(nearest.bitmap);
      lastDrawnKeyRef.current = drawKey;
    },
    [framePosition, paint, store]
  );

  // Once the page rests, fade in the original full-quality frame for this position
  const sharpAbortRef = useRef<AbortController | null>(null);
  const isSharpRef = useRef(false);
  const isNearRef = useRef(false);

  const cancelSharp = useCallback(() => {
    sharpAbortRef.current?.abort();
    sharpAbortRef.current = null;
    isSharpRef.current = false;
  }, []);

  const scheduleSharp = useCallback(() => {
    cancelSharp();
    const canvas = canvasRef.current;
    if (!canvas || !isNearRef.current) return;
    const drawnWidth = computeObjectCoverRect(16, 9, canvas.width, canvas.height).dWidth;
    if (drawnWidth <= 1680 || prefersLessData()) return;

    const controller = new AbortController();
    const { signal } = controller;
    sharpAbortRef.current = controller;
    window.setTimeout(async () => {
      if (signal.aborted) return;
      const image = await store.loadSharp(framePosition(), signal);
      if (!image || signal.aborted) return;
      isSharpRef.current = true;
      const startedAt = performance.now();
      const fade = (now: number) => {
        if (signal.aborted) return;
        const t = Math.min(1, Math.max(0, (now - startedAt) / SHARP_FADE_MS));
        // Painting repeatedly over itself accumulates, so small steps still reach full strength.
        paint(image, t < 1 ? t * 0.35 : 1);
        if (t < 1) window.requestAnimationFrame(fade);
      };
      window.requestAnimationFrame(fade);
    }, SHARP_DELAY_MS);
  }, [cancelSharp, framePosition, paint, store]);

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

  // Only the scene on (or about to come on) screen keeps decoded frames in memory
  useEffect(() => {
    const track = trackRef.current;
    if (reducedMotion || !track) return;
    const owner = Symbol(frameFolder);
    if (typeof IntersectionObserver === 'undefined') {
      isNearRef.current = true;
      setIsNear(true);
      store.setActive(owner, true);
      return () => store.setActive(owner, false);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const near = entries[entries.length - 1].isIntersecting;
        isNearRef.current = near;
        setIsNear(near);
        store.setActive(owner, near);
        if (near) {
          lastDrawnKeyRef.current = -1;
          drawCurrentFrame(true);
          scheduleSharp();
        } else {
          cancelSharp();
        }
      },
      { rootMargin: '60% 0px' }
    );
    observer.observe(track);
    return () => {
      observer.disconnect();
      store.setActive(owner, false);
    };
  }, [reducedMotion, frameFolder, store, drawCurrentFrame, scheduleSharp, cancelSharp]);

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
        lastDrawnKeyRef.current = -1;
        drawCurrentFrame(true);
        scheduleSharp();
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
  }, [reducedMotion, drawCurrentFrame, scheduleSharp]);

  // Redraw as frames arrive, and start the download when the scene is close
  useEffect(() => {
    if (reducedMotion) return;
    const unsubscribe = store.subscribe(() => {
      if (!isSharpRef.current) drawCurrentFrame(false);
    });
    drawCurrentFrame(true);
    if (shouldPreload) store.start(pickFrameProfile(window.innerWidth, prefersLessData()));
    return () => {
      unsubscribe();
    };
  }, [reducedMotion, shouldPreload, store, drawCurrentFrame]);

  useEffect(() => cancelSharp, [cancelSharp]);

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
        scheduleSharp();
        return;
      }

      rafIdRef.current = window.requestAnimationFrame(stepLoop);
    };

    const syncScrollTarget = () => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const progress = computeScrollProgress(rect.top, track.offsetHeight, window.innerHeight);
      const moved = progress !== targetProgressRef.current;
      targetProgressRef.current = progress;
      if (moved) cancelSharp();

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

      if (rafIdRef.current === null && (moved || lastDrawnKeyRef.current === -1)) {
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
  }, [revealWindows, reducedMotion, drawCurrentFrame, enableSkyClouds, scheduleSharp, cancelSharp]);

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
          <HdPicture
            base={posterBase}
            has4k={posterHas4k}
            alt={videoAlt}
            sizes={FULL_BLEED_SIZES}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />

          {/* Full-bleed frame sequence canvas */}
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

        {!reducedMotion && isNear && <LightMotes accent={accent} />}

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

        <div aria-hidden="true" className="scene-title-scrim pointer-events-none absolute inset-0 z-[5]" />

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
