import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { clamp } from '../utils/scrollMath';

export const LivingHero: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgLayerRef = useRef<HTMLDivElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const pointerRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    let rafId: number | null = null;

    const renderTransform = () => {
      const layer = bgLayerRef.current;
      if (!layer) return;

      const p = pointerRef.current;
      p.x += (p.targetX - p.x) * 0.08;
      p.y += (p.targetY - p.y) * 0.08;

      const sp = scrollProgressRef.current;
      // Smooth zoom-out from 1.07 -> 1.00 as user scrolls into Section 02
      const scale = 1.07 - sp * 0.07;
      const translateX = p.x * -14;
      const translateY = p.y * -10 + sp * 28;

      layer.style.transform = `translate3d(${translateX.toFixed(2)}px, ${translateY.toFixed(
        2
      )}px, 0) scale(${scale.toFixed(4)})`;

      if (Math.abs(p.targetX - p.x) > 0.002 || Math.abs(p.targetY - p.y) > 0.002) {
        rafId = window.requestAnimationFrame(renderTransform);
      } else {
        rafId = null;
      }
    };

    const schedule = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(renderTransform);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const nx = (event.clientX / window.innerWidth - 0.5) * 2;
      const ny = (event.clientY / window.innerHeight - 0.5) * 2;
      pointerRef.current.targetX = clamp(nx, -1, 1);
      pointerRef.current.targetY = clamp(ny, -1, 1);
      schedule();
    };

    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      scrollProgressRef.current = clamp(-rect.top / Math.max(1, rect.height), 0, 1);
      schedule();
    };

    onScroll();
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative flex min-h-screen w-full items-center overflow-hidden bg-[#0A0E12] pt-20 pb-16"
    >
      {/* Living photography layer: plain PNW twilight lake (NO glowing lines) */}
      <div
        ref={bgLayerRef}
        className="pointer-events-none absolute inset-0 will-change-transform"
        style={{ transform: reducedMotion ? 'none' : 'scale(1.07)' }}
        aria-hidden="true"
      >
        <img
          src="/media/hero-lake-plain.jpeg"
          alt="Pacific Northwest mountain lake at twilight beneath evergreen ridgelines"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center"
        />

        {/* Gentle atmospheric mist drift over the water */}
        <div
          className="animate-mist-drift absolute inset-x-[-10%] bottom-[16%] h-[34%] blur-2xl"
          style={{
            background:
              'radial-gradient(ellipse 65% 45% at 50% 60%, rgba(203, 220, 232, 0.24) 0%, rgba(163, 177, 189, 0.08) 50%, transparent 78%)',
          }}
        />

        {/* Subtle dusk light reflection shimmer on the lake surface */}
        <div
          className="animate-water-shimmer absolute inset-x-[12%] bottom-[6%] h-[26%] blur-xl"
          style={{
            background:
              'radial-gradient(ellipse 48% 35% at 54% 48%, rgba(242, 132, 92, 0.16) 0%, rgba(100, 200, 240, 0.12) 48%, transparent 76%)',
          }}
        />
      </div>

      {/* Measured dark editorial contrast scrim */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0A0E12]/72 via-[#0A0E12]/44 to-[#0A0E12]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0A0E12]/78 via-[#0A0E12]/36 to-transparent"
        aria-hidden="true"
      />

      {/* Editorial Hero Content */}
      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-3xl">
          <p className="text-[13px] font-medium tracking-wide text-[#A3B1BD]">
            <span>Southern Oregon Field Guide</span>
            <span className="mx-2 text-white/30" aria-hidden="true">
              ·
            </span>
            <span>Medford, Central Point, Grants Pass &amp; Ashland</span>
          </p>

          <h1 className="mt-5 text-[clamp(2.25rem,4.6vw,3.95rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-[#F4F6F8]">
            Practical AI for Southern Oregon Businesses — Without the Hype.
          </h1>

          <p className="mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-[#D2DCE4]">
            A plain-English field guide to what AI actually does for a local business, what it
            costs, and two straightforward ways to put it to work.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3.5">
            <a
              href="#river-fork"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#F4F6F8] px-6 py-3 text-sm font-semibold text-[#0A0E12] hover:bg-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0E12]"
            >
              <span>Explore the Two Paths</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href="#book-call"
              className="inline-flex min-h-[48px] items-center justify-center rounded-lg border border-white/22 bg-[#0C1116]/65 backdrop-blur-md px-6 py-3 text-sm font-semibold text-[#F4F6F8] hover:bg-[#0C1116]/85 hover:border-white/35 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0]"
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
        className="absolute bottom-7 left-1/2 z-10 -translate-x-1/2 flex flex-col items-center gap-2 text-xs font-medium text-[#A3B1BD] hover:text-[#F4F6F8] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] rounded-md px-2 py-1"
      >
        <span>Scroll the field guide</span>
        <ArrowDown className="animate-scroll-cue h-4 w-4" aria-hidden="true" />
      </a>
    </section>
  );
};
