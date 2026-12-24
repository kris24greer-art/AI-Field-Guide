import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { RiverBend } from '../data/fieldGuideContent';
import { computePath1BendPricing, TeamSize } from '../utils/diagnostic';
import { RIVER_BEND_WINDOWS } from '../utils/scrollMath';
import { springScrollToHash } from '../utils/magneticScroll';
import { ScrollScrubVideoSection } from './ScrollScrubVideoSection';
import { InteractiveCue } from './InteractiveCue';

interface RiverJourneySectionProps {
  id: string;
  sectionKicker: string;
  pathTitle: string;
  frameFolder: string;
  frameCount?: number;
  posterSrc: string;
  videoAlt: string;
  accent: 'copper' | 'alpine';
  bends: RiverBend[];
  ctaLabel: string;
  onSelectInterest?: () => void;
}

const PATH_1_TEAM_PILLS: Array<{ value: TeamSize; label: string }> = [
  { value: '1-5', label: '1–5 People' },
  { value: '6-15', label: '6–15 People' },
  { value: '16+', label: '16+ People' },
];

type Path2Scope = 'autopilot' | 'custom';

export const RiverJourneySection: React.FC<RiverJourneySectionProps> = ({
  id,
  sectionKicker,
  pathTitle,
  frameFolder,
  frameCount = 240,
  posterSrc,
  videoAlt,
  accent,
  bends,
  ctaLabel,
  onSelectInterest,
}) => {
  const isCopper = accent === 'copper';

  const [path1TeamSize, setPath1TeamSize] = useState<TeamSize>('1-5');
  const [path2Scope, setPath2Scope] = useState<Path2Scope>('autopilot');

  const path1Pricing = computePath1BendPricing(path1TeamSize);

  const accentText = isCopper ? 'text-[#F2845C]' : 'text-[#64C8F0]';
  const accentHairline = isCopper
    ? 'bg-gradient-to-r from-[#E0633C] to-[#F2845C]'
    : 'bg-gradient-to-r from-[#3AA7D6] to-[#64C8F0]';
  const accentBtn = isCopper
    ? 'bg-[#E0633C] text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_8px_22px_rgba(224,99,60,0.28)] hover:bg-[#F2845C] focus-visible:ring-[#F2845C]'
    : 'bg-[#3AA7D6] text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_8px_22px_rgba(58,167,214,0.28)] hover:bg-[#64C8F0] focus-visible:ring-[#64C8F0]';
  const activeWaypointClass = isCopper
    ? 'border-[#F2845C]/80 bg-[#E0633C] text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]'
    : 'border-[#64C8F0]/80 bg-[#3AA7D6] text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]';
  const activePillClass = isCopper
    ? 'bg-[#E0633C] text-[#0A0E12] border-[#F2845C]/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]'
    : 'bg-[#3AA7D6] text-[#0A0E12] border-[#64C8F0]/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]';
  const statBorderClass = isCopper ? 'border-[#E0633C]/32' : 'border-[#3AA7D6]/32';

  return (
    <ScrollScrubVideoSection
      id={id}
      frameFolder={frameFolder}
      frameCount={frameCount}
      posterSrc={posterSrc}
      videoAlt={videoAlt}
      revealWindows={RIVER_BEND_WINDOWS}
      trackHeightClass="h-[520vh] md:h-[640vh]"
    >
      {({ activeBend, getCardPhase, jumpToBend, progressBarRef }) => (
        <div className="relative h-full w-full">
          {/* Compact Top-Left Path Title */}
          <div className="pointer-events-none absolute top-[72px] left-5 right-5 z-20 sm:top-[76px] sm:left-8 lg:left-12">
            <p className={`eyebrow-glass-pill text-xs sm:text-[13px] font-semibold tracking-wide ${accentText}`}>
              {sectionKicker}
            </p>
            <h2 className="hero-text-shadow mt-2 text-lg sm:text-2xl font-semibold tracking-[-0.02em] text-[#F4F7FA]">
              {pathTitle}
            </h2>
          </div>

          {/* Alternating Scannable Bend Cards (Bend 01 & 03 lower-left; Bend 02 & 04 lower-right) */}
          {bends.map((bend, idx) => {
            const isVisible = activeBend === idx;
            const phase = getCardPhase(idx);
            const phaseMotionClass =
              phase === 'active'
                ? 'pointer-events-auto magnetic-card-active'
                : phase === 'exited'
                ? 'pointer-events-none magnetic-card-exit'
                : 'pointer-events-none magnetic-card-upcoming';
            const isRightSide = idx % 2 === 1;
            const positionClass = isRightSide
              ? 'left-4 right-4 mx-auto md:mx-0 md:left-auto md:right-8 lg:right-12'
              : 'left-4 right-4 mx-auto md:mx-0 md:right-auto md:left-8 lg:left-12';

            const isPath1PricingBend = isCopper && idx === bends.length - 1;
            const isPath2ScopeBend = !isCopper && idx === bends.length - 1;

            return (
              <article
                key={`${id}-bend-${bend.number}`}
                aria-hidden={!isVisible}
                data-testid={`${id}-bend-card-${bend.number}`}
                data-visible={isVisible ? 'true' : 'false'}
                data-phase={phase}
                className={`glass-panel absolute bottom-24 sm:bottom-22 z-20 max-h-[calc(100dvh-13.5rem)] overflow-y-auto w-auto max-w-lg rounded-2xl p-5 sm:p-6 will-change-transform ${positionClass} ${phaseMotionClass}`}
              >
                <div className="flex items-center justify-between gap-3 border-b border-white/14 pb-2.5">
                  <p className={`text-xs font-semibold tabular-nums ${accentText}`}>
                    <span>Bend {bend.number} of 04</span>
                    <span className="mx-2 text-[#BCCAD8]" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-medium text-[#DCE5EE]">{bend.shortLabel}</span>
                  </p>
                </div>

                {/* Big Scannable Primary-Source Stat Callouts */}
                {bend.statCallouts && bend.statCallouts.length > 0 && (
                  <div
                    className={`mt-3.5 grid gap-2 ${
                      bend.statCallouts.length > 1 ? 'grid-cols-2' : 'grid-cols-1'
                    }`}
                  >
                    {bend.statCallouts.map((stat) => (
                      <div
                        key={stat.value}
                        className={`rounded-xl border ${statBorderClass} bg-[#0C1116]/52 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] px-3.5 py-2.5`}
                      >
                        <p
                          className={`text-xl sm:text-2xl font-semibold leading-tight tracking-[-0.02em] tabular-nums ${accentText}`}
                        >
                          {stat.value}
                        </p>
                        <p className="mt-0.5 text-[11px] font-medium text-[#C4D2DF]">
                          {stat.label}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <h3 className="mt-3.5 text-lg sm:text-[21px] font-semibold leading-[1.2] tracking-[-0.018em] text-[#F4F7FA]">
                  {bend.title}
                </h3>

                <p className="mt-2 text-[15px] sm:text-base leading-relaxed text-[#DCE5EE]">
                  {bend.summary}
                </p>

                {/* Concrete Real-World Implementation Chips */}
                {bend.pills && bend.pills.length > 0 && (
                  <div className="mt-3.5 flex flex-wrap gap-2">
                    {bend.pills.map((pill) => (
                      <span
                        key={pill}
                        className="inline-flex items-start gap-1.5 rounded-xl border border-white/16 bg-white/[0.07] px-3 py-1.5 text-xs sm:text-[13px] font-medium leading-snug text-[#F4F7FA]"
                      >
                        <Check
                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${accentText}`}
                          aria-hidden="true"
                        />
                        <span>{pill}</span>
                      </span>
                    ))}
                  </div>
                )}

                {/* Tight Icon Bullets */}
                {bend.bullets && bend.bullets.length > 0 && (
                  <ul className="mt-3.5 space-y-1.5">
                    {bend.bullets.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2 text-sm leading-snug text-[#DCE5EE]"
                      >
                        <Check className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${accentText}`} aria-hidden="true" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Path 1 · Bend 04 Interactive Team Size Pricing Toggle */}
                {isPath1PricingBend && (
                  <div className="mt-4 space-y-3 border-t border-white/14 pt-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <InteractiveCue
                        accent="copper"
                        label="Interactive · Click your team size"
                      />
                    </div>
                    <div
                      className="apple-glass-track grid grid-cols-3 gap-1 rounded-full p-1"
                      role="group"
                      aria-label="Path 1 team size pricing"
                    >
                      {PATH_1_TEAM_PILLS.map((pill) => {
                        const selected = path1TeamSize === pill.value;
                        return (
                          <button
                            key={pill.value}
                            type="button"
                            tabIndex={isVisible ? 0 : -1}
                            aria-pressed={selected}
                            data-testid={`path-1-team-${pill.value}`}
                            onClick={() => setPath1TeamSize(pill.value)}
                            className={`apple-bubble-btn min-h-[36px] rounded-full border px-2 py-1 text-xs font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2845C] ${
                              selected
                                ? activePillClass
                                : 'border-transparent text-[#DCE5EE] hover:border-white/28 hover:bg-white/16 hover:text-white'
                            }`}
                          >
                            {pill.label}
                          </button>
                        );
                      })}
                    </div>

                    <div
                      className="rounded-xl border border-white/18 bg-[#0C1116]/52 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] p-3.5"
                      data-testid="path-1-live-pricing"
                    >
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-[11px] font-medium text-[#C4D2DF]">1-Week Launch Sprint</p>
                          <p className="mt-0.5 text-xl font-semibold tabular-nums text-[#F4F7FA]">
                            {path1Pricing.sprintPrice}
                          </p>
                        </div>
                        <div className="border-l border-white/14 pl-3">
                          <p className="text-[11px] font-medium text-[#C4D2DF]">Monthly Advisory</p>
                          <p className="mt-0.5 text-xl font-semibold tabular-nums text-[#F2845C]">
                            {path1Pricing.monthlyPrice}
                          </p>
                        </div>
                      </div>
                      <p className="mt-2 border-t border-white/14 pt-2 text-xs text-[#C4D2DF]">
                        {path1Pricing.advisoryFormat}
                      </p>
                    </div>
                  </div>
                )}

                {/* Path 2 · Bend 04 Interactive Automation Scope Toggle */}
                {isPath2ScopeBend && (
                  <div className="mt-4 space-y-3 border-t border-white/14 pt-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <InteractiveCue
                        accent="alpine"
                        label="Interactive · Click to compare automation scopes"
                      />
                    </div>
                    <div
                      className="apple-glass-track grid grid-cols-2 gap-1 rounded-full p-1"
                      role="group"
                      aria-label="Compare Path 2 automation scopes"
                    >
                      <button
                        type="button"
                        tabIndex={isVisible ? 0 : -1}
                        aria-pressed={path2Scope === 'autopilot'}
                        data-testid="path-2-scope-autopilot"
                        onClick={() => setPath2Scope('autopilot')}
                        className={`apple-bubble-btn min-h-[36px] rounded-full border px-2.5 py-1 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] ${
                          path2Scope === 'autopilot'
                            ? activePillClass
                            : 'border-transparent text-[#DCE5EE] hover:border-white/28 hover:bg-white/16 hover:text-white'
                        }`}
                      >
                        Operations Autopilot
                      </button>
                      <button
                        type="button"
                        tabIndex={isVisible ? 0 : -1}
                        aria-pressed={path2Scope === 'custom'}
                        data-testid="path-2-scope-custom"
                        onClick={() => setPath2Scope('custom')}
                        className={`apple-bubble-btn min-h-[36px] rounded-full border px-2.5 py-1 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] ${
                          path2Scope === 'custom'
                            ? activePillClass
                            : 'border-transparent text-[#DCE5EE] hover:border-white/28 hover:bg-white/16 hover:text-white'
                        }`}
                      >
                        Custom Multi-Step Workflows
                      </button>
                    </div>

                    <div
                      className="rounded-xl border border-white/18 bg-[#0C1116]/52 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] p-3.5"
                      data-testid="path-2-live-scope"
                    >
                      {path2Scope === 'autopilot' ? (
                        <>
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-xs font-semibold text-[#64C8F0]">
                              Operations Autopilot
                            </span>
                            <span className="text-base sm:text-lg font-semibold tabular-nums text-[#F4F7FA]">
                              $500 setup + $149/mo
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-[#DCE5EE]">
                            Instant missed-call &amp; web-lead follow-up, CRM-to-scheduling sync,
                            automated reminders, invoice/review triggers &amp; quote follow-ups wired
                            into your existing tools.
                          </p>
                        </>
                      ) : (
                        <>
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-xs font-semibold text-[#64C8F0]">
                              Custom Multi-Step Workflows
                            </span>
                            <span className="text-sm sm:text-base font-semibold text-[#F4F7FA]">
                              Flat scoped quote
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-[#DCE5EE]">
                            Custom multi-step app integrations, quote-to-invoice handoffs &amp;
                            automated reporting that eliminate manual copy-paste across your stack.
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Verified Primary Source Citations */}
                {bend.citations && bend.citations.length > 0 && (
                  <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-white/12 pt-2.5">
                    {bend.citations.map((cite) => (
                      <a
                        key={cite.url}
                        href={cite.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={isVisible ? 0 : -1}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#BCCAD8] hover:text-[#64C8F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] rounded"
                      >
                        <span>Source: {cite.label}</span>
                        <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                )}

                {idx === bends.length - 1 && (
                  <div className="mt-4 flex flex-wrap items-center gap-2.5 pt-0.5">
                    <a
                      href="#book-call"
                      tabIndex={isVisible ? 0 : -1}
                      onClick={(e) => {
                        onSelectInterest?.();
                        if (springScrollToHash('#book-call')) e.preventDefault();
                      }}
                      className={`apple-bubble-btn inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full px-5 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0E12] ${accentBtn}`}
                    >
                      <span>{ctaLabel}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                )}
              </article>
            );
          })}

          {/* Sleek Minimal Floating Bottom River Waypoints Pill Bar */}
          <div className="pointer-events-auto absolute bottom-5 left-1/2 z-30 -translate-x-1/2 max-w-[calc(100%-1rem)]">
            <div className="apple-glass-track rounded-2xl sm:rounded-full px-2.5 pt-1.5 pb-1.5">
              <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2">
                <InteractiveCue
                  variant="inline"
                  icon="pointer"
                  accent={accent}
                  label="Click any bend to jump"
                  className="px-1.5 text-[10.5px] sm:text-[11px] whitespace-nowrap"
                />
                <span className="hidden sm:inline h-3.5 w-px bg-white/18" aria-hidden="true" />
                <div
                  className="flex items-center gap-1 sm:gap-1.5"
                  role="tablist"
                  aria-label={`${pathTitle} river waypoints`}
                >
                  {bends.map((bend, idx) => {
                    const isActive = activeBend === idx;
                    const activePulseClass = isCopper
                      ? 'waypoint-pill-active-copper'
                      : 'waypoint-pill-active-alpine';
                    return (
                      <button
                        key={bend.number}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => jumpToBend(idx)}
                        className={`apple-bubble-btn min-h-[34px] rounded-full border px-2.5 sm:px-3.5 py-1 text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                          isActive
                            ? `${activeWaypointClass} ${activePulseClass}`
                            : 'border-transparent text-[#DCE5EE] hover:border-white/28 hover:bg-white/16 hover:text-white'
                        }`}
                      >
                        Bend {bend.number}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Continuous thin river progress hairline */}
              <div className="mt-1.5 mx-2 h-[2px] overflow-hidden rounded-full bg-white/15">
                <div
                  ref={progressBarRef}
                  className={`h-full w-full origin-left rounded-full ${accentHairline}`}
                  style={{ transform: 'scaleX(0.01)' }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </ScrollScrubVideoSection>
  );
};
