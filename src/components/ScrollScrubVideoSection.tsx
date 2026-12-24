import React, { useEffect, useRef, useState } from 'react';
import {
  computeActiveStepIndex,
  computeSafeVideoTime,
  computeScrollProgress,
  computeStepTargetProgress,
  lerp,
} from '../utils/scrollMath';

export interface ScrollScrubRenderProps {
  activeStep: number;
  jumpToStep: (stepIndex: number) => void;
  reducedMotion: boolean;
  videoFailed: boolean;
  progressBarRef: React.RefObject<HTMLDivElement | null>;
}

interface ScrollScrubVideoSectionProps {
  id?: string;
  videoSrc: string;
  posterSrc: string;
  videoAlt: string;
  stepCount: number;
  trackHeightClass?: string;
  scrimClassName?: string;
  children: (props: ScrollScrubRenderProps) => React.ReactNode;
}

/**
 * Reusable full-bleed sticky scroll-scrubbed video engine.
 * - Binds normalized track scroll progress [0..1] to video.currentTime using damped lerp inside rAF.
 * - Guards seeking until loadedmetadata fires and clamps safely to [0, duration - 0.05].
 * - Respects prefers-reduced-motion: reduce and falls back cleanly to poster still if video scrubbing fails.
 * - Avoids 60Hz React re-renders: updates progress bar via direct DOM ref transform and only triggers React state
 *   when the discrete activeStep index changes.
 */
export const ScrollScrubVideoSection: React.FC<ScrollScrubVideoSectionProps> = ({
  id,
  videoSrc,
  posterSrc,
  videoAlt,
  stepCount,
  trackHeightClass = 'h-[340vh] md:h-[420vh]',
  scrimClassName = 'bg-gradient-to-b from-[#0A0E12]/70 via-[#0A0E12]/40 to-[#0A0E12]/80',
  children,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const stillBackdropRef = useRef<HTMLImageElement | null>(null);

  const [activeStep, setActiveStep] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const activeStepRef = useRef(0);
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
      // Update sleek progress bar transform directly (compositor-only, zero React re-renders)
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleY(${Math.max(0.04, visualProgress)})`;
      }

      // Subtle depth scale for reduced-motion or fallback still image
      if ((reducedMotion || videoFailed) && stillBackdropRef.current) {
        const scale = reducedMotion ? 1 : 1.0 + visualProgress * 0.04;
        stillBackdropRef.current.style.transform = `scale(${scale.toFixed(4)})`;
      }

      // Scrub video safely when metadata is ready, motion is permitted, and decoder isn't mid-seek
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
        if (Math.abs(video.currentTime - nextTime) > 0.025) {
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

      // Frame-rate-independent exponential damping (consistent across 120Hz, 60Hz, and lower FPS)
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

      // Update active bend card immediately from true scroll progress so UI never lags video decode
      const nextStep = computeActiveStepIndex(progress, stepCount);
      if (nextStep !== activeStepRef.current) {
        activeStepRef.current = nextStep;
        setActiveStep(nextStep);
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
  }, [stepCount, reducedMotion, videoFailed]);

  const jumpToStep = (stepIndex: number) => {
    const track = trackRef.current;
    if (!track) return;
    const trackTop = track.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    const targetProgress = computeStepTargetProgress(stepIndex, stepCount);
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
      data-active-step={activeStep}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#0A0E12]">
        {/* Always keep high-res poster underneath so zero black flashes occur during video decode */}
        <img
          ref={stillBackdropRef}
          src={posterSrc}
          alt={videoAlt}
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-500 will-change-transform"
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
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        )}

        {/* Measured contrast scrim for WCAG AA legibility over every video frame */}
        <div className={`pointer-events-none absolute inset-0 ${scrimClassName}`} aria-hidden="true" />

        {/* Foreground content layer */}
        <div className="relative z-10 h-full w-full">
          {children({
            activeStep,
            jumpToStep,
            reducedMotion,
            videoFailed,
            progressBarRef,
          })}
        </div>
      </div>
    </section>
  );
};
