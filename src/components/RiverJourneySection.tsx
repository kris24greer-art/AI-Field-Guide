import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { RiverBend } from '../data/fieldGuideContent';
import { computePath1BendPricing, TeamSize } from '../utils/diagnostic';
import { RIVER_BEND_WINDOWS } from '../utils/scrollMath';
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

  // Interactive controls inside flow cards
  const [path1TeamSize, setPath1TeamSize] = useState<TeamSize>('1-5');
  const [path1BundleActive, setPath1BundleActive] = useState(false);
  const [path2RateMode, setPath2RateMode] = useState<'founding' | 'standard'>('founding');

  const path1Pricing = computePath1BendPricing(path1TeamSize, path1BundleActive);

  const accentText = isCopper ? 'text-[#F2845C]' : 'text-[#64C8F0]';
  const accentHairline = isCopper
    ? 'bg-gradient-to-r from-[#E0633C] to-[#F2845C]'
    : 'bg-gradient-to-r from-[#3AA7D6] to-[#64C8F0]';
  const accentBtn = isCopper
    ? 'bg-[#E0633C] text-[#0A0E12] hover:bg-[#F2845C] focus-visible:ring-[#F2845C]'
    : 'bg-[#3AA7D6] text-[#0A0E12] hover:bg-[#64C8F0] focus-visible:ring-[#64C8F0]';
  const activeWaypointClass = isCopper
    ? 'bg-[#E0633C] text-[#0A0E12]'
    : 'bg-[#3AA7D6] text-[#0A0E12]';
  const activePillClass = isCopper
    ? 'bg-[#E0633C] text-[#0A0E12] border-[#F2845C]'
    : 'bg-[#3AA7D6] text-[#0A0E12] border-[#64C8F0]';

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
      {({ activeBend, jumpToBend, progressBarRef }) => (
        <div className="relative h-full w-full">
          {/* Compact Top-Left Path Title (clean local text-shadow, zero full-width overlay) */}
          <div className="pointer-events-none absolute top-20 left-5 right-5 z-20 sm:top-22 sm:left-8 lg:left-12">
            <p className={`hero-text-shadow text-xs sm:text-[13px] font-semibold tracking-wide ${accentText}`}>
              {sectionKicker}
            </p>
            <h2 className="hero-text-shadow mt-1 text-lg sm:text-2xl font-semibold tracking-[-0.02em] text-[#F4F6F8]">
              {pathTitle}
            </h2>
          </div>

          {/* Alternating Compact Bend Cards (Bend 01 & 03 lower-left; Bend 02 & 04 lower-right on desktop) */}
          {bends.map((bend, idx) => {
            const isVisible = activeBend === idx;
            const isRightSide = idx % 2 === 1;
            const positionClass = isRightSide
              ? 'left-4 right-4 mx-auto md:mx-0 md:left-auto md:right-8 lg:right-12'
              : 'left-4 right-4 mx-auto md:mx-0 md:right-auto md:left-8 lg:left-12';

            const isPath1PricingBend = isCopper && idx === bends.length - 1;
            const isPath2RateBend = !isCopper && Boolean(bend.path2Rate);

            return (
              <article
                key={`${id}-bend-${bend.number}`}
                aria-hidden={!isVisible}
                data-testid={`${id}-bend-card-${bend.number}`}
                data-visible={isVisible ? 'true' : 'false'}
                className={`glass-panel absolute bottom-26 sm:bottom-24 z-20 w-auto max-w-lg rounded-2xl p-5 sm:p-6 shadow-[0_24px_64px_rgba(0,0,0,0.5)] transition-all duration-500 ease-out will-change-transform ${positionClass} ${
                  isVisible
                    ? 'pointer-events-auto opacity-100 translate-y-0'
                    : 'pointer-events-none opacity-0 translate-y-3'
                }`}
              >
                <div className="flex items-center justify-between gap-3 border-b border-white/12 pb-3">
                  <p className={`text-xs font-semibold tabular-nums ${accentText}`}>
                    <span>Bend {bend.number} of 04</span>
                    <span className="mx-2 text-white/35" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-medium text-[#E4EBF0]">{bend.shortLabel}</span>
                  </p>
                </div>

                <h3 className="mt-3.5 text-lg sm:text-[22px] font-semibold leading-[1.2] tracking-[-0.018em] text-[#F4F6F8]">
                  {bend.title}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-[#D8E1E8]">{bend.summary}</p>

                {bend.highlights.length > 0 && (
                  <ul className="mt-4 space-y-2">
                    {bend.highlights.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2.5 text-[13.5px] sm:text-sm leading-relaxed text-[#F4F6F8]"
                      >
                        <Check className={`mt-0.5 h-4 w-4 shrink-0 ${accentText}`} aria-hidden="true" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Path 1 · Bend 04 Interactive Team Size + Bundle Perk Calculator */}
                {isPath1PricingBend && (
                  <div className="mt-4 space-y-3.5 border-t border-white/12 pt-4">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="block text-xs font-medium text-[#A3B1BD]">
                          Select your team size
                        </span>
                        <InteractiveCue
                          accent="copper"
                          label="Interactive · Click to compare rates"
                        />
                      </div>
                      <div
                        className="mt-2 grid grid-cols-3 gap-1.5"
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
                              onClick={() => setPath1TeamSize(pill.value)}
                              className={`min-h-[38px] rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2845C] ${
                                selected
                                  ? activePillClass
                                  : 'border-white/15 bg-white/5 text-[#E4EBF0] hover:bg-white/12'
                              }`}
                            >
                              {pill.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="button"
                      tabIndex={isVisible ? 0 : -1}
                      role="switch"
                      aria-checked={path1BundleActive}
                      onClick={() => setPath1BundleActive((prev) => !prev)}
                      className={`flex min-h-[42px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2 text-left text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2845C] ${
                        path1BundleActive
                          ? 'border-[#F2845C]/70 bg-[#E0633C]/20 text-[#F4F6F8]'
                          : 'border-white/14 bg-white/5 text-[#D8E1E8] hover:bg-white/10'
                      }`}
                    >
                      <span>
                        Active Tier 2/3 Website Client Bundle (-$250 launch / $149/mo small team)
                      </span>
                      <span
                        className={`inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                          path1BundleActive ? 'bg-[#E0633C]' : 'bg-white/20'
                        }`}
                        aria-hidden="true"
                      >
                        <span
                          className={`h-4 w-4 rounded-full bg-[#F4F6F8] transition-transform ${
                            path1BundleActive ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        />
                      </span>
                    </button>

                    <div
                      className="rounded-xl border border-white/14 bg-[#0A0E12]/70 p-3.5"
                      data-testid="path-1-live-pricing"
                    >
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-xs font-medium text-[#A3B1BD]">
                          1-Week Launch Sprint
                        </span>
                        <div className="flex items-baseline gap-2 tabular-nums">
                          {path1BundleActive && (
                            <span className="text-xs text-[#A3B1BD] line-through">
                              {path1Pricing.standardSprintPrice}
                            </span>
                          )}
                          <span className="text-base font-semibold text-[#F4F6F8]">
                            {path1Pricing.sprintPrice}
                          </span>
                        </div>
                      </div>
                      <div className="mt-2 flex items-baseline justify-between gap-3 border-t border-white/10 pt-2">
                        <span className="text-xs font-medium text-[#A3B1BD]">
                          Monthly AI Advisory
                        </span>
                        <div className="flex items-baseline gap-2 tabular-nums">
                          {path1BundleActive && path1TeamSize === '1-5' && (
                            <span className="text-xs text-[#A3B1BD] line-through">
                              {path1Pricing.standardMonthlyPrice}
                            </span>
                          )}
                          <span className="text-base font-semibold text-[#F4F6F8]">
                            {path1Pricing.monthlyPrice}
                          </span>
                        </div>
                      </div>
                      <p className="mt-2 text-xs text-[#A3B1BD]">{path1Pricing.advisoryFormat}</p>
                      {path1Pricing.savingsBadge && (
                        <p className="mt-1.5 text-xs font-semibold text-[#F2845C]">
                          {path1Pricing.savingsBadge}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Path 2 · Bend 01–04 Interactive Founding Local Partner vs Standard Rate Toggle */}
                {isPath2RateBend && bend.path2Rate && (
                  <div className="mt-4 space-y-3 border-t border-white/12 pt-4">
                    <div className="flex items-center justify-between gap-2">
                      <InteractiveCue
                        accent="alpine"
                        label="Interactive · Click to compare rates"
                      />
                    </div>
                    <div
                      className="grid grid-cols-2 gap-1.5"
                      role="group"
                      aria-label="Compare Founding Local Partner and Standard rates"
                    >
                      <button
                        type="button"
                        tabIndex={isVisible ? 0 : -1}
                        aria-pressed={path2RateMode === 'founding'}
                        onClick={() => setPath2RateMode('founding')}
                        className={`min-h-[38px] rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] ${
                          path2RateMode === 'founding'
                            ? activePillClass
                            : 'border-white/15 bg-white/5 text-[#E4EBF0] hover:bg-white/12'
                        }`}
                      >
                        Founding Partner (5 Spots)
                      </button>
                      <button
                        type="button"
                        tabIndex={isVisible ? 0 : -1}
                        aria-pressed={path2RateMode === 'standard'}
                        onClick={() => setPath2RateMode('standard')}
                        className={`min-h-[38px] rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] ${
                          path2RateMode === 'standard'
                            ? activePillClass
                            : 'border-white/15 bg-white/5 text-[#E4EBF0] hover:bg-white/12'
                        }`}
                      >
                        Standard Rate
                      </button>
                    </div>

                    <div
                      className="rounded-xl border border-white/14 bg-[#0A0E12]/70 p-3.5"
                      data-testid={`path-2-rate-bend-${bend.number}`}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-xs font-medium text-[#A3B1BD]">
                          {path2RateMode === 'founding'
                            ? 'Founding Local Partner Rate'
                            : 'Standard Rate'}
                        </span>
                        <div className="flex items-baseline gap-2 tabular-nums">
                          {path2RateMode === 'founding' &&
                            bend.path2Rate.foundingSetup !== bend.path2Rate.standardSetup && (
                              <span className="text-xs text-[#A3B1BD] line-through">
                                {bend.path2Rate.standardSetup}
                              </span>
                            )}
                          <span className="text-sm sm:text-base font-semibold text-[#F4F6F8]">
                            {path2RateMode === 'founding'
                              ? bend.path2Rate.foundingSetup
                              : bend.path2Rate.standardSetup}{' '}
                            + {bend.path2Rate.monthly}
                          </span>
                        </div>
                      </div>
                      <p className="mt-1.5 text-xs text-[#64C8F0]">
                        {path2RateMode === 'founding'
                          ? bend.path2Rate.savingsNote
                          : 'Switch to Founding Local Partner (5 Southern Oregon spots) to see reduced setup pricing.'}
                      </p>
                    </div>
                  </div>
                )}

                {idx === bends.length - 1 && (
                  <div className="mt-4 flex flex-wrap items-center gap-2.5 pt-1">
                    <a
                      href="#book-call"
                      tabIndex={isVisible ? 0 : -1}
                      onClick={onSelectInterest}
                      className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0E12] ${accentBtn}`}
                    >
                      <span>{ctaLabel}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                    <a
                      href="#find-your-fit"
                      tabIndex={isVisible ? 0 : -1}
                      className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-white/18 bg-white/6 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#F4F6F8] hover:bg-white/14 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      Compare Your Fit
                    </a>
                  </div>
                )}
              </article>
            );
          })}

          {/* Sleek Minimal Floating Bottom River Waypoints Pill Bar */}
          <div className="pointer-events-auto absolute bottom-5 left-1/2 z-30 -translate-x-1/2 max-w-[calc(100%-1rem)]">
            <div className="glass-panel-compact rounded-2xl sm:rounded-full px-2.5 pt-1.5 pb-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.45)]">
              <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2">
                <InteractiveCue
                  variant="inline"
                  icon="pointer"
                  accent={accent}
                  label="Click any bend to jump"
                  className="px-1.5 text-[10.5px] sm:text-[11px] whitespace-nowrap"
                />
                <span className="hidden sm:inline h-3.5 w-px bg-white/15" aria-hidden="true" />
                <div
                  className="flex items-center gap-1 sm:gap-1.5"
                  role="tablist"
                  aria-label={`${pathTitle} river waypoints`}
                >
                  {bends.map((bend, idx) => {
                    const isActive = activeBend === idx;
                    return (
                      <button
                        key={bend.number}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => jumpToBend(idx)}
                        className={`min-h-[34px] rounded-full px-2.5 sm:px-3.5 py-1 text-xs font-semibold tabular-nums transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                          isActive
                            ? activeWaypointClass
                            : 'text-[#E4EBF0]/85 hover:bg-white/10 hover:text-white'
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
