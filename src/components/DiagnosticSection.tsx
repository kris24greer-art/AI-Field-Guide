import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowRight, Check, ShieldCheck } from 'lucide-react';
import {
  FICTIONAL_EXAMPLES,
  OWNER_CHECKLIST_ITEMS,
  WEBSITE_BUNDLE_TIERS,
} from '../data/fieldGuideContent';
import {
  ConsultationInterest,
  evaluateBundleSelection,
  RateMode,
  TeamSize,
  WebsiteTier,
} from '../utils/diagnostic';
import { DIAGNOSTIC_STOP_WINDOWS } from '../utils/scrollMath';
import { springScrollToHash } from '../utils/magneticScroll';
import { ScrollScrubVideoSection } from './ScrollScrubVideoSection';
import { InteractiveCue } from './InteractiveCue';

interface DiagnosticSectionProps {
  onSelectRecommendation: (interest: ConsultationInterest) => void;
}

const TEAM_OPTIONS: Array<{ value: TeamSize; label: string }> = [
  { value: '1-5', label: '1–5' },
  { value: '6-15', label: '6–15' },
  { value: '16+', label: '16+' },
];

const WEBSITE_TIER_OPTIONS: Array<{ value: WebsiteTier; label: string }> = [
  { value: 'tier-1', label: 'Tier 1' },
  { value: 'tier-2', label: 'Tier 2' },
  { value: 'tier-3', label: 'Tier 3' },
];

const BUNDLE_INTRO_HIGHLIGHTS = [
  { value: '5 Spots', label: 'Founding Local Partner Spots', accent: 'alpine' as const },
  { value: '$250 Off', label: 'Launch Sprint Bundle Discount', accent: 'copper' as const },
  { value: '$149/mo', label: 'Bundled Small Team Advisory', accent: 'alpine' as const },
] as const;

const DIAGNOSTIC_STOPS = [
  { id: 'bundle-intro', mobileLabel: '01 Bundles', desktopLabel: '01 Bundles' },
  { id: 'bundle-builder', mobileLabel: '02 Builder', desktopLabel: '02 Builder' },
  { id: 'website-bundles', mobileLabel: '03 Tiers', desktopLabel: '03 Tiers' },
  { id: 'scenarios', mobileLabel: '04 Examples', desktopLabel: '04 Examples' },
  { id: 'checklist', mobileLabel: '05 Checklist', desktopLabel: '05 Checklist' },
] as const;

export const DiagnosticSection: React.FC<DiagnosticSectionProps> = ({
  onSelectRecommendation,
}) => {
  // Stop 02: Multi-select Bundle & Fit Builder state
  const [teamSize, setTeamSize] = useState<TeamSize>('1-5');
  const [includePath1, setIncludePath1] = useState(true);
  const [includePath2, setIncludePath2] = useState(false);
  const [includeWebsite, setIncludeWebsite] = useState(true);
  const [websiteTier, setWebsiteTier] = useState<WebsiteTier>('tier-2');
  const [rateMode, setRateMode] = useState<RateMode>('founding');
  const [mobilePanel, setMobilePanel] = useState<'controls' | 'result'>('controls');

  // Stop 03: Comparison matrix rate toggle
  const [matrixRateMode, setMatrixRateMode] = useState<RateMode>('founding');

  // Stop 04: Dual-tab scenarios + Before/After flip
  const [activeExampleIdx, setActiveExampleIdx] = useState<0 | 1>(0);
  const [scenarioPhase, setScenarioPhase] = useState<'before' | 'after'>('after');

  const recommendation = useMemo(
    () =>
      evaluateBundleSelection({
        teamSize,
        includePath1,
        includePath2,
        includeWebsite,
        websiteTier,
        rateMode,
      }),
    [teamSize, includePath1, includePath2, includeWebsite, websiteTier, rateMode]
  );

  const activeExample = FICTIONAL_EXAMPLES[activeExampleIdx];

  const accentLabelClass =
    recommendation.accent === 'copper'
      ? 'text-[#F2845C]'
      : recommendation.accent === 'alpine'
      ? 'text-[#64C8F0]'
      : 'text-[#F4F6F8]';

  const handleBookClick = () => {
    onSelectRecommendation(recommendation.actionInterest);
  };

  return (
    <ScrollScrubVideoSection
      id="find-your-fit"
      frameFolder="/media/frames/lake-lines"
      frameCount={240}
      posterSrc="/media/frames/lake-lines/0001.webp?v=5"
      videoAlt="Pacific Northwest twilight mountain lake illuminating with twin copper and alpine-blue light currents"
      revealWindows={DIAGNOSTIC_STOP_WINDOWS}
      trackHeightClass="h-[600vh] md:h-[700vh]"
      enableSkyClouds={false}
    >
      {({ activeBend, getCardPhase, jumpToBend, progressBarRef }) => {
        const stopPhaseClass = (index: number) => {
          const phase = getCardPhase(index);
          if (phase === 'active') return 'pointer-events-auto magnetic-card-active';
          return phase === 'exited'
            ? 'pointer-events-none magnetic-card-exit'
            : 'pointer-events-none magnetic-card-upcoming';
        };

        return (
        <div className="relative h-full w-full">
          {/* Compact Top-Left Editorial Header */}
          <div className="pointer-events-none absolute top-18 left-5 right-5 z-20 sm:top-20 sm:left-8 lg:left-12 max-w-xl">
            <p className="hero-text-shadow text-xs sm:text-[13px] font-medium tracking-wide text-[#F4F6F8]/95">
              <span>Lake Fit-Check</span>
              <span className="mx-2 text-white/50" aria-hidden="true">
                ·
              </span>
              <span>Bundles, Website Tiers &amp; Decision Guide</span>
            </p>
            <h2
              id="diagnostic-heading"
              className="hero-text-shadow mt-1 text-lg sm:text-2xl lg:text-[28px] font-semibold leading-[1.15] tracking-[-0.02em] text-[#F4F6F8]"
            >
              Build your exact AI &amp; website plan.
            </h2>
          </div>

          {/* STOP 01: Catchy Website + AI Bundle Intro Card (FIRST mention of bundles on the site) */}
          <article
            aria-hidden={activeBend !== 0}
            data-testid="diagnostic-stop-0"
            data-visible={activeBend === 0 ? 'true' : 'false'}
            data-phase={getCardPhase(0)}
            className={`glass-panel absolute bottom-26 sm:bottom-24 left-4 right-4 mx-auto md:mx-0 md:right-auto md:left-8 lg:left-12 z-20 w-auto max-w-2xl rounded-2xl p-5 sm:p-7 shadow-[0_24px_64px_rgba(0,0,0,0.55)] will-change-transform ${stopPhaseClass(0)}`}
          >
            <p className="text-xs sm:text-[13px] font-semibold tracking-wide text-[#64C8F0]">
              Where Both Currents Meet · Website + AI Bundles
            </p>
            <h3 className="mt-2 text-2xl sm:text-[32px] font-semibold leading-[1.12] tracking-[-0.022em] text-[#F4F6F8]">
              One Partner. Website + AI Built to Work Together.
            </h3>
            <p className="mt-3 text-[15px] sm:text-base leading-relaxed text-[#E6EDF3]">
              Already love your website? Run either AI path standalone. Ready to upgrade your site
              too? Bundle it with Path 1 or Path 2 to unlock Founding Partner rates and $250 off
              Team Training.
            </p>

            {/* 3 Crisp Highlight Chips */}
            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              {BUNDLE_INTRO_HIGHLIGHTS.map((chip) => (
                <div
                  key={chip.label}
                  className={`rounded-xl border px-3.5 py-2.5 bg-[#0A0E12]/72 ${
                    chip.accent === 'copper' ? 'border-[#E0633C]/35' : 'border-[#3AA7D6]/35'
                  }`}
                >
                  <p
                    className={`text-base sm:text-lg font-semibold tabular-nums ${
                      chip.accent === 'copper' ? 'text-[#F2845C]' : 'text-[#64C8F0]'
                    }`}
                  >
                    {chip.value}
                  </p>
                  <p className="mt-0.5 text-xs leading-snug text-[#E6EDF3]">{chip.label}</p>
                </div>
              ))}
            </div>

            <button
              type="button"
              tabIndex={activeBend === 0 ? 0 : -1}
              data-testid="bundle-intro-next"
              onClick={() => jumpToBend(1)}
              className="mt-4 inline-flex min-h-[38px] items-center gap-2 text-xs sm:text-sm font-semibold text-[#F4F6F8] hover:text-[#64C8F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] rounded"
            >
              <span>Keep scrolling or click a stop below to build your plan</span>
              <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </article>

          {/* STOP 02: Interactive Multi-Select Bundle & Fit Builder */}
          <div
            aria-hidden={activeBend !== 1}
            data-testid="diagnostic-stop-1"
            data-visible={activeBend === 1 ? 'true' : 'false'}
            data-phase={getCardPhase(1)}
            className={`absolute inset-x-4 sm:inset-x-6 lg:inset-x-10 bottom-25 sm:bottom-22 z-20 mx-auto max-w-5xl will-change-transform ${stopPhaseClass(1)}`}
          >
            <div
              data-testid="bundle-builder-card"
              className="glass-panel max-h-[calc(100dvh-13.5rem)] sm:max-h-[calc(100dvh-11.5rem)] overflow-y-auto overflow-x-hidden rounded-2xl p-4 sm:p-5 lg:p-6 shadow-[0_24px_64px_rgba(0,0,0,0.55)]"
            >
              {/* Mobile 2-Tab Switch so Stop 02 fits 375px-390px cleanly */}
              <div className="mb-3 grid grid-cols-2 gap-1.5 rounded-full border border-white/14 bg-white/5 p-1 lg:hidden">
                <button
                  type="button"
                  tabIndex={activeBend === 1 ? 0 : -1}
                  aria-pressed={mobilePanel === 'controls'}
                  onClick={() => setMobilePanel('controls')}
                  className={`min-h-[34px] rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                    mobilePanel === 'controls'
                      ? 'bg-[#F4F6F8] text-[#0A0E12]'
                      : 'text-[#E6EDF3] hover:text-white'
                  }`}
                >
                  1. Build Plan
                </button>
                <button
                  type="button"
                  tabIndex={activeBend === 1 ? 0 : -1}
                  aria-pressed={mobilePanel === 'result'}
                  onClick={() => setMobilePanel('result')}
                  className={`min-h-[34px] rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                    mobilePanel === 'result'
                      ? 'bg-[#F4F6F8] text-[#0A0E12]'
                      : 'text-[#E6EDF3] hover:text-white'
                  }`}
                >
                  2. Live Estimate
                </button>
              </div>

              <div className="grid min-w-0 gap-5 lg:grid-cols-12 items-start">
                {/* Left Column: Multi-Select Builder Controls */}
                <div
                  className={`min-w-0 space-y-3.5 lg:col-span-6 ${
                    mobilePanel === 'controls' ? 'block' : 'hidden lg:block'
                  }`}
                >
                  <InteractiveCue
                    accent="alpine"
                    label="Interactive · Click team size & desired features"
                  />

                  {/* Step 1: Team Size */}
                  <fieldset className="min-w-0">
                    <legend className="text-xs font-semibold text-[#F4F6F8]">
                      1. Team Size
                    </legend>
                    <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                      {TEAM_OPTIONS.map((opt) => {
                        const selected = teamSize === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            tabIndex={activeBend === 1 ? 0 : -1}
                            aria-pressed={selected}
                            data-testid={`builder-team-${opt.value}`}
                            onClick={() => setTeamSize(opt.value)}
                            className={`min-h-[36px] min-w-0 rounded-lg border px-2 py-1 text-center text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] ${
                              selected
                                ? 'border-[#F4F6F8] bg-[#F4F6F8] text-[#0A0E12]'
                                : 'border-white/14 bg-white/5 text-[#E6EDF3] hover:border-white/25 hover:bg-white/10'
                            }`}
                          >
                            {opt.label} people
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Step 2: Multi-Select Feature Toggles */}
                  <fieldset className="min-w-0 border-t border-white/10 pt-3">
                    <legend className="text-xs font-semibold text-[#F4F6F8]">
                      2. Toggle Any Combination
                    </legend>
                    <div className="mt-1.5 space-y-1.5">
                      <button
                        type="button"
                        tabIndex={activeBend === 1 ? 0 : -1}
                        aria-pressed={includePath1}
                        data-testid="builder-toggle-path1"
                        onClick={() => setIncludePath1((v) => !v)}
                        className={`flex min-h-[38px] w-full min-w-0 items-center justify-between gap-2 rounded-lg border px-3 py-1.5 text-left text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2845C] ${
                          includePath1
                            ? 'border-[#F2845C]/80 bg-[#E0633C]/22 text-[#F4F6F8]'
                            : 'border-white/14 bg-white/5 text-[#E6EDF3] hover:bg-white/10'
                        }`}
                      >
                        <span className="min-w-0">Path 1: AI Team Training &amp; Advisory</span>
                        <span
                          className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                            includePath1
                              ? 'border-[#F2845C] bg-[#E0633C] text-[#0A0E12]'
                              : 'border-white/25'
                          }`}
                          aria-hidden="true"
                        >
                          {includePath1 && <Check className="h-3 w-3" />}
                        </span>
                      </button>

                      <button
                        type="button"
                        tabIndex={activeBend === 1 ? 0 : -1}
                        aria-pressed={includePath2}
                        data-testid="builder-toggle-path2"
                        onClick={() => setIncludePath2((v) => !v)}
                        className={`flex min-h-[38px] w-full min-w-0 items-center justify-between gap-2 rounded-lg border px-3 py-1.5 text-left text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] ${
                          includePath2
                            ? 'border-[#64C8F0]/80 bg-[#3AA7D6]/22 text-[#F4F6F8]'
                            : 'border-white/14 bg-white/5 text-[#E6EDF3] hover:bg-white/10'
                        }`}
                      >
                        <span className="min-w-0">Path 2: Operations Autopilot &amp; Automation</span>
                        <span
                          className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                            includePath2
                              ? 'border-[#64C8F0] bg-[#3AA7D6] text-[#0A0E12]'
                              : 'border-white/25'
                          }`}
                          aria-hidden="true"
                        >
                          {includePath2 && <Check className="h-3 w-3" />}
                        </span>
                      </button>

                      <div
                        className={`rounded-lg border p-2 transition-colors ${
                          includeWebsite
                            ? 'border-white/30 bg-white/[0.08]'
                            : 'border-white/14 bg-white/5'
                        }`}
                      >
                        <button
                          type="button"
                          tabIndex={activeBend === 1 ? 0 : -1}
                          aria-pressed={includeWebsite}
                          data-testid="builder-toggle-website"
                          onClick={() => setIncludeWebsite((v) => !v)}
                          className="flex min-h-[30px] w-full min-w-0 items-center justify-between gap-2 px-1 text-left text-xs font-semibold text-[#F4F6F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] rounded"
                        >
                          <span className="min-w-0">New Local Website (Tier 1 / 2 / 3)</span>
                          <span
                            className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                              includeWebsite
                                ? 'border-[#F4F6F8] bg-[#F4F6F8] text-[#0A0E12]'
                                : 'border-white/25'
                            }`}
                            aria-hidden="true"
                          >
                            {includeWebsite && <Check className="h-3 w-3" />}
                          </span>
                        </button>

                        {includeWebsite && (
                          <div
                            className="mt-2 grid grid-cols-3 gap-1.5"
                            role="group"
                            aria-label="Select website tier"
                          >
                            {WEBSITE_TIER_OPTIONS.map((t) => {
                              const active = websiteTier === t.value;
                              return (
                                <button
                                  key={t.value}
                                  type="button"
                                  tabIndex={activeBend === 1 ? 0 : -1}
                                  aria-pressed={active}
                                  data-testid={`builder-website-${t.value}`}
                                  onClick={() => setWebsiteTier(t.value)}
                                  className={`min-h-[30px] rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors ${
                                    active
                                      ? 'border-[#64C8F0] bg-[#3AA7D6] text-[#0A0E12]'
                                      : 'border-white/15 bg-[#0A0E12]/60 text-[#E6EDF3] hover:bg-white/10'
                                  }`}
                                >
                                  {t.label}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  </fieldset>

                  {/* Step 3: Founding vs Standard Rate Toggle */}
                  <fieldset className="min-w-0 border-t border-white/10 pt-3">
                    <legend className="text-xs font-semibold text-[#F4F6F8]">
                      3. Rate Mode
                    </legend>
                    <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        tabIndex={activeBend === 1 ? 0 : -1}
                        aria-pressed={rateMode === 'founding'}
                        data-testid="builder-rate-founding"
                        onClick={() => setRateMode('founding')}
                        className={`min-h-[36px] min-w-0 rounded-lg border px-2 py-1 text-center text-[11px] sm:text-xs font-semibold transition-colors ${
                          rateMode === 'founding'
                            ? 'border-[#64C8F0] bg-[#3AA7D6] text-[#0A0E12]'
                            : 'border-white/14 bg-white/5 text-[#E6EDF3] hover:bg-white/10'
                        }`}
                      >
                        Founding Local Partner · 5 Spots
                      </button>
                      <button
                        type="button"
                        tabIndex={activeBend === 1 ? 0 : -1}
                        aria-pressed={rateMode === 'standard'}
                        data-testid="builder-rate-standard"
                        onClick={() => setRateMode('standard')}
                        className={`min-h-[36px] min-w-0 rounded-lg border px-2 py-1 text-center text-[11px] sm:text-xs font-semibold transition-colors ${
                          rateMode === 'standard'
                            ? 'border-[#F4F6F8] bg-[#F4F6F8] text-[#0A0E12]'
                            : 'border-white/14 bg-white/5 text-[#E6EDF3] hover:bg-white/10'
                        }`}
                      >
                        Standard Rate
                      </button>
                    </div>
                  </fieldset>

                  {/* Mobile Quick Peek to Flip Straight to Live Estimate */}
                  <button
                    type="button"
                    tabIndex={activeBend === 1 ? 0 : -1}
                    onClick={() => setMobilePanel('result')}
                    className="flex min-h-[40px] w-full min-w-0 items-center justify-between gap-2 rounded-xl bg-[#F4F6F8] px-3.5 py-2 text-xs font-semibold text-[#0A0E12] lg:hidden"
                  >
                    <span className="min-w-0 truncate">
                      See Estimate: {recommendation.setupLabel} + {recommendation.monthlyLabel}
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>

                {/* Right Column: Live Estimate Readout */}
                <div
                  aria-live="polite"
                  data-testid="diagnostic-result"
                  className={`min-w-0 lg:col-span-6 lg:border-l lg:border-white/12 lg:pl-6 ${
                    mobilePanel === 'result' ? 'block' : 'hidden lg:block'
                  }`}
                >
                  <p className={`text-xs font-semibold tracking-wide ${accentLabelClass}`}>
                    02 / 05 · {recommendation.badgeLabel}
                  </p>
                  <h3 className="mt-1.5 text-lg sm:text-xl font-semibold leading-snug tracking-[-0.018em] text-[#F4F6F8]">
                    {recommendation.headline}
                  </h3>
                  <p className="mt-1.5 text-sm sm:text-[15px] leading-relaxed text-[#E6EDF3]">
                    {recommendation.summary}
                  </p>

                  {/* Live Setup + Monthly Readout */}
                  <dl className="mt-3.5 grid grid-cols-2 gap-3 rounded-xl border border-white/12 bg-[#0A0E12]/75 p-3.5">
                    <div>
                      <dt className="text-[11px] font-medium text-[#C4D0DA]">One-Time Setup</dt>
                      <dd
                        data-testid="builder-setup-total"
                        className="mt-0.5 text-lg sm:text-xl font-semibold tabular-nums text-[#F4F6F8]"
                      >
                        {recommendation.setupLabel}
                      </dd>
                    </div>
                    <div className="border-l border-white/10 pl-3">
                      <dt className="text-[11px] font-medium text-[#C4D0DA]">Ongoing Monthly</dt>
                      <dd
                        data-testid="builder-monthly-total"
                        className="mt-0.5 text-lg sm:text-xl font-semibold tabular-nums text-[#64C8F0]"
                      >
                        {recommendation.monthlyLabel}
                      </dd>
                    </div>
                  </dl>

                  {recommendation.perkNote && (
                    <p
                      data-testid="builder-perk-note"
                      className={`mt-2.5 rounded-lg border px-3 py-2 text-xs leading-relaxed ${
                        recommendation.perkApplied
                          ? 'border-[#E0633C]/45 bg-[#E0633C]/14 text-[#F2845C] font-medium'
                          : 'border-[#3AA7D6]/35 bg-[#3AA7D6]/12 text-[#64C8F0]'
                      }`}
                    >
                      {recommendation.perkNote}
                    </p>
                  )}

                  <ul className="mt-3 space-y-1.5">
                    {recommendation.includedItems.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-xs sm:text-[13px] leading-snug text-[#E6EDF3]"
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#64C8F0]" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <a
                      href="#book-call"
                      tabIndex={activeBend === 1 ? 0 : -1}
                      onClick={(e) => {
                        handleBookClick();
                        if (springScrollToHash('#book-call')) e.preventDefault();
                      }}
                      className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#F4F6F8] px-5 py-2 text-xs sm:text-sm font-semibold text-[#0A0E12] hover:bg-white transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0]"
                    >
                      <span>Discuss This Plan With Kris</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                    <span className="text-xs text-[#C4D0DA]">Free 15-min call · Zero pressure</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* STOP 03: Website + AI Bundle Comparison Matrix */}
          <div
            aria-hidden={activeBend !== 2}
            data-testid="diagnostic-stop-2"
            data-visible={activeBend === 2 ? 'true' : 'false'}
            data-phase={getCardPhase(2)}
            className={`absolute inset-x-4 sm:inset-x-6 lg:inset-x-10 bottom-25 sm:bottom-22 z-20 mx-auto max-w-5xl will-change-transform ${stopPhaseClass(2)}`}
          >
            <div className="glass-panel max-h-[calc(100dvh-13.5rem)] sm:max-h-[calc(100dvh-11.5rem)] overflow-y-auto rounded-2xl p-4 sm:p-5 lg:p-6 shadow-[0_24px_64px_rgba(0,0,0,0.55)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/12 pb-3.5">
                <div>
                  <p className="text-xs font-semibold text-[#64C8F0]">
                    03 / 05 · Website + AI Bundle Tiers
                  </p>
                  <h3 className="mt-0.5 text-lg sm:text-xl font-semibold text-[#F4F6F8]">
                    Pair a fast Southern Oregon site with Path 1 or Path 2
                  </h3>
                </div>

                {/* Founding Partner vs Standard Rate Switch */}
                <div className="flex flex-wrap items-center gap-2">
                  <InteractiveCue accent="alpine" label="Interactive · Click to compare" />
                  <div
                    role="group"
                    aria-label="Compare Founding Partner and Standard website bundle rates"
                    className="inline-grid grid-cols-2 gap-1 rounded-full border border-white/14 bg-white/5 p-1"
                  >
                    <button
                      type="button"
                      tabIndex={activeBend === 2 ? 0 : -1}
                      aria-pressed={matrixRateMode === 'founding'}
                      data-testid="matrix-rate-founding"
                      onClick={() => setMatrixRateMode('founding')}
                      className={`min-h-[30px] rounded-full px-3 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        matrixRateMode === 'founding'
                          ? 'bg-[#3AA7D6] text-[#0A0E12]'
                          : 'text-[#E6EDF3] hover:text-white'
                      }`}
                    >
                      Founding (5 Spots)
                    </button>
                    <button
                      type="button"
                      tabIndex={activeBend === 2 ? 0 : -1}
                      aria-pressed={matrixRateMode === 'standard'}
                      data-testid="matrix-rate-standard"
                      onClick={() => setMatrixRateMode('standard')}
                      className={`min-h-[30px] rounded-full px-3 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        matrixRateMode === 'standard'
                          ? 'bg-[#F4F6F8] text-[#0A0E12]'
                          : 'text-[#E6EDF3] hover:text-white'
                      }`}
                    >
                      Standard
                    </button>
                  </div>
                </div>
              </div>

              {/* 3-Column Comparison Matrix */}
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                {WEBSITE_BUNDLE_TIERS.map((tier) => {
                  const activeSetup =
                    matrixRateMode === 'founding' ? tier.foundingSetup : tier.standardSetup;
                  const borderAccent =
                    tier.accent === 'alpine'
                      ? 'border-[#3AA7D6]/45 bg-[#0A0E12]/78'
                      : tier.accent === 'copper'
                      ? 'border-[#E0633C]/40 bg-[#0A0E12]/72'
                      : 'border-white/12 bg-[#0A0E12]/70';
                  const badgeColor =
                    tier.accent === 'alpine'
                      ? 'text-[#64C8F0]'
                      : tier.accent === 'copper'
                      ? 'text-[#F2845C]'
                      : 'text-[#C4D0DA]';

                  return (
                    <article
                      key={tier.id}
                      data-testid={`matrix-${tier.id}`}
                      className={`flex flex-col justify-between rounded-xl border p-4 ${borderAccent}`}
                    >
                      <div>
                        <p className={`text-[11px] font-semibold tracking-wide ${badgeColor}`}>
                          {tier.badge}
                        </p>
                        <h4 className="mt-1 text-base font-semibold text-[#F4F6F8]">{tier.title}</h4>
                        <div className="mt-2 flex items-baseline gap-2 tabular-nums">
                          {matrixRateMode === 'founding' && (
                            <span className="text-xs text-[#C4D0DA] line-through">
                              {tier.standardSetup}
                            </span>
                          )}
                          <span className="text-xl font-semibold text-[#F4F6F8]">{activeSetup}</span>
                          <span className="text-xs font-medium text-[#64C8F0]">+ {tier.monthly}</span>
                        </div>
                        <p className="mt-2 text-xs sm:text-[13px] leading-relaxed text-[#E6EDF3]">
                          {tier.summary}
                        </p>
                      </div>

                      {tier.perkHighlight && (
                        <p className="mt-3 border-t border-white/10 pt-2.5 text-[11px] font-semibold leading-snug text-[#F2845C]">
                          {tier.perkHighlight}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          </div>

          {/* STOP 04: Real Workweek Scenarios (Dual-Tab + Interactive Before/After Flip) */}
          <article
            aria-hidden={activeBend !== 3}
            data-testid="diagnostic-stop-3"
            data-visible={activeBend === 3 ? 'true' : 'false'}
            data-phase={getCardPhase(3)}
            className={`glass-panel absolute bottom-26 sm:bottom-24 left-4 right-4 mx-auto md:mx-0 md:right-auto md:left-8 lg:left-12 z-20 w-auto max-w-xl rounded-2xl p-5 sm:p-6 shadow-[0_24px_64px_rgba(0,0,0,0.55)] will-change-transform ${stopPhaseClass(3)}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/12 pb-3">
              <p
                className={`text-xs font-semibold ${
                  activeExample.accent === 'copper' ? 'text-[#F2845C]' : 'text-[#64C8F0]'
                }`}
              >
                04 / 05 · {activeExample.pathLabel}
              </p>
            </div>

            {/* Dual-Tab Business Switcher */}
            <div
              role="tablist"
              aria-label="Switch fictional Southern Oregon business scenario"
              className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl border border-white/12 bg-white/5 p-1"
            >
              {FICTIONAL_EXAMPLES.map((ex, idx) => {
                const selected = activeExampleIdx === idx;
                return (
                  <button
                    key={ex.id}
                    type="button"
                    role="tab"
                    tabIndex={activeBend === 3 ? 0 : -1}
                    aria-selected={selected}
                    data-testid={`scenario-tab-${idx}`}
                    onClick={() => setActiveExampleIdx(idx as 0 | 1)}
                    className={`min-h-[34px] rounded-lg px-2.5 py-1 text-[11px] sm:text-xs font-semibold transition-colors ${
                      selected
                        ? 'bg-[#F4F6F8] text-[#0A0E12]'
                        : 'text-[#E6EDF3] hover:text-white'
                    }`}
                  >
                    {ex.tabLabel}
                  </button>
                );
              })}
            </div>

            <div className="mt-3.5">
              <h3 className="text-xl font-semibold tracking-[-0.018em] text-[#F4F6F8]">
                {activeExample.businessName}
              </h3>
              <p className="mt-0.5 text-xs font-medium text-[#C4D0DA]">{activeExample.town}</p>
            </div>

            {/* Interactive Before / After Flip Toggle */}
            <div className="mt-3.5 space-y-2">
              <InteractiveCue
                accent={activeExample.accent}
                label="Interactive · Click to flip Before / After"
              />
              <div
                role="group"
                aria-label={`Compare before and after for ${activeExample.businessName}`}
                className="grid grid-cols-2 gap-1.5 rounded-full border border-white/12 bg-white/5 p-1"
              >
                <button
                  type="button"
                  tabIndex={activeBend === 3 ? 0 : -1}
                  aria-pressed={scenarioPhase === 'before'}
                  data-testid="scenario-toggle-before"
                  onClick={() => setScenarioPhase('before')}
                  className={`min-h-[34px] rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    scenarioPhase === 'before'
                      ? 'bg-[#F4F6F8] text-[#0A0E12]'
                      : 'text-[#E6EDF3] hover:text-white'
                  }`}
                >
                  {activeExample.beforeLabel}
                </button>
                <button
                  type="button"
                  tabIndex={activeBend === 3 ? 0 : -1}
                  aria-pressed={scenarioPhase === 'after'}
                  data-testid="scenario-toggle-after"
                  onClick={() => setScenarioPhase('after')}
                  className={`min-h-[34px] rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    scenarioPhase === 'after'
                      ? activeExample.accent === 'copper'
                        ? 'bg-[#E0633C] text-[#0A0E12]'
                        : 'bg-[#3AA7D6] text-[#0A0E12]'
                      : 'text-[#E6EDF3] hover:text-white'
                  }`}
                >
                  {activeExample.afterLabel}
                </button>
              </div>
            </div>

            <div className="mt-3.5 rounded-xl border border-white/10 bg-[#0A0E12]/72 p-3.5">
              <p
                data-testid="scenario-narrative"
                className="text-[15px] sm:text-base leading-relaxed text-[#E6EDF3]"
              >
                {scenarioPhase === 'after' ? activeExample.after : activeExample.before}
              </p>
            </div>

            <p className="mt-3.5 border-t border-white/10 pt-3 text-xs sm:text-sm font-semibold text-[#F4F6F8]">
              Result: <span className="font-normal text-[#E6EDF3]">{activeExample.outcome}</span>
            </p>
          </article>

          {/* STOP 05: "Before You Spend a Dollar on AI" Owner Checklist */}
          <div
            aria-hidden={activeBend !== 4}
            data-testid="diagnostic-stop-4"
            data-visible={activeBend === 4 ? 'true' : 'false'}
            data-phase={getCardPhase(4)}
            className={`absolute inset-x-4 sm:inset-x-6 lg:inset-x-10 bottom-25 sm:bottom-22 z-20 mx-auto max-w-4xl will-change-transform ${stopPhaseClass(4)}`}
          >
            <div className="glass-panel max-h-[calc(100dvh-13.5rem)] sm:max-h-[calc(100dvh-11.5rem)] overflow-y-auto rounded-2xl p-5 sm:p-6 shadow-[0_24px_64px_rgba(0,0,0,0.55)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/12 pb-3">
                <div>
                  <p className="text-xs font-semibold text-[#F2845C]">
                    05 / 05 · Owner Decision Checklist
                  </p>
                  <h3 className="mt-0.5 text-xl sm:text-2xl font-semibold tracking-[-0.018em] text-[#F4F6F8]">
                    Before you spend a dollar on AI
                  </h3>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {OWNER_CHECKLIST_ITEMS.map((tile) => {
                  const isCopper = tile.accent === 'copper';
                  return (
                    <div
                      key={tile.id}
                      className="rounded-xl border border-white/12 bg-[#0A0E12]/72 p-4"
                    >
                      <div className="flex items-center gap-2">
                        <ShieldCheck
                          className={`h-4 w-4 shrink-0 ${
                            isCopper ? 'text-[#F2845C]' : 'text-[#64C8F0]'
                          }`}
                          aria-hidden="true"
                        />
                        <h4 className="text-sm sm:text-[15px] font-semibold text-[#F4F6F8]">
                          {tile.title}
                        </h4>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#E6EDF3]">
                        {tile.detail}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
                <p className="text-xs sm:text-sm text-[#E6EDF3]">
                  Ready to map your first 1–2 wins in plain English?
                </p>
                <a
                  href="#book-call"
                  tabIndex={activeBend === 4 ? 0 : -1}
                  onClick={(e) => {
                    if (springScrollToHash('#book-call')) e.preventDefault();
                  }}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#F4F6F8] px-5 py-2 text-xs sm:text-sm font-semibold text-[#0A0E12] hover:bg-white transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0]"
                >
                  <span>Book Your Free 15-Min Call</span>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Sleek Floating Bottom 5-Stop Waypoints Pill Bar */}
          <div
            data-testid="diagnostic-waypoints"
            className="pointer-events-auto absolute bottom-5 left-1/2 z-30 -translate-x-1/2 max-w-[calc(100%-0.75rem)]"
          >
            <div className="glass-panel-compact rounded-2xl sm:rounded-full px-1.5 sm:px-2.5 pt-1.5 pb-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.45)]">
              <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2">
                <InteractiveCue
                  variant="inline"
                  icon="pointer"
                  accent="alpine"
                  label="Click any stop"
                  className="px-1.5 text-[10.5px] sm:text-[11px] whitespace-nowrap"
                />
                <span className="hidden sm:inline h-3.5 w-px bg-white/15" aria-hidden="true" />
                <div
                  className="flex items-center gap-0.5 sm:gap-1"
                  role="tablist"
                  aria-label="Bottom lake bundle and decision stops"
                >
                  {DIAGNOSTIC_STOPS.map((stop, idx) => {
                    const isActive = activeBend === idx;
                    return (
                      <button
                        key={stop.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => jumpToBend(idx)}
                        className={`min-h-[32px] sm:min-h-[34px] rounded-full px-1.5 sm:px-3 py-1 text-[10px] sm:text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] ${
                          isActive
                            ? 'bg-[#F4F6F8] text-[#0A0E12] waypoint-pill-active-light'
                            : 'text-[#E6EDF3]/90 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <span className="sm:hidden">{stop.mobileLabel}</span>
                        <span className="hidden sm:inline">{stop.desktopLabel}</span>
                      </button>
                    );
                  })}
                </div>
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
  );
};
