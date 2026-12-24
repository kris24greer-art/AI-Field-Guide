import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';

export const LivingHero: React.FC = () => {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return (
    <section
      id="top"
      className="relative flex min-h-screen w-full items-center overflow-hidden bg-[#0A0E12] pt-24 pb-20"
    >
      {/* Full-bleed untinted looping twilight lake video at 100% native clarity */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {reducedMotion || videoFailed ? (
          <img
            src="/media/hero-lake-plain.jpeg"
            alt="Pacific Northwest mountain lake at twilight beneath evergreen ridgelines"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center opacity-100"
          />
        ) : (
          <video
            src="/media/hero-lake-loop-video.mp4"
            poster="/media/hero-lake-plain.jpeg"
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            onError={() => setVideoFailed(true)}
            aria-label="Looping Pacific Northwest mountain lake at twilight"
            className="h-full w-full object-cover object-center opacity-100"
          />
        )}
      </div>

      {/* Compact editorial hero text block — open mountains & lake with crisp local text-shadow */}
      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8 lg:px-10">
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
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#F4F6F8] px-6 py-3 text-sm font-semibold text-[#0A0E12] shadow-[0_8px_28px_rgba(0,0,0,0.45)] hover:bg-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0E12]"
            >
              <span>Explore the Two Paths</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href="#book-call"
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
        aria-label="Scroll to The Reality Check"
        className="hero-text-shadow absolute bottom-7 left-1/2 z-10 -translate-x-1/2 flex flex-col items-center gap-2 text-xs font-medium text-[#F4F6F8]/90 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] rounded-md px-2 py-1"
      >
        <span>Scroll the field guide</span>
        <ArrowDown className="animate-scroll-cue h-4 w-4" aria-hidden="true" />
      </a>
    </section>
  );
};
