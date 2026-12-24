import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { RiverBend } from '../data/fieldGuideContent';
import { ScrollScrubVideoSection } from './ScrollScrubVideoSection';

interface RiverJourneySectionProps {
  id: string;
  sectionKicker: string;
  pathTitle: string;
  videoSrc: string;
  posterSrc: string;
  videoAlt: string;
  accent: 'copper' | 'alpine';
  bends: RiverBend[];
  ctaLabel: string;
  onSelectInterest?: () => void;
}

export const RiverJourneySection: React.FC<RiverJourneySectionProps> = ({
  id,
  sectionKicker,
  pathTitle,
  videoSrc,
  posterSrc,
  videoAlt,
  accent,
  bends,
  ctaLabel,
  onSelectInterest,
}) => {
  const isCopper = accent === 'copper';
  const accentText = isCopper ? 'text-[#F2845C]' : 'text-[#64C8F0]';
  const accentBar = isCopper
    ? 'bg-gradient-to-b from-[#F2845C] to-[#E0633C]'
    : 'bg-gradient-to-b from-[#64C8F0] to-[#3AA7D6]';
  const accentBtn = isCopper
    ? 'bg-[#E0633C] text-[#0A0E12] hover:bg-[#F2845C] focus-visible:ring-[#F2845C]'
    : 'bg-[#3AA7D6] text-[#0A0E12] hover:bg-[#64C8F0] focus-visible:ring-[#64C8F0]';
  const activeStepBg = isCopper
    ? 'bg-[#E0633C]/18 border-[#E0633C]/55 text-[#F4F6F8]'
    : 'bg-[#3AA7D6]/18 border-[#3AA7D6]/55 text-[#F4F6F8]';
  const highlightRowBorder = isCopper ? 'border-[#E0633C]/40 bg-[#E0633C]/10' : 'border-[#3AA7D6]/40 bg-[#3AA7D6]/10';

  return (
    <ScrollScrubVideoSection
      id={id}
      videoSrc={videoSrc}
      posterSrc={posterSrc}
      videoAlt={videoAlt}
      stepCount={bends.length}
      trackHeightClass="h-[360vh] md:h-[420vh]"
      scrimClassName="bg-gradient-to-r from-[#0A0E12]/88 via-[#0A0E12]/52 to-[#0A0E12]/30"
    >
      {({ activeStep, jumpToStep, progressBarRef }) => {
        const currentBend = bends[activeStep] ?? bends[0];

        return (
          <div className="mx-auto flex h-full w-full max-w-6xl flex-col justify-between px-5 pt-20 pb-7 sm:px-8 sm:pt-24 sm:pb-10 lg:px-10">
            {/* Compact Top Path Header + Mobile Bend Selector */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className={`text-xs sm:text-[13px] font-semibold tracking-wide ${accentText}`}>
                  {sectionKicker}
                </p>
                <h2 className="mt-1 text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[#F4F6F8]">
                  {pathTitle}
                </h2>
              </div>

              {/* Mobile & Tablet Horizontal Bend Switcher */}
              <div
                className="flex lg:hidden items-center gap-1.5 overflow-x-auto pb-0.5"
                role="tablist"
                aria-label={`${pathTitle} river bends`}
              >
                {bends.map((bend, idx) => {
                  const isActive = idx === activeStep;
                  return (
                    <button
                      key={bend.number}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => jumpToStep(idx)}
                      className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold tabular-nums transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                        isActive
                          ? activeStepBg
                          : 'border-white/12 bg-[#0C1116]/70 text-[#A3B1BD] hover:text-[#F4F6F8]'
                      }`}
                    >
                      Bend {bend.number}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Center Stage: ONE Frosted-Glass Bend Card + Desktop Side Progress Indicator */}
            <div className="my-auto grid items-center gap-8 py-4 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <article
                  key={`${id}-bend-${currentBend.number}`}
                  aria-live="polite"
                  className="glass-panel animate-bend-enter rounded-2xl p-5 sm:p-8 shadow-[0_24px_64px_rgba(0,0,0,0.45)]"
                >
                  <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3.5">
                    <p className={`text-xs sm:text-[13px] font-semibold tabular-nums ${accentText}`}>
                      <span>Bend {currentBend.number} of 04</span>
                      <span className="mx-2 text-white/30" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-[#D2DCE4] font-medium">{currentBend.shortLabel}</span>
                    </p>
                  </div>

                  <h3 className="mt-4 text-xl sm:text-[26px] font-semibold leading-[1.18] tracking-[-0.018em] text-[#F4F6F8]">
                    {currentBend.title}
                  </h3>

                  <p className="mt-3 text-sm sm:text-[15.5px] leading-relaxed text-[#D2DCE4]">
                    {currentBend.summary}
                  </p>

                  {currentBend.highlights.length > 0 && (
                    <ul className="mt-5 space-y-2.5">
                      {currentBend.highlights.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-sm sm:text-[15px] leading-relaxed text-[#F4F6F8]"
                        >
                          <Check className={`mt-1 h-4 w-4 shrink-0 ${accentText}`} aria-hidden="true" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {currentBend.pricingRows && currentBend.pricingRows.length > 0 && (
                    <div className="mt-5 space-y-2.5">
                      {currentBend.pricingRows.map((row) => (
                        <div
                          key={row.tier}
                          className={`flex flex-col gap-1 rounded-xl border px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 ${
                            row.highlight
                              ? highlightRowBorder
                              : 'border-white/10 bg-[#0A0E12]/55'
                          }`}
                        >
                          <span className="text-sm font-semibold text-[#F4F6F8]">{row.tier}</span>
                          <span className="text-sm font-medium tabular-nums text-[#D2DCE4]">
                            {row.detail}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {currentBend.calloutNote && (
                    <p className="mt-4 border-t border-white/10 pt-4 text-xs sm:text-[13.5px] leading-relaxed text-[#D2DCE4]">
                      {currentBend.calloutNote}
                    </p>
                  )}

                  {/* Footer action inside Bend 04 */}
                  {activeStep === bends.length - 1 && (
                    <div className="mt-5 flex flex-wrap items-center gap-3 pt-1">
                      <a
                        href="#book-call"
                        onClick={onSelectInterest}
                        className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0E12] ${accentBtn}`}
                      >
                        <span>{ctaLabel}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                      <a
                        href="#find-your-fit"
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-white/16 bg-white/5 px-4 py-2.5 text-sm font-medium text-[#F4F6F8] hover:bg-white/12 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                      >
                        Compare Your Fit
                      </a>
                    </div>
                  )}
                </article>
              </div>

              {/* Desktop Right Side Progress Indicator (Bend 01–04) */}
              <div className="hidden lg:flex lg:col-span-4 justify-end">
                <div className="glass-panel-subtle flex items-stretch gap-5 rounded-2xl px-5 py-5">
                  <div className="flex flex-col justify-between gap-2" role="tablist" aria-label={`${pathTitle} progress`}>
                    {bends.map((bend, idx) => {
                      const isActive = idx === activeStep;
                      return (
                        <button
                          key={bend.number}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => jumpToStep(idx)}
                          className={`group flex min-h-[40px] flex-col items-end justify-center rounded-lg px-3 py-1.5 text-right transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                            isActive ? 'bg-white/10' : 'hover:bg-white/5'
                          }`}
                        >
                          <span
                            className={`text-[11px] font-semibold tabular-nums ${
                              isActive ? accentText : 'text-[#A3B1BD]/80'
                            }`}
                          >
                            Bend {bend.number}
                          </span>
                          <span
                            className={`text-xs font-medium transition-colors ${
                              isActive
                                ? 'text-[#F4F6F8]'
                                : 'text-[#A3B1BD] group-hover:text-[#F4F6F8]'
                            }`}
                          >
                            {bend.shortLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Continuous vertical progress bar driven smoothly via DOM ref */}
                  <div className="relative my-2 w-[3px] shrink-0 overflow-hidden rounded-full bg-white/15">
                    <div
                      ref={progressBarRef}
                      className={`h-full w-full origin-top rounded-full ${accentBar}`}
                      style={{ transform: 'scaleY(0.06)' }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Quiet Scroll Hint */}
            <div className="flex items-center justify-between text-xs text-[#A3B1BD]/85">
              <span>
                {activeStep < bends.length - 1
                  ? 'Keep scrolling to move upstream to the next river bend'
                  : 'End of river journey · Scroll to continue'}
              </span>
              <span className="tabular-nums font-medium">
                {currentBend.number} / 04
              </span>
            </div>
          </div>
        );
      }}
    </ScrollScrubVideoSection>
  );
};
