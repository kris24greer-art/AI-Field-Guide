import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { RESEARCH_STATS } from '../data/fieldGuideContent';
import { computeCostOfWaiting } from '../utils/diagnostic';
import { REALITY_BEAT_WINDOWS } from '../utils/scrollMath';
import { springScrollToHash } from '../utils/magneticScroll';
import { ScrollScrubVideoSection } from './ScrollScrubVideoSection';
import { SectionPhaseReveal, SectionSeam } from './SectionPhaseReveal';
import { TourCardPauseButton } from './GuidedTourUI';

const REALITY_BEATS = [
  { id: 'hook', label: '01 · The Reality Hook' },
  { id: 'relief', label: "02 · Skeptic's Relief" },
] as const;

const BEAT_1_PILLS = [
  { value: '58%', label: 'U.S. SMBs already using\u00A0AI' },
  { value: '4+ hrs/wk', label: 'Saved by daily users' },
  { value: '24/7', label: 'Instant lead response' },
] as const;

const BEAT_2_CHIPS = [
  { title: 'Private business tools', sub: 'Your data stays yours' },
  { title: 'Human-in-the-loop', sub: 'You stay in control' },
  { title: 'Built for local trades & offices', sub: 'Zero IT overhead' },
] as const;

const RING_RADIUS = 20;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export const RealityCheckSection: React.FC = () => {
  const researchSectionRef = useRef<HTMLElement | null>(null);

  const [activeStatId, setActiveStatId] = useState<string>(RESEARCH_STATS[0].id);
  const [glowAccent, setGlowAccent] = useState<'copper' | 'alpine'>(RESEARCH_STATS[0].accent);
  const [adminHours, setAdminHours] = useState<number>(8);
  const [missedLeads, setMissedLeads] = useState<number>(5);
  const [countProgress, setCountProgress] = useState<number>(0);

  // Smooth count-up when scrolled into view, respecting prefers-reduced-motion
  useEffect(() => {
    const el = researchSectionRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      setCountProgress(1);
      return;
    }

    let rafId: number | null = null;
    let started = false;

    const startAnimation = () => {
      if (started) return;
      started = true;
      const startTime = performance.now();
      const duration = 950;

      const tick = (now: number) => {
        const raw = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - raw, 3);
        setCountProgress(eased);
        if (raw < 1) {
          rafId = window.requestAnimationFrame(tick);
        }
      };

      rafId = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          startAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.18 }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const activeStat = useMemo(
    () => RESEARCH_STATS.find((s) => s.id === activeStatId) ?? RESEARCH_STATS[0],
    [activeStatId]
  );

  const waitingEstimate = useMemo(
    () => computeCostOfWaiting(adminHours, missedLeads),
    [adminHours, missedLeads]
  );

  const handleSelectStat = (id: string, accent: 'copper' | 'alpine') => {
    setActiveStatId(id);
    setGlowAccent(accent);
  };

  return (
    <div id="why-ai" className="relative bg-[#0A0E12]">
      {/* Untinted Scroll-Scrubbed Twilight Lake With Twin Copper & Alpine-Blue Light Currents */}
      <ScrollScrubVideoSection
        id="reality-check-visual"
        frameFolder="/media/frames/lake-lines"
        frameCount={240}
        posterSrc="/media/frames/lake-lines/0001.webp?v=5"
        videoAlt="Pacific Northwest twilight mountain lake illuminating with twin copper and alpine-blue light currents"
        revealWindows={REALITY_BEAT_WINDOWS}
        trackHeightClass="h-[280vh] md:h-[420vh]"
        enableSkyClouds={false}
      >
        {({ activeBend, getCardPhase, jumpToBend, progressBarRef }) => {
          const beat0Phase = getCardPhase(0);
          const beat1Phase = getCardPhase(1);
          const phaseClass = (phase: 'upcoming' | 'active' | 'exited') =>
            phase === 'active'
              ? 'pointer-events-auto magnetic-card-active'
              : phase === 'exited'
              ? 'pointer-events-none magnetic-card-exit'
              : 'pointer-events-none magnetic-card-upcoming';

          return (
          <div className="relative flex h-full w-full flex-col justify-between pt-[64px] pb-3 sm:pt-[76px] sm:pb-4">
            {/* Compact Top-Left Editorial Header */}
            <div className="pointer-events-none shrink-0 px-4 sm:px-8 lg:px-12 max-w-xl">
              <p className="eyebrow-glass-pill rounded-2xl sm:rounded-full flex-col items-start gap-0.5 sm:flex-row sm:items-center sm:gap-1.5 text-xs sm:text-[13px] font-medium tracking-wide text-[#F4F7FA]">
                <span>01. The Reality Check</span>
                <span className="hidden sm:inline text-[#BCCAD8]" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#DCE5EE]">Plain English, Zero Buzzwords</span>
              </p>
              <h2 className="hero-text-shadow mt-1.5 sm:mt-2 text-lg leading-tight sm:text-3xl font-semibold sm:leading-[1.14] tracking-[-0.02em] text-[#F4F7FA]">
                What practical AI actually looks like on a Tuesday afternoon.
              </h2>
            </div>

            {/* Middle Stage: Beat cards bounded cleanly between header and waypoint bar */}
            <div className="relative min-h-0 flex-1 my-2 sm:my-3">
              {/* Beat 01 · The Reality Hook (Lower-Left on desktop) */}
              <article
                aria-hidden={activeBend !== 0}
                data-testid="reality-beat-0"
                data-visible={activeBend === 0 ? 'true' : 'false'}
                data-phase={beat0Phase}
                className={`glass-panel absolute bottom-0 left-4 right-4 mx-auto md:mx-0 md:right-auto md:left-8 lg:left-12 z-20 max-h-full overflow-y-auto w-auto max-w-xl rounded-2xl p-4 sm:p-6 will-change-transform ${phaseClass(beat0Phase)}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold tracking-wide text-[#64C8F0]">
                    01 · Why You&apos;re Seeing Competitors Move Faster
                  </p>
                  <TourCardPauseButton tabIndex={activeBend === 0 ? 0 : -1} />
                </div>
                <h3 className="mt-2 text-xl sm:text-[28px] font-semibold leading-[1.12] tracking-[-0.02em] text-[#F4F7FA]">
                  They didn&apos;t hire 3 more office staff.
                </h3>
                <p className="mt-2 sm:mt-2.5 text-sm sm:text-base leading-relaxed text-[#DCE5EE]">
                  Practical AI is quietly giving everyday local shops hours back every single
                  week—without adding payroll.
                </p>

                {/* 3 Compact Visual Stat Pills */}
                <div className="mt-3.5 sm:mt-4 grid grid-cols-3 gap-1.5 sm:gap-2">
                  {BEAT_1_PILLS.map((pill) => (
                    <div
                      key={pill.value}
                      className="rounded-xl border border-white/18 bg-[#0C1116]/66 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] px-2 py-2 sm:px-3 sm:py-2.5"
                    >
                      <p className="text-sm sm:text-lg font-semibold tabular-nums text-[#64C8F0]">
                        {pill.value}
                      </p>
                      <p className="mt-0.5 text-[11px] sm:text-xs leading-snug text-[#DCE5EE]">{pill.label}</p>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  tabIndex={activeBend === 0 ? 0 : -1}
                  onClick={() => jumpToBend(1)}
                  className="apple-glass-pill mt-3.5 sm:mt-4 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#F4F7FA] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0]"
                >
                  <span>Keep scrolling to see how it works</span>
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </article>

              {/* Beat 02 · The Skeptic's Relief (Lower-Right on desktop) */}
              <article
                aria-hidden={activeBend !== 1}
                data-testid="reality-beat-1"
                data-visible={activeBend === 1 ? 'true' : 'false'}
                data-phase={beat1Phase}
                className={`glass-panel absolute bottom-0 left-4 right-4 mx-auto md:mx-0 md:left-auto md:right-8 lg:right-12 z-20 max-h-full overflow-y-auto w-auto max-w-xl rounded-2xl p-4 sm:p-6 will-change-transform ${phaseClass(beat1Phase)}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold tracking-wide text-[#F2845C]">
                    02 · Plain English, Zero Hype
                  </p>
                  <TourCardPauseButton tabIndex={activeBend === 1 ? 0 : -1} />
                </div>
                <h3 className="mt-2 text-xl sm:text-[28px] font-semibold leading-[1.12] tracking-[-0.02em] text-[#F4F7FA]">
                  No robots. No IT department. No gimmicks.
                </h3>
                <p className="mt-2 sm:mt-2.5 text-sm sm:text-base leading-relaxed text-[#DCE5EE]">
                  Keep your crew, keep your voice, and start with 1–2 real bottlenecks in a single
                  week.
                </p>

                {/* 3 Compact Visual Contrast Chips */}
                <div className="mt-3.5 sm:mt-4 grid gap-2 sm:grid-cols-3">
                  {BEAT_2_CHIPS.map((chip) => (
                    <div
                      key={chip.title}
                      className="rounded-xl border border-white/18 bg-[#0C1116]/66 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] px-3 py-2 sm:py-2.5"
                    >
                      <div className="flex items-center gap-1.5">
                        <ShieldCheck
                          className="h-3.5 w-3.5 shrink-0 text-[#F2845C]"
                          aria-hidden="true"
                        />
                        <p className="text-xs font-semibold leading-snug text-[#F4F7FA]">
                          {chip.title}
                        </p>
                      </div>
                      <p className="mt-1 text-xs leading-snug text-[#DCE5EE]">{chip.sub}</p>
                    </div>
                  ))}
                </div>
              </article>
            </div>

            {/* Minimal Floating Bottom Waypoint Pill Bar */}
            <div className="pointer-events-auto shrink-0 flex justify-center px-3">
              <div className="apple-glass-track max-w-full rounded-full px-2.5 pt-2 pb-1.5">
                <div
                  className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  role="tablist"
                  aria-label="Reality check beats"
                >
                  {REALITY_BEATS.map((beat, idx) => {
                    const isActive = activeBend === idx;
                    return (
                      <button
                        key={beat.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => jumpToBend(idx)}
                        className={`apple-bubble-btn min-h-[34px] rounded-full border px-3.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] ${
                          isActive
                            ? 'border-white/40 bg-[#F4F7FA] text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] waypoint-pill-active-light'
                            : 'border-transparent text-[#DCE5EE] hover:border-white/28 hover:bg-white/16 hover:text-white'
                        }`}
                      >
                        {beat.label}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-1.5 mx-2 h-[2px] overflow-hidden rounded-full bg-white/15">
                  <div
                    ref={progressBarRef}
                    className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#E0633C] to-[#3AA7D6]"
                    style={{ transform: 'scaleX(0.01)' }}
                  />
                </div>
              </div>
            </div>
          </div>
          );
        }}
      </ScrollScrubVideoSection>

      {/* Atmospheric Oregon Topographic Data Stage + Frosted-Glass Stats & Cost-of-Waiting Calculator */}
      <section
        ref={researchSectionRef}
        aria-labelledby="research-heading"
        data-testid="research-stage"
        className="relative overflow-hidden bg-[#0A0E12] py-20 sm:py-28"
      >
        <SectionSeam className="pointer-events-none absolute inset-x-0 top-0 z-20" />
        {/* Subtle Full-Bleed Oregon Topographic Elevation Contours */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 960"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-80"
        >
          <g fill="none" strokeWidth="1">
            <path
              d="M-120 170 C 160 95, 380 230, 680 155 C 980 80, 1210 205, 1560 120"
              stroke="rgba(244,246,248,0.06)"
            />
            <path
              d="M-140 245 C 140 165, 410 315, 720 225 C 1020 140, 1240 275, 1580 195"
              stroke="rgba(244,246,248,0.05)"
            />
            <path
              d="M-100 340 C 210 250, 440 420, 760 325 C 1060 235, 1260 360, 1560 280"
              stroke="rgba(244,246,248,0.055)"
            />
            <path
              d="M-120 455 C 180 375, 470 530, 790 435 C 1090 345, 1290 465, 1560 390"
              stroke="rgba(244,246,248,0.045)"
            />
            <path
              d="M-130 580 C 190 500, 460 660, 810 565 C 1110 480, 1310 595, 1580 515"
              stroke="rgba(244,246,248,0.055)"
            />
            <path
              d="M-110 705 C 220 625, 490 780, 830 685 C 1130 600, 1320 715, 1570 645"
              stroke="rgba(244,246,248,0.05)"
            />
            <path
              d="M-120 825 C 210 760, 520 895, 860 805 C 1160 730, 1340 835, 1560 770"
              stroke="rgba(244,246,248,0.045)"
            />
            {/* Closed Ridge Contour Rings (Rogue Valley / Table Rocks motif) */}
            <ellipse
              cx="1180"
              cy="220"
              rx="290"
              ry="120"
              transform="rotate(-12 1180 220)"
              stroke="rgba(58,167,214,0.11)"
            />
            <ellipse
              cx="1180"
              cy="220"
              rx="210"
              ry="82"
              transform="rotate(-12 1180 220)"
              stroke="rgba(58,167,214,0.09)"
            />
            <ellipse
              cx="1180"
              cy="220"
              rx="130"
              ry="48"
              transform="rotate(-12 1180 220)"
              stroke="rgba(58,167,214,0.08)"
            />
            <ellipse
              cx="230"
              cy="730"
              rx="320"
              ry="130"
              transform="rotate(10 230 730)"
              stroke="rgba(224,99,60,0.11)"
            />
            <ellipse
              cx="230"
              cy="730"
              rx="225"
              ry="88"
              transform="rotate(10 230 730)"
              stroke="rgba(224,99,60,0.085)"
            />
            <ellipse
              cx="230"
              cy="730"
              rx="135"
              ry="50"
              transform="rotate(10 230 730)"
              stroke="rgba(224,99,60,0.075)"
            />
          </g>
        </svg>

        {/* Soft Ambient Radial Glow That Shifts Between High Desert Copper & Alpine Blue */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -top-24 -right-24 h-[520px] w-[520px] rounded-full blur-3xl transition-opacity duration-700 ${
            glowAccent === 'alpine' ? 'opacity-100' : 'opacity-30'
          }`}
          style={{
            background:
              'radial-gradient(circle, rgba(58,167,214,0.22) 0%, rgba(58,167,214,0.06) 45%, transparent 72%)',
          }}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -bottom-24 -left-24 h-[520px] w-[520px] rounded-full blur-3xl transition-opacity duration-700 ${
            glowAccent === 'copper' ? 'opacity-100' : 'opacity-30'
          }`}
          style={{
            background:
              'radial-gradient(circle, rgba(224,99,60,0.22) 0%, rgba(224,99,60,0.06) 45%, transparent 72%)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
          <SectionPhaseReveal>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-[13px] font-medium tracking-wide text-[#BCCAD8]">
                  Verified 2025–2026 Data · Independent Research
                </p>
                <h3
                  id="research-heading"
                  className="mt-3 text-2xl sm:text-4xl font-semibold leading-[1.12] tracking-[-0.02em] text-[#F4F7FA]"
                >
                  Why local owners are paying attention now
                </h3>
                <p className="mt-3 text-[15px] sm:text-base leading-relaxed text-[#DCE5EE]">
                  No made-up agency numbers. Tap any study below to see what it means for a Southern
                  Oregon shop—or estimate your own weekly hours below.
                </p>
              </div>
              <TourCardPauseButton className="shrink-0" />
            </div>
          </SectionPhaseReveal>

          {/* Interactive 4-Stat Grid with Animated Count-Up & Circular SVG Progress Rings */}
          <SectionPhaseReveal delayMs={80}>
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {RESEARCH_STATS.map((stat) => {
              const isSelected = stat.id === activeStat.id;
              const isCopper = stat.accent === 'copper';
              const strokeColor = isCopper ? '#E0633C' : '#3AA7D6';
              const accentTextClass = isCopper ? 'text-[#F2845C]' : 'text-[#64C8F0]';
              const activeBorderClass = isSelected
                ? isCopper
                  ? 'border-[#E0633C]/75 ring-1 ring-[#E0633C]/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_18px_46px_rgba(224,99,60,0.24)] scale-[1.015] motion-reduce:scale-100'
                  : 'border-[#3AA7D6]/75 ring-1 ring-[#3AA7D6]/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_18px_46px_rgba(58,167,214,0.24)] scale-[1.015] motion-reduce:scale-100'
                : isCopper
                ? 'hover:border-[#E0633C]/55 hover:ring-1 hover:ring-[#E0633C]/30 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.32),0_20px_48px_rgba(224,99,60,0.18)]'
                : 'hover:border-[#3AA7D6]/55 hover:ring-1 hover:ring-[#3AA7D6]/30 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.32),0_20px_48px_rgba(58,167,214,0.18)]';

              const animatedVal = stat.percentValue * countProgress;
              const formattedNumber = stat.decimals
                ? `${animatedVal.toFixed(stat.decimals)}%`
                : `${Math.round(animatedVal)}%`;
              const dashOffset =
                RING_CIRCUMFERENCE * (1 - (stat.percentValue / 100) * countProgress);

              return (
                <article
                  key={stat.id}
                  data-testid={`research-stat-${stat.id}`}
                  data-active={isSelected ? 'true' : 'false'}
                  className={`glass-panel apple-bubble-btn flex flex-col justify-between rounded-2xl p-6 sm:p-7 ${activeBorderClass}`}
                >
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectStat(stat.id, stat.accent)}
                    onFocus={() => handleSelectStat(stat.id, stat.accent)}
                    className="w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] rounded-lg"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-4xl sm:text-[44px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-[#F4F7FA]">
                          {formattedNumber}
                        </p>
                        <h4 className="mt-3.5 text-base sm:text-[17px] font-semibold leading-snug text-[#F4F7FA]">
                          {stat.headline}
                        </h4>
                      </div>

                      {/* Crisp SVG Circular Progress Ring */}
                      <div className="relative h-14 w-14 shrink-0" aria-hidden="true">
                        <svg viewBox="0 0 48 48" className="h-full w-full -rotate-90">
                          <circle
                            cx="24"
                            cy="24"
                            r={RING_RADIUS}
                            fill="none"
                            stroke="rgba(244,247,250,0.12)"
                            strokeWidth="3.5"
                          />
                          <circle
                            cx="24"
                            cy="24"
                            r={RING_RADIUS}
                            fill="none"
                            stroke={strokeColor}
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            strokeDasharray={RING_CIRCUMFERENCE}
                            strokeDashoffset={dashOffset}
                          />
                        </svg>
                        <span
                          className={`absolute inset-0 flex items-center justify-center text-[10px] font-semibold tabular-nums ${accentTextClass}`}
                        >
                          {formattedNumber}
                        </span>
                      </div>
                    </div>

                    <p className="mt-2.5 text-[15px] sm:text-base leading-relaxed text-[#DCE5EE]">
                      {stat.detail}
                    </p>
                  </button>

                  <div className="mt-5 border-t border-white/12 pt-4">
                    <a
                      href={stat.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline text-xs font-medium leading-relaxed text-[#BCCAD8] hover:text-[#64C8F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] rounded"
                    >
                      Source: {stat.sourceLabel}
                      <ArrowUpRight className="ml-1 inline-block h-3.5 w-3.5 align-[-0.15em]" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
          </SectionPhaseReveal>

          {/* Active Spotlight Takeaway Bar ("What this means in Southern Oregon") */}
          <SectionPhaseReveal delayMs={120}>
            <div
              data-testid="stat-spotlight"
              aria-live="polite"
              className={`glass-panel mt-5 rounded-2xl px-6 py-5 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none ${
                activeStat.accent === 'copper'
                  ? 'border-[#E0633C]/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_18px_42px_rgba(224,99,60,0.16)]'
                  : 'border-[#3AA7D6]/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_18px_42px_rgba(58,167,214,0.16)]'
              }`}
            >
              <p
                className={`text-xs font-semibold tracking-wide ${
                  activeStat.accent === 'copper' ? 'text-[#F2845C]' : 'text-[#64C8F0]'
                }`}
              >
                What this means in Southern Oregon · {activeStat.figure} ({activeStat.sourceLabel})
              </p>
              <p className="mt-2 text-[15px] sm:text-base leading-relaxed text-[#DCE5EE]">
                {activeStat.localTakeaway}
              </p>
            </div>

            {/* Interactive "Quick Cost-of-Waiting" Mini-Calculator */}
            <div
              data-testid="cost-of-waiting-calculator"
              className="glass-panel mt-8 rounded-2xl p-6 sm:p-8"
            >
            <div className="grid gap-8 lg:grid-cols-12 items-center">
              {/* Sliders Column */}
              <div className="lg:col-span-7 space-y-6">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-[#F2845C]">
                    Quick Cost-of-Waiting Check · Illustrative Estimate
                  </p>
                  <h4 className="mt-2 text-xl sm:text-2xl font-semibold tracking-[-0.015em] text-[#F4F7FA]">
                    What does a busy week add up to over a year?
                  </h4>
                </div>

                {/* Slider 1: Admin Hours */}
                <div>
                  <div className="flex items-baseline justify-between gap-4">
                    <label
                      htmlFor="slider-admin-hours"
                      className="text-sm font-medium text-[#DCE5EE]"
                    >
                      Hours your crew spends on repetitive quotes, emails &amp; admin each week
                    </label>
                    <span className="shrink-0 text-base font-semibold tabular-nums text-[#F2845C]">
                      {adminHours} hrs/wk
                    </span>
                  </div>
                  <input
                    id="slider-admin-hours"
                    type="range"
                    min={2}
                    max={30}
                    step={1}
                    value={adminHours}
                    onChange={(e) => {
                      setAdminHours(Number(e.target.value));
                      setGlowAccent('copper');
                    }}
                    className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#E0633C]"
                  />
                  <div className="mt-1.5 flex justify-between text-[11px] tabular-nums text-[#BCCAD8]">
                    <span>2 hrs/wk</span>
                    <span>15 hrs/wk</span>
                    <span>30 hrs/wk</span>
                  </div>
                </div>

                {/* Slider 2: Missed/Delayed Leads */}
                <div>
                  <div className="flex items-baseline justify-between gap-4">
                    <label
                      htmlFor="slider-missed-leads"
                      className="text-sm font-medium text-[#DCE5EE]"
                    >
                      Incoming calls or web leads missed/delayed per week
                    </label>
                    <span className="shrink-0 text-base font-semibold tabular-nums text-[#64C8F0]">
                      {missedLeads} /wk
                    </span>
                  </div>
                  <input
                    id="slider-missed-leads"
                    type="range"
                    min={1}
                    max={20}
                    step={1}
                    value={missedLeads}
                    onChange={(e) => {
                      setMissedLeads(Number(e.target.value));
                      setGlowAccent('alpine');
                    }}
                    className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#3AA7D6]"
                  />
                  <div className="mt-1.5 flex justify-between text-[11px] tabular-nums text-[#BCCAD8]">
                    <span>1 /wk</span>
                    <span>10 /wk</span>
                    <span>20 /wk</span>
                  </div>
                </div>
              </div>

              {/* Live Annualized Readout Column */}
              <div className="lg:col-span-5 rounded-xl border border-white/18 bg-[#0C1116]/66 backdrop-blur-lg shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] p-5 sm:p-6 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                  <div className="border-b border-white/12 pb-4 sm:border-b-0 sm:pb-0 lg:border-b lg:pb-4">
                    <p className="text-xs font-medium text-[#C4D2DF]">
                      Admin hours spent per year (50 wks)
                    </p>
                    <p
                      data-testid="calc-annual-admin"
                      className="mt-1 text-3xl font-semibold tracking-[-0.02em] tabular-nums text-[#F4F7FA]"
                    >
                      {waitingEstimate.annualAdminHours.toLocaleString()} hrs/yr
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#F2845C] tabular-nums">
                      ~{waitingEstimate.reclaimableHoursMin.toLocaleString()}–
                      {waitingEstimate.reclaimableHoursMax.toLocaleString()} hrs/yr realistically
                      reclaimable (35%–50% illustrative estimate)
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-[#C4D2DF]">
                      Delayed / missed inquiries per year
                    </p>
                    <p
                      data-testid="calc-annual-leads"
                      className="mt-1 text-3xl font-semibold tracking-[-0.02em] tabular-nums text-[#64C8F0]"
                    >
                      {waitingEstimate.annualMissedLeads.toLocaleString()} leads/yr
                    </p>
                    <p className="mt-1 text-xs text-[#C4D2DF]">
                      Prospects waiting while your crew is in the field.
                    </p>
                  </div>
                </div>

                <a
                  href="#find-your-fit"
                  onClick={(e) => {
                    if (springScrollToHash('#find-your-fit')) e.preventDefault();
                  }}
                  className="apple-bubble-btn inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#F4F7FA] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_8px_22px_rgba(0,0,0,0.3)] hover:bg-white whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0]"
                >
                  <span>Match These Numbers to a Path</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
            </div>
          </SectionPhaseReveal>
        </div>
      </section>
    </div>
  );
};
