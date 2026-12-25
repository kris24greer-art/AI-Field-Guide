import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Pause, Play } from 'lucide-react';
import { useBlobVideoUrl } from '../utils/useBlobVideoUrl';
import { springScrollToHash } from '../utils/magneticScroll';
import { SectionSeam } from './SectionPhaseReveal';
import { useGuidedTourContext } from './GuidedTourUI';

const HERO_VIDEO_SRC = '/media/hero-lake-loop-video.mp4?v=9';
const HERO_POSTER_SRC = '/media/hero-lake-plain.jpeg?v=9';

export const LivingHero: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const heroContentRef = useRef<HTMLDivElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [isHeroVisible, setIsHeroVisible] = useState(true);

  const tour = useGuidedTourContext();
  const resolvedHeroUrl = useBlobVideoUrl(HERO_VIDEO_SRC, !reducedMotion);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Automatically pause the 4K hero loop when scrolled out of view so only one video decodes at a time
  useEffect(() => {
    if (reducedMotion) return;
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        setIsHeroVisible(entries.some((entry) => entry.isIntersecting));
      },
      { rootMargin: '200px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || reducedMotion || videoFailed || !resolvedHeroUrl) return;

    const syncPlayState = () => {
      if (isHeroVisible) {
        const p = video.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {});
        }
      } else {
        video.pause();
      }
    };

    syncPlayState();
    video.addEventListener('canplay', syncPlayState);
    return () => {
      video.removeEventListener('canplay', syncPlayState);
    };
  }, [reducedMotion, videoFailed, resolvedHeroUrl, isHeroVisible]);

  // Smooth, non-obstructive scroll-linked elevation & opacity phase transition as hero departs
  useEffect(() => {
    const contentEl = heroContentRef.current;
    if (!contentEl) return;

    if (reducedMotion) {
      contentEl.style.opacity = '1';
      contentEl.style.transform = 'translate3d(0, 0, 0)';
      return;
    }

    let rafId: number | null = null;
    const syncHeroPhase = () => {
      rafId = null;
      const vh = window.innerHeight || 900;
      const scrollY = Math.max(0, window.scrollY || 0);
      const progress = Math.min(1, scrollY / (vh * 0.72));
      const opacity = 1 - progress * 0.42;
      const liftPx = progress * 24;
      contentEl.style.opacity = opacity.toFixed(3);
      contentEl.style.transform = `translate3d(0, ${(-liftPx).toFixed(2)}px, 0)`;
    };

    const scheduleSync = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(syncHeroPhase);
    };

    syncHeroPhase();
    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', scheduleSync);
    };
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden bg-[#0A0E12] pt-20 pb-5 sm:pt-24 sm:pb-8"
    >
      {/* Full-bleed untinted 4K looping twilight lake video playing from RAM at 100% native clarity */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <img
          src={HERO_POSTER_SRC}
          alt="Pacific Northwest mountain lake at twilight beneath evergreen ridgelines"
          fetchPriority="high"
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-[50%_40%] md:object-center opacity-100"
        />
        {!reducedMotion && !videoFailed && resolvedHeroUrl && (
          <video
            ref={videoRef}
            src={resolvedHeroUrl}
            poster={HERO_POSTER_SRC}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            onError={() => setVideoFailed(true)}
            aria-label="Looping Pacific Northwest mountain lake at twilight"
            className="absolute inset-0 h-full w-full object-cover object-[50%_40%] md:object-center opacity-100"
          />
        )}
      </div>

      {/* Directional dark scrim behind left text column — keeps right-side lake & mountains crisp */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-r from-[#0A0E12]/68 via-[#0A0E12]/36 to-transparent md:via-[#0A0E12]/22"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-b from-[#0A0E12]/40 via-transparent to-[#0A0E12]/55 md:hidden"
      />

      {/* Balanced vertical centering inside flex-1 so CTAs always stay separated from the bottom scroll cue */}
      <div className="relative z-10 flex flex-1 items-center py-3 sm:py-10">
        <div
          ref={heroContentRef}
          className="mx-auto w-full max-w-6xl px-5 sm:px-8 lg:px-10 will-change-transform"
        >
          <div className="max-w-2xl">
            <p className="eyebrow-glass-pill rounded-2xl sm:rounded-full flex-col items-start gap-0.5 sm:flex-row sm:items-center sm:gap-1.5 text-[12px] sm:text-[13px] font-medium tracking-wide text-[#F4F7FA]">
              <span>Southern Oregon Field Guide</span>
              <span className="hidden sm:inline text-[#BCCAD8]" aria-hidden="true">
                ·
              </span>
              <span className="text-[#DCE5EE]">
                Medford, Central Point, Grants Pass &amp; Ashland
              </span>
            </p>

            <h1 className="hero-text-shadow mt-3.5 sm:mt-4 text-[32px] leading-[1.08] sm:text-5xl lg:text-[clamp(3rem,4.4vw,3.75rem)] font-semibold tracking-[-0.025em] text-[#F4F7FA]">
              Practical AI for Southern Oregon Businesses — Without the Hype.
            </h1>

            <p className="hero-text-shadow mt-3.5 sm:mt-5 max-w-xl text-[15px] sm:text-lg leading-relaxed text-[#F4F7FA]">
              A plain-English field guide to what AI actually does for a local business, what it
              costs, and two straightforward ways to put it to work.
            </p>

            <div
              data-testid="hero-cta-group"
              className="mt-5 sm:mt-8 flex flex-wrap items-center gap-2.5 sm:gap-3.5"
            >
              <a
                href="#river-fork"
                onClick={(e) => {
                  if (springScrollToHash('#river-fork')) e.preventDefault();
                }}
                className="apple-bubble-btn inline-flex min-h-[44px] sm:min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#F4F7FA] px-5 sm:px-6 py-2.5 sm:py-3 text-sm font-semibold text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_8px_28px_rgba(0,0,0,0.42)] hover:bg-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0E12]"
              >
                <span>Explore the Two Paths</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href="#book-call"
                onClick={(e) => {
                  if (springScrollToHash('#book-call')) e.preventDefault();
                }}
                className="apple-glass-pill nav-link-shadow inline-flex min-h-[44px] sm:min-h-[48px] items-center justify-center rounded-full px-5 sm:px-6 py-2.5 sm:py-3 text-sm font-semibold text-[#F4F7FA] hover:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0]"
              >
                Book a Free 15-Min Call
              </a>

              <button
                type="button"
                data-tour-control="true"
                data-testid="hero-guided-tour-btn"
                aria-pressed={Boolean(tour?.isActive)}
                onClick={() => {
                  if (!tour) return;
                  if (tour.isActive) {
                    tour.togglePause();
                  } else {
                    tour.startTour();
                  }
                }}
                className="apple-glass-pill nav-link-shadow inline-flex min-h-[44px] sm:min-h-[48px] items-center justify-center gap-2 rounded-full px-5 py-2.5 sm:py-3 text-sm font-semibold text-[#F4F7FA] hover:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0]"
              >
                {tour?.isActive && !tour.isPaused ? (
                  <>
                    <Pause className="h-3.5 w-3.5 fill-current text-[#64C8F0]" aria-hidden="true" />
                    <span>Pause Tour</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current text-[#64C8F0]" aria-hidden="true" />
                    <span>{tour?.isActive ? 'Resume Tour' : 'Guided Tour'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Frosted-Glass Scroll Cue in normal flex flow so it never collides with hero CTAs */}
      <div className="relative z-10 mt-3 sm:mt-4 flex justify-center">
        <a
          href="#why-ai"
          data-testid="hero-scroll-cue"
          onClick={(e) => {
            if (springScrollToHash('#why-ai')) e.preventDefault();
          }}
          aria-label="Scroll to The Reality Check"
          className="apple-glass-pill nav-link-shadow inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium text-[#F4F7FA] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0]"
        >
          <span>Scroll the field guide</span>
          <ArrowDown className="animate-scroll-cue h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      {/* Soft bottom obsidian edge feather ONLY — seamless melt into the first lake */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-16 sm:h-24 bg-gradient-to-t from-[#0A0E12] via-[#0A0E12]/55 to-transparent"
      />
      <SectionSeam className="pointer-events-none absolute inset-x-0 bottom-0 z-[6]" />
    </section>
  );
};
