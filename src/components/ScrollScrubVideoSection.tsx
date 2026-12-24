import React, { useEffect, useRef, useState } from 'react';
import {
  computeActiveBend,
  computeBendCenterProgress,
  computeSafeVideoTime,
  computeScrollProgress,
  lerp,
  RevealWindow,
  RIVER_BEND_WINDOWS,
} from '../utils/scrollMath';

export interface ScrollScrubRenderProps {
  activeBend: number | null;
  jumpToBend: (bendIndex: number) => void;
  reducedMotion: boolean;
  videoFailed: boolean;
  progressBarRef: React.RefObject<HTMLDivElement | null>;
}

interface ScrollScrubVideoSectionProps {
  id?: string;
  videoSrc: string;
  posterSrc: string;
  videoAlt: string;
  revealWindows?: readonly RevealWindow[];
  trackHeightClass?: string;
  children: (props: ScrollScrubRenderProps) => React.ReactNode;
}

/**
 * Reusable full-bleed sticky scroll-scrubbed video engine.
 * - Renders video and still fallback at 100% native clarity (ZERO dark scrims, overlays, or scale-up).
 * - Binds normalized track scroll progress [0..1] to video.currentTime using frame-rate-independent
 *   damped linear interpolation inside rAF, guarded by loadedmetadata and clamped to [0, duration - 0.05].
 * - Computes alternating pure-river travel gaps (activeBend === null) and reveal windows.
 * - Drives continuous hairline progress via direct DOM ref transform (scaleX) to avoid 60Hz React re-renders.
 */
export const ScrollScrubVideoSection: React.FC<ScrollScrubVideoSectionProps> = ({
  id,
  videoSrc,
  posterSrc,
  videoAlt,
  revealWindows = RIVER_BEND_WINDOWS,
  trackHeightClass = 'h-[520vh] md:h-[640vh]',
  children,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const [activeBend, setActiveBend] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const activeBendRef = useRef<number | null>(null);
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const videoReadyRef = useRef(false);
  const rafIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || reducedMotion) return;

    const handleLoadedMetadata = () => {
      if (Number.isFinite(video.duration) && video.duration > 0) {
        videoReadyRef.current = true;
        try {
          video.pause();
          const initialTime = computeSafeVideoTime(currentProgressRef.current, video.duration);
          video.currentTime = initialTime;
        } catch {
          setVideoFailed(true);
        }
      }
    };

    const handleError = () => {
      videoReadyRef.current = false;
      setVideoFailed(true);
    };

    if (video.readyState >= 1 && Number.isFinite(video.duration) && video.duration > 0) {
      handleLoadedMetadata();
    }

    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('error', handleError);

    return () => {
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('error', handleError);
    };
  }, [reducedMotion, videoSrc]);

  useEffect(() => {
    let lastTimestamp = performance.now();

    const updateVisuals = (visualProgress: number) => {
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.01, visualProgress)})`;
      }

      const video = videoRef.current;
      if (
        !reducedMotion &&
        !videoFailed &&
        video &&
        videoReadyRef.current &&
        video.duration > 0 &&
        !video.seeking
      ) {
        const nextTime = computeSafeVideoTime(visualProgress, video.duration);
        if (Math.abs(video.currentTime - nextTime) > 0.02) {
          try {
            video.currentTime = nextTime;
          } catch {
            setVideoFailed(true);
          }
        }
      }
    };

    const stepLoop = (now: number) => {
      const dt = Math.min(0.1, Math.max(0.008, (now - lastTimestamp) / 1000));
      lastTimestamp = now;

      const target = targetProgressRef.current;
      const current = currentProgressRef.current;
      const diff = Math.abs(target - current);

      if (reducedMotion || diff < 0.001) {
        currentProgressRef.current = target;
        updateVisuals(target);
        rafIdRef.current = null;
        return;
      }

      const smoothFactor = 1 - Math.exp(-10 * dt);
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
  }, [revealWindows, reducedMotion, videoFailed]);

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
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#0A0E12]">
        {/* High-res poster fallback at 100% native clarity */}
        <img
          src={posterSrc}
          alt={videoAlt}
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-100"
        />

        {!reducedMotion && !videoFailed && (
          <video
            ref={videoRef}
            src={videoSrc}
            poster={posterSrc}
            muted
            playsInline
            preload="auto"
            aria-label={videoAlt}
            className="absolute inset-0 h-full w-full object-cover object-center opacity-100"
          />
        )}

        {/* Zero tinting, zero dark scrims — foreground content sits strictly in compact glass cards */}
        <div className="relative z-10 h-full w-full pointer-events-none">
          {children({
            activeBend,
            jumpToBend,
            reducedMotion,
            videoFailed,
            progressBarRef,
          })}
        </div>
      </div>
    </section>
  );
};
