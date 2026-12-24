import React from 'react';
import { ArrowUpRight, Check, Minus } from 'lucide-react';
import { AI_HELPS_WITH, AI_IS_NOT, RESEARCH_STATS } from '../data/fieldGuideContent';
import { REALITY_BEAT_WINDOWS } from '../utils/scrollMath';
import { ScrollScrubVideoSection } from './ScrollScrubVideoSection';

const REALITY_BEATS = [
  { id: 'helps', label: '01 · What AI Helps With' },
  { id: 'not', label: '02 · What AI Is Not' },
] as const;

export const RealityCheckSection: React.FC = () => {
  return (
    <div id="why-ai" className="relative bg-[#0A0E12]">
      {/* Untinted Scroll-Scrubbed Twilight Lake With Twin Copper & Alpine-Blue Light Currents */}
      <ScrollScrubVideoSection
        id="reality-check-visual"
        frameFolder="/media/frames/lake-lines"
        frameCount={120}
        posterSrc="/media/lake-lines-still.jpeg"
        videoAlt="Pacific Northwest twilight mountain lake illuminating with twin copper and alpine-blue light currents"
        revealWindows={REALITY_BEAT_WINDOWS}
        trackHeightClass="h-[340vh] md:h-[420vh]"
      >
        {({ activeBend, jumpToBend, progressBarRef }) => (
          <div className="relative h-full w-full">
            {/* Compact Top-Left Editorial Header */}
            <div className="pointer-events-none absolute top-20 left-5 right-5 z-20 sm:top-22 sm:left-8 lg:left-12 max-w-xl">
              <p className="hero-text-shadow text-xs sm:text-[13px] font-medium tracking-wide text-[#F4F6F8]/95">
                <span>01. The Reality Check</span>
                <span className="mx-2 text-white/50" aria-hidden="true">
                  ·
                </span>
                <span>Plain English, Zero Buzzwords</span>
              </p>
              <h2 className="hero-text-shadow mt-1.5 text-xl sm:text-3xl font-semibold leading-[1.14] tracking-[-0.02em] text-[#F4F6F8]">
                What practical AI actually looks like on a Tuesday afternoon.
              </h2>
            </div>

            {/* Beat 01 Card (Lower-Left on desktop) */}
            <article
              aria-hidden={activeBend !== 0}
              data-testid="reality-beat-0"
              data-visible={activeBend === 0 ? 'true' : 'false'}
              className={`glass-panel absolute bottom-22 sm:bottom-24 left-4 right-4 mx-auto md:mx-0 md:right-auto md:left-8 lg:left-12 z-20 w-auto max-w-lg rounded-2xl p-5 sm:p-6 shadow-[0_24px_64px_rgba(0,0,0,0.5)] transition-all duration-400 ease-out will-change-transform ${
                activeBend === 0
                  ? 'pointer-events-auto opacity-100 translate-y-0 scale-100'
                  : 'pointer-events-none opacity-0 translate-y-5 scale-[0.97]'
              }`}
            >
              <p className="text-xs font-semibold text-[#64C8F0]">01 / 02 · What AI Helps With Today</p>
              <p className="mt-2.5 text-sm leading-relaxed text-[#D8E1E8]">
                Think of modern AI less like a robot and more like a sharp, fast office assistant
                that works inside the tools you already use:
              </p>
              <ul className="mt-3.5 space-y-2.5">
                {AI_HELPS_WITH.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-[13.5px] sm:text-sm leading-relaxed text-[#F4F6F8]"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#64C8F0]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>

            {/* Beat 02 Card (Lower-Right on desktop) */}
            <article
              aria-hidden={activeBend !== 1}
              data-testid="reality-beat-1"
              data-visible={activeBend === 1 ? 'true' : 'false'}
              className={`glass-panel absolute bottom-22 sm:bottom-24 left-4 right-4 mx-auto md:mx-0 md:left-auto md:right-8 lg:right-12 z-20 w-auto max-w-lg rounded-2xl p-5 sm:p-6 shadow-[0_24px_64px_rgba(0,0,0,0.5)] transition-all duration-400 ease-out will-change-transform ${
                activeBend === 1
                  ? 'pointer-events-auto opacity-100 translate-y-0 scale-100'
                  : 'pointer-events-none opacity-0 translate-y-5 scale-[0.97]'
              }`}
            >
              <p className="text-xs font-semibold text-[#F2845C]">02 / 02 · What AI Is Not</p>
              <p className="mt-2.5 text-sm leading-relaxed text-[#D8E1E8]">
                If you have been skeptical because of noisy tech headlines, your instincts are
                right. For a local business, practical AI is strictly NOT:
              </p>
              <ul className="mt-3.5 space-y-2.5">
                {AI_IS_NOT.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-[13.5px] sm:text-sm leading-relaxed text-[#F4F6F8]"
                  >
                    <Minus className="mt-0.5 h-4 w-4 shrink-0 text-[#F2845C]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>

            {/* Minimal Floating Bottom Waypoint Pill Bar */}
            <div className="pointer-events-auto absolute bottom-5 left-1/2 z-30 -translate-x-1/2 max-w-[calc(100%-1.5rem)]">
              <div className="glass-panel-compact rounded-full px-2.5 pt-2 pb-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.45)]">
                <div
                  className="flex items-center gap-1.5"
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
                        className={`min-h-[34px] rounded-full px-3.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] ${
                          isActive
                            ? 'bg-[#F4F6F8] text-[#0A0E12]'
                            : 'text-[#E4EBF0]/85 hover:bg-white/10 hover:text-white'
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
        )}
      </ScrollScrubVideoSection>

      {/* 4 Verified 2025–2026 Research Stat Cards */}
      <section
        aria-labelledby="research-heading"
        className="relative border-t border-white/10 bg-[#0A0E12] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-[13px] font-medium tracking-wide text-[#A3B1BD]">
              Verified 2025–2026 Data · Independent Research
            </p>
            <h3
              id="research-heading"
              className="mt-3 text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#F4F6F8]"
            >
              Why local owners are paying attention now
            </h3>
            <p className="mt-3 text-[15px] leading-relaxed text-[#A3B1BD]">
              No made-up agency numbers. Every statistic below links directly to the published
              study.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {RESEARCH_STATS.map((stat) => (
              <article
                key={stat.id}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#11171D] p-6 sm:p-7 transition-colors hover:border-white/20"
              >
                <div>
                  <p className="text-4xl sm:text-[44px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-[#F4F6F8]">
                    {stat.figure}
                  </p>
                  <h4 className="mt-4 text-base sm:text-[17px] font-semibold leading-snug text-[#F4F6F8]">
                    {stat.headline}
                  </h4>
                  <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-[#A3B1BD]">
                    {stat.detail}
                  </p>
                </div>

                <div className="mt-6 border-t border-white/8 pt-4">
                  <a
                    href={stat.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A3B1BD] hover:text-[#64C8F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] rounded"
                  >
                    <span>Source: {stat.sourceLabel}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
