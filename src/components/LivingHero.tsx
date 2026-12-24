import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { useBlobVideoUrl } from '../utils/useBlobVideoUrl';
import { springScrollToHash } from '../utils/magneticScroll';
import { SectionSeam } from './SectionPhaseReveal';

const HERO_VIDEO_SRC = '/media/hero-lake-loop-video.mp4?v=5';
const HERO_POSTER_SRC = '/media/hero-lake-plain.jpeg?v=5';

export const LivingHero: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const heroContentRef = useRef<HTMLDivElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [isHeroVisible, setIsHeroVisible] = useState(true);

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
      className="relative flex min-h-screen w-full items-center overflow-hidden bg-[#0A0E12] pt-24 pb-20"
    >
      {/* Full-bleed untinted 4K looping twilight lake video playing from RAM at 100% native clarity */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <img
          src={HERO_POSTER_SRC}
          alt="Pacific Northwest mountain lake at twilight beneath evergreen ridgelines"
          fetchPriority="high"
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center opacity-100"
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
            className="absolute inset-0 h-full w-full object-cover object-center opacity-100"
          />
        )}
      </div>

      {/* Compact editorial hero text block — open mountains & lake with crisp local text-shadow */}
      <div
        ref={heroContentRef}
        className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8 lg:px-10 will-change-transform"
      >
        <div className="max-w-2xl">
          <p className="hero-text-shadow text-[13px] font-medium tracking-wide text-[#F4F6F8]/95">
            <span>Southern Oregon Field Guide</span>
            <span className="mx-2 text-white/55" aria-hidden="true">
              ·
            </span>
            <span>Medford, Central Point, Grants Pass &amp; Ashland</span>
          </p>

          <h1 className="hero-text-shadow mt-4 text-[clamp(2.25rem,4.5vw,3.85rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-[#F4F6F8]">
            Practical AI for Southern Oregon Businesses — Without the Hype.
          </h1>

          <p className="hero-text-shadow mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-[#F4F6F8]/95">
            A plain-English field guide to what AI actually does for a local business, what it
            costs, and two straightforward ways to put it to work.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#river-fork"
              onClick={(e) => {
                if (springScrollToHash('#river-fork')) e.preventDefault();
              }}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#F4F6F8] px-6 py-3 text-sm font-semibold text-[#0A0E12] shadow-[0_8px_28px_rgba(0,0,0,0.45)] hover:bg-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0E12]"
            >
              <span>Explore the Two Paths</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href="#book-call"
              onClick={(e) => {
                if (springScrollToHash('#book-call')) e.preventDefault();
              }}
              className="glass-panel-compact inline-flex min-h-[48px] items-center justify-center rounded-lg px-6 py-3 text-sm font-semibold text-[#F4F6F8] hover:bg-[#0A0E12]/85 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0]"
            >
              Book a Free 15-Min Call
            </a>
          </div>
        </div>
      </div>

      {/* Subtle Scroll Cue */}
      <a
        href="#why-ai"
        onClick={(e) => {
          if (springScrollToHash('#why-ai')) e.preventDefault();
        }}
        aria-label="Scroll to The Reality Check"
        className="hero-text-shadow absolute bottom-7 left-1/2 z-10 -translate-x-1/2 flex flex-col items-center gap-2 text-xs font-medium text-[#F4F6F8]/90 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] rounded-md px-2 py-1"
      >
        <span>Scroll the field guide</span>
        <ArrowDown className="animate-scroll-cue h-4 w-4" aria-hidden="true" />
      </a>

      {/* Soft bottom obsidian edge feather ONLY — seamless melt into the first lake */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-36 bg-gradient-to-t from-[#0A0E12] via-[#0A0E12]/55 to-transparent"
      />
      <SectionSeam className="pointer-events-none absolute inset-x-0 bottom-0 z-[6]" />
    </section>
  );
};
