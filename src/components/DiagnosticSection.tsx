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
import { TourCardPauseButton } from './GuidedTourUI';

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
  { id: 'bundle-intro', mobileLabel: '01 Intro', desktopLabel: '01 Bundles' },
  { id: 'bundle-builder', mobileLabel: '02 Build', desktopLabel: '02 Builder' },
  { id: 'website-bundles', mobileLabel: '03 Tiers', desktopLabel: '03 Tiers' },
  { id: 'scenarios', mobileLabel: '04 Cases', desktopLabel: '04 Examples' },
  { id: 'checklist', mobileLabel: '05 Check', desktopLabel: '05 Checklist' },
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
      : 'text-[#F4F7FA]';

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
      trackHeightClass="h-[500vh] md:h-[700vh]"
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
          <div className="relative flex h-full w-full flex-col justify-between pt-[60px] pb-3 sm:pt-[70px] sm:pb-4">
            {/* Compact Top-Left Editorial Header */}
            <div
              data-testid="diagnostic-header"
              className="pointer-events-none shrink-0 px-4 sm:px-8 lg:px-12 max-w-xl"
            >
              <p className="eyebrow-glass-pill rounded-2xl sm:rounded-full flex-col items-start gap-0.5 sm:flex-row sm:items-center sm:gap-1.5 text-[11.5px] sm:text-xs font-medium tracking-wide text-[#F4F7FA]">
                <span>Lake Fit-Check</span>
                <span className="hidden sm:inline text-[#BCCAD8]" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#DCE5EE]">Bundles, Website Tiers &amp; Decision Guide</span>
              </p>
              <h2
                id="diagnostic-heading"
                className="hero-text-shadow mt-1 sm:mt-1.5 text-base sm:text-2xl font-semibold leading-[1.12] tracking-[-0.02em] text-[#F4F7FA]"
              >
                Build your exact AI &amp; website plan.
              </h2>
            </div>

            {/* Middle Stage: All 5 stop cards bounded strictly between header and bottom dock */}
            <div className="relative min-h-0 flex-1 my-2 sm:my-3">
            {/* STOP 01: Catchy Website + AI Bundle Intro Card */}
            <div
              aria-hidden={activeBend !== 0}
              data-testid="diagnostic-stop-0"
              data-visible={activeBend === 0 ? 'true' : 'false'}
              data-phase={getCardPhase(0)}
              className={`absolute inset-x-4 sm:inset-x-8 lg:inset-x-12 inset-y-0 z-20 flex items-center will-change-transform ${stopPhaseClass(0)}`}
            >
              <article className="glass-panel max-h-full overflow-y-auto w-full max-w-2xl rounded-2xl p-4 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs sm:text-[13px] font-semibold tracking-wide text-[#64C8F0]">
                    Where Both Currents Meet · Website + AI Bundles
                  </p>
                  <TourCardPauseButton tabIndex={activeBend === 0 ? 0 : -1} />
                </div>
                <h3 className="mt-1.5 text-xl sm:text-[28px] font-semibold leading-[1.14] tracking-[-0.022em] text-[#F4F7FA]">
                  One Partner. Website + AI Built to Work Together.
                </h3>
                <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-[#DCE5EE]">
                  Already love your website? Run either AI path standalone. Ready to upgrade your
                  site too? Bundle it with Path 1 or Path 2 to unlock Founding Partner rates and
                  $250 off Team Training.
                </p>

                {/* 3 Crisp Highlight Chips */}
                <div className="mt-4 grid gap-2 sm:grid-cols-3">
                  {BUNDLE_INTRO_HIGHLIGHTS.map((chip) => (
                    <div
                      key={chip.label}
                      className={`rounded-xl border backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] px-3.5 py-2.5 bg-[#0C1116]/66 ${
                        chip.accent === 'copper' ? 'border-[#E0633C]/38' : 'border-[#3AA7D6]/38'
                      }`}
                    >
                      <p
                        className={`text-base sm:text-lg font-semibold tabular-nums ${
                          chip.accent === 'copper' ? 'text-[#F2845C]' : 'text-[#64C8F0]'
                        }`}
                      >
                        {chip.value}
                      </p>
                      <p className="mt-0.5 text-xs leading-snug text-[#DCE5EE]">{chip.label}</p>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  tabIndex={activeBend === 0 ? 0 : -1}
                  data-testid="bundle-intro-next"
                  onClick={() => jumpToBend(1)}
                  className="apple-glass-pill mt-4 inline-flex min-h-[36px] items-center gap-2 rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold text-[#F4F7FA] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0]"
                >
                  <span>Keep scrolling or click a stop below to build your plan</span>
                  <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              </article>
            </div>

            {/* STOP 02: Interactive Multi-Select Bundle & Fit Builder */}
            <div
              aria-hidden={activeBend !== 1}
              data-testid="diagnostic-stop-1"
              data-visible={activeBend === 1 ? 'true' : 'false'}
              data-phase={getCardPhase(1)}
              className={`absolute inset-x-4 sm:inset-x-6 lg:inset-x-10 inset-y-0 z-20 mx-auto flex max-w-5xl items-center will-change-transform ${stopPhaseClass(1)}`}
            >
              <div
                data-testid="bundle-builder-card"
                className="glass-panel max-h-full w-full overflow-y-auto overflow-x-hidden rounded-2xl p-3.5 sm:p-4 lg:px-5 lg:py-4"
              >
                <div className="mb-2 flex items-center justify-end empty:hidden">
                  <TourCardPauseButton tabIndex={activeBend === 1 ? 0 : -1} />
                </div>
                {/* Mobile 2-Tab Switch so Stop 02 fits 375px-390px cleanly */}
                <div className="apple-glass-track mb-2.5 grid grid-cols-2 gap-1 rounded-full p-1 lg:hidden">
                  <button
                    type="button"
                    tabIndex={activeBend === 1 ? 0 : -1}
                    aria-pressed={mobilePanel === 'controls'}
                    onClick={() => setMobilePanel('controls')}
                    className={`apple-bubble-btn min-h-[32px] rounded-full border px-2.5 py-1 text-xs font-semibold ${
                      mobilePanel === 'controls'
                        ? 'border-white/40 bg-[#F4F7FA] text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]'
                        : 'border-transparent text-[#DCE5EE] hover:border-white/28 hover:bg-white/16 hover:text-white'
                    }`}
                  >
                    1. Build Plan
                  </button>
                  <button
                    type="button"
                    tabIndex={activeBend === 1 ? 0 : -1}
                    aria-pressed={mobilePanel === 'result'}
                    onClick={() => setMobilePanel('result')}
                    className={`apple-bubble-btn min-h-[32px] rounded-full border px-2.5 py-1 text-xs font-semibold ${
                      mobilePanel === 'result'
                        ? 'border-white/40 bg-[#F4F7FA] text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]'
                        : 'border-transparent text-[#DCE5EE] hover:border-white/28 hover:bg-white/16 hover:text-white'
                    }`}
                  >
                    2. Live Estimate
                  </button>
                </div>

                <div className="grid min-w-0 gap-4 lg:gap-5 lg:grid-cols-12 items-start">
                  {/* Left Column: Multi-Select Builder Controls */}
                  <div
                    className={`min-w-0 space-y-2.5 lg:col-span-6 ${
                      mobilePanel === 'controls' ? 'block' : 'hidden lg:block'
                    }`}
                  >
                    {/* Step 1: Team Size */}
                    <fieldset className="min-w-0">
                      <legend className="text-xs font-semibold text-[#F4F7FA]">
                        1. Team Size
                      </legend>
                      <div className="apple-glass-track mt-1 grid grid-cols-3 gap-1 rounded-full p-1">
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
                              className={`apple-bubble-btn min-h-[32px] min-w-0 rounded-full border px-2 py-1 text-center text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] ${
                                selected
                                  ? 'border-white/40 bg-[#F4F7FA] text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]'
                                  : 'border-transparent text-[#DCE5EE] hover:border-white/28 hover:bg-white/16 hover:text-white'
                              }`}
                            >
                              {opt.label} people
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    {/* Step 2: Multi-Select Feature Toggles */}
                    <fieldset className="min-w-0 border-t border-white/12 pt-2.5">
                      <legend className="text-xs font-semibold text-[#F4F7FA]">
                        2. Toggle Any Combination
                      </legend>
                      <div className="mt-1.5 space-y-1.5">
                        <button
                          type="button"
                          tabIndex={activeBend === 1 ? 0 : -1}
                          aria-pressed={includePath1}
                          data-testid="builder-toggle-path1"
                          onClick={() => setIncludePath1((v) => !v)}
                          className={`apple-bubble-btn flex min-h-[36px] w-full min-w-0 items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-left text-xs font-semibold backdrop-blur-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2845C] ${
                            includePath1
                              ? 'border-[#F2845C]/80 bg-[#E0633C]/26 text-[#F4F7FA] shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]'
                              : 'border-white/18 bg-[#0C1116]/66 text-[#DCE5EE] hover:border-white/28 hover:bg-white/16 hover:text-white'
                          }`}
                        >
                          <span className="min-w-0">Path 1: AI Team Training &amp; Advisory</span>
                          <span
                            className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                              includePath1
                                ? 'border-[#F2845C] bg-[#E0633C] text-[#0A0E12]'
                                : 'border-white/28'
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
                          className={`apple-bubble-btn flex min-h-[36px] w-full min-w-0 items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-left text-xs font-semibold backdrop-blur-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] ${
                            includePath2
                              ? 'border-[#64C8F0]/80 bg-[#3AA7D6]/26 text-[#F4F7FA] shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]'
                              : 'border-white/18 bg-[#0C1116]/66 text-[#DCE5EE] hover:border-white/28 hover:bg-white/16 hover:text-white'
                          }`}
                        >
                          <span className="min-w-0">Path 2: Operations Autopilot &amp; Automation</span>
                          <span
                            className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                              includePath2
                                ? 'border-[#64C8F0] bg-[#3AA7D6] text-[#0A0E12]'
                                : 'border-white/28'
                            }`}
                            aria-hidden="true"
                          >
                            {includePath2 && <Check className="h-3 w-3" />}
                          </span>
                        </button>

                        <div
                          className={`rounded-xl border p-1.5 backdrop-blur-md transition-colors ${
                            includeWebsite
                              ? 'border-white/28 bg-[#0C1116]/66 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]'
                              : 'border-white/18 bg-[#0C1116]/66'
                          }`}
                        >
                          <button
                            type="button"
                            tabIndex={activeBend === 1 ? 0 : -1}
                            aria-pressed={includeWebsite}
                            data-testid="builder-toggle-website"
                            onClick={() => setIncludeWebsite((v) => !v)}
                            className="apple-bubble-btn flex min-h-[30px] w-full min-w-0 items-center justify-between gap-2 rounded-lg px-2 text-left text-xs font-semibold text-[#F4F7FA] hover:bg-white/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0]"
                          >
                            <span className="min-w-0">New Local Website (Tier 1 / 2 / 3)</span>
                            <span
                              className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                                includeWebsite
                                  ? 'border-[#F4F7FA] bg-[#F4F7FA] text-[#0A0E12]'
                                  : 'border-white/28'
                              }`}
                              aria-hidden="true"
                            >
                              {includeWebsite && <Check className="h-3 w-3" />}
                            </span>
                          </button>

                          {includeWebsite && (
                            <div
                              className="apple-glass-track mt-1.5 grid grid-cols-3 gap-1 rounded-full p-1"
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
                                    className={`apple-bubble-btn min-h-[28px] rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                                      active
                                        ? 'border-[#64C8F0]/80 bg-[#3AA7D6] text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]'
                                        : 'border-transparent text-[#DCE5EE] hover:border-white/28 hover:bg-white/16 hover:text-white'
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
                    <fieldset className="min-w-0 border-t border-white/12 pt-2.5">
                      <legend className="text-xs font-semibold text-[#F4F7FA]">
                        3. Rate Mode
                      </legend>
                      <div className="apple-glass-track mt-1 grid grid-cols-2 gap-1 rounded-full p-1">
                        <button
                          type="button"
                          tabIndex={activeBend === 1 ? 0 : -1}
                          aria-pressed={rateMode === 'founding'}
                          data-testid="builder-rate-founding"
                          onClick={() => setRateMode('founding')}
                          className={`apple-bubble-btn min-h-[32px] min-w-0 rounded-full border px-2 py-1 text-center text-[11px] sm:text-xs font-semibold whitespace-nowrap ${
                            rateMode === 'founding'
                              ? 'border-[#64C8F0]/80 bg-[#3AA7D6] text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]'
                              : 'border-transparent text-[#DCE5EE] hover:border-white/28 hover:bg-white/16 hover:text-white'
                          }`}
                        >
                          <span className="sm:hidden">Founding (5 Spots)</span>
                          <span className="hidden sm:inline">Founding Partner · 5 Spots</span>
                        </button>
                        <button
                          type="button"
                          tabIndex={activeBend === 1 ? 0 : -1}
                          aria-pressed={rateMode === 'standard'}
                          data-testid="builder-rate-standard"
                          onClick={() => setRateMode('standard')}
                          className={`apple-bubble-btn min-h-[32px] min-w-0 rounded-full border px-2 py-1 text-center text-[11px] sm:text-xs font-semibold whitespace-nowrap ${
                            rateMode === 'standard'
                              ? 'border-white/40 bg-[#F4F7FA] text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]'
                              : 'border-transparent text-[#DCE5EE] hover:border-white/28 hover:bg-white/16 hover:text-white'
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
                      className="apple-bubble-btn flex min-h-[38px] w-full min-w-0 items-center justify-between gap-2 rounded-full bg-[#F4F7FA] px-4 py-2 text-xs font-semibold text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] lg:hidden"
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
                    className={`min-w-0 lg:col-span-6 lg:border-l lg:border-white/14 lg:pl-5 ${
                      mobilePanel === 'result' ? 'block' : 'hidden lg:block'
                    }`}
                  >
                    <p className={`text-xs font-semibold tracking-wide ${accentLabelClass}`}>
                      02 / 05 · {recommendation.badgeLabel}
                    </p>
                    <h3 className="mt-1 text-base sm:text-lg font-semibold leading-snug tracking-[-0.018em] text-[#F4F7FA]">
                      {recommendation.headline}
                    </h3>
                    <p className="mt-1 text-xs sm:text-[13.5px] leading-relaxed text-[#DCE5EE]">
                      {recommendation.summary}
                    </p>

                    {/* Live Setup + Monthly Readout */}
                    <dl className="mt-2.5 grid grid-cols-2 gap-3 rounded-xl border border-white/18 bg-[#0C1116]/66 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] px-3.5 py-2.5">
                      <div>
                        <dt className="text-[11px] font-medium text-[#C4D2DF]">One-Time Setup</dt>
                        <dd
                          data-testid="builder-setup-total"
                          className="mt-0.5 text-lg font-semibold tabular-nums text-[#F4F7FA]"
                        >
                          {recommendation.setupLabel}
                        </dd>
                      </div>
                      <div className="border-l border-white/14 pl-3">
                        <dt className="text-[11px] font-medium text-[#C4D2DF]">Ongoing Monthly</dt>
                        <dd
                          data-testid="builder-monthly-total"
                          className="mt-0.5 text-lg font-semibold tabular-nums text-[#64C8F0]"
                        >
                          {recommendation.monthlyLabel}
                        </dd>
                      </div>
                    </dl>
                    <p className="mt-2 text-[11px] leading-relaxed text-[#C4D2DF]">
                      KCG service fees only (system setup, workflow programming, training &amp;
                      monthly advisory). Your business AI software license ($20–$200/mo) is billed
                      separately and directly by your AI provider (Google, OpenAI, Anthropic, or
                      Microsoft).
                    </p>

                    {recommendation.perkNote && (
                      <p
                        data-testid="builder-perk-note"
                        className={`mt-2 rounded-xl border px-2.5 py-1.5 text-[11.5px] leading-snug backdrop-blur-md ${
                          recommendation.perkApplied
                            ? 'border-[#E0633C]/45 bg-[#E0633C]/16 text-[#F2845C] font-medium'
                            : 'border-[#3AA7D6]/38 bg-[#3AA7D6]/14 text-[#64C8F0]'
                        }`}
                      >
                        {recommendation.perkNote}
                      </p>
                    )}

                    <ul className="mt-2.5 space-y-1">
                      {recommendation.includedItems.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-xs leading-snug text-[#DCE5EE]"
                        >
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#64C8F0]" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <a
                        href="#book-call"
                        tabIndex={activeBend === 1 ? 0 : -1}
                        onClick={(e) => {
                          handleBookClick();
                          if (springScrollToHash('#book-call')) e.preventDefault();
                        }}
                        className="apple-bubble-btn inline-flex min-h-[38px] items-center justify-center gap-2 rounded-full bg-[#F4F7FA] px-4 py-1.5 text-xs sm:text-sm font-semibold text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_8px_20px_rgba(0,0,0,0.3)] hover:bg-white whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0]"
                      >
                        <span>Discuss This Plan With Kris</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                      <span className="text-xs text-[#C4D2DF]">Free 15-min call · Zero pressure</span>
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
              className={`absolute inset-x-4 sm:inset-x-6 lg:inset-x-10 inset-y-0 z-20 mx-auto flex max-w-5xl items-center will-change-transform ${stopPhaseClass(2)}`}
            >
              <div className="glass-panel max-h-full w-full overflow-y-auto rounded-2xl p-3 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 border-b border-white/14 pb-2.5 sm:pb-3">
                  <div>
                    <p className="text-xs font-semibold text-[#64C8F0]">
                      03 / 05 · Website + AI Bundle Tiers
                    </p>
                    <h3 className="mt-0.5 text-base sm:text-xl font-semibold text-[#F4F7FA]">
                      Pair a fast Southern Oregon site with Path 1 or Path 2
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <TourCardPauseButton tabIndex={activeBend === 2 ? 0 : -1} />
                    {/* Founding Partner vs Standard Rate Switch */}
                    <div
                      role="group"
                      aria-label="Compare Founding Partner and Standard website bundle rates"
                      className="apple-glass-track inline-grid grid-cols-2 gap-1 rounded-full p-1"
                    >
                      <button
                        type="button"
                        tabIndex={activeBend === 2 ? 0 : -1}
                        aria-pressed={matrixRateMode === 'founding'}
                        data-testid="matrix-rate-founding"
                        onClick={() => setMatrixRateMode('founding')}
                        className={`apple-bubble-btn min-h-[30px] rounded-full border px-3 py-1 text-[11px] font-semibold whitespace-nowrap ${
                          matrixRateMode === 'founding'
                            ? 'border-[#64C8F0]/80 bg-[#3AA7D6] text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]'
                            : 'border-transparent text-[#DCE5EE] hover:border-white/28 hover:bg-white/16 hover:text-white'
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
                        className={`apple-bubble-btn min-h-[30px] rounded-full border px-3 py-1 text-[11px] font-semibold whitespace-nowrap ${
                          matrixRateMode === 'standard'
                            ? 'border-white/40 bg-[#F4F7FA] text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]'
                            : 'border-transparent text-[#DCE5EE] hover:border-white/28 hover:bg-white/16 hover:text-white'
                        }`}
                      >
                        Standard
                      </button>
                    </div>
                  </div>
                </div>

                {/* 3-Column Comparison Matrix */}
                <div className="mt-2.5 sm:mt-3.5 grid gap-2 sm:gap-3 md:grid-cols-3">
                  {WEBSITE_BUNDLE_TIERS.map((tier) => {
                    const activeSetup =
                      matrixRateMode === 'founding' ? tier.foundingSetup : tier.standardSetup;
                    const borderAccent =
                      tier.accent === 'alpine'
                        ? 'border-[#3AA7D6]/45 bg-[#0C1116]/66 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]'
                        : tier.accent === 'copper'
                        ? 'border-[#E0633C]/40 bg-[#0C1116]/66 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]'
                        : 'border-white/18 bg-[#0C1116]/66 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]';
                    const badgeColor =
                      tier.accent === 'alpine'
                        ? 'text-[#64C8F0]'
                        : tier.accent === 'copper'
                        ? 'text-[#F2845C]'
                        : 'text-[#C4D2DF]';

                    return (
                      <article
                        key={tier.id}
                        data-testid={`matrix-${tier.id}`}
                        className={`flex flex-col justify-between rounded-xl border p-2.5 sm:p-3.5 ${borderAccent}`}
                      >
                        <div>
                          <p className={`text-[11px] font-semibold tracking-wide ${badgeColor}`}>
                            {tier.badge}
                          </p>
                          <h4 className="mt-1 text-base font-semibold text-[#F4F7FA]">{tier.title}</h4>
                          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 tabular-nums">
                            {matrixRateMode === 'founding' && (
                              <span className="whitespace-nowrap text-xs text-[#BCCAD8] line-through">
                                {tier.standardSetup}
                              </span>
                            )}
                            <span className="whitespace-nowrap text-xl font-semibold text-[#F4F7FA]">{activeSetup}</span>
                            <span className="whitespace-nowrap text-xs font-medium text-[#64C8F0]">+ {tier.monthly}</span>
                          </div>
                          <p className="mt-2 text-xs sm:text-[13px] leading-relaxed text-[#DCE5EE]">
                            {tier.summary}
                          </p>
                        </div>

                        {tier.perkHighlight && (
                          <p className="mt-2.5 border-t border-white/12 pt-2 text-[11px] font-semibold leading-snug text-[#F2845C]">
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
            <div
              aria-hidden={activeBend !== 3}
              data-testid="diagnostic-stop-3"
              data-visible={activeBend === 3 ? 'true' : 'false'}
              data-phase={getCardPhase(3)}
              className={`absolute inset-x-4 sm:inset-x-8 lg:inset-x-12 inset-y-0 z-20 flex items-center will-change-transform ${stopPhaseClass(3)}`}
            >
              <article className="glass-panel max-h-full overflow-y-auto w-full max-w-xl rounded-2xl p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/14 pb-2.5">
                  <p
                    className={`text-xs font-semibold ${
                      activeExample.accent === 'copper' ? 'text-[#F2845C]' : 'text-[#64C8F0]'
                    }`}
                  >
                    04 / 05 · {activeExample.pathLabel}
                  </p>
                  <TourCardPauseButton tabIndex={activeBend === 3 ? 0 : -1} />
                </div>

                {/* Dual-Tab Business Switcher */}
                <div
                  role="tablist"
                  aria-label="Switch fictional Southern Oregon business scenario"
                  className="apple-glass-track mt-2.5 grid grid-cols-2 gap-1 rounded-full p-1"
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
                        className={`apple-bubble-btn min-h-[32px] rounded-full border px-2.5 py-1 text-[11px] sm:text-xs font-semibold ${
                          selected
                            ? 'border-white/40 bg-[#F4F7FA] text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]'
                            : 'border-transparent text-[#DCE5EE] hover:border-white/28 hover:bg-white/16 hover:text-white'
                        }`}
                      >
                        {ex.tabLabel}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3">
                  <h3 className="text-lg sm:text-xl font-semibold tracking-[-0.018em] text-[#F4F7FA]">
                    {activeExample.businessName}
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-[#C4D2DF]">{activeExample.town}</p>
                </div>

                {/* Interactive Before / After Flip Toggle */}
                <div className="mt-3">
                  <div
                    role="group"
                    aria-label={`Compare before and after for ${activeExample.businessName}`}
                    className="apple-glass-track grid grid-cols-2 gap-1 rounded-full p-1"
                  >
                    <button
                      type="button"
                      tabIndex={activeBend === 3 ? 0 : -1}
                      aria-pressed={scenarioPhase === 'before'}
                      data-testid="scenario-toggle-before"
                      onClick={() => setScenarioPhase('before')}
                      className={`apple-bubble-btn min-h-[32px] rounded-full border px-3 py-1 text-xs font-semibold ${
                        scenarioPhase === 'before'
                          ? 'border-white/40 bg-[#F4F7FA] text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]'
                          : 'border-transparent text-[#DCE5EE] hover:border-white/28 hover:bg-white/16 hover:text-white'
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
                      className={`apple-bubble-btn min-h-[32px] rounded-full border px-3 py-1 text-xs font-semibold ${
                        scenarioPhase === 'after'
                          ? activeExample.accent === 'copper'
                            ? 'border-[#F2845C]/80 bg-[#E0633C] text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]'
                            : 'border-[#64C8F0]/80 bg-[#3AA7D6] text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]'
                          : 'border-transparent text-[#DCE5EE] hover:border-white/28 hover:bg-white/16 hover:text-white'
                      }`}
                    >
                      {activeExample.afterLabel}
                    </button>
                  </div>
                </div>

                <div className="mt-3 rounded-xl border border-white/18 bg-[#0C1116]/66 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] p-3">
                  <p
                    data-testid="scenario-narrative"
                    className="text-sm sm:text-[15px] leading-relaxed text-[#DCE5EE]"
                  >
                    {scenarioPhase === 'after' ? activeExample.after : activeExample.before}
                  </p>
                </div>

                <p className="mt-3 border-t border-white/12 pt-2.5 text-xs sm:text-sm font-semibold text-[#F4F7FA]">
                  Result: <span className="font-normal text-[#DCE5EE]">{activeExample.outcome}</span>
                </p>
              </article>
            </div>

            {/* STOP 05: "Before You Spend a Dollar on AI" Owner Checklist */}
            <div
              aria-hidden={activeBend !== 4}
              data-testid="diagnostic-stop-4"
              data-visible={activeBend === 4 ? 'true' : 'false'}
              data-phase={getCardPhase(4)}
              className={`absolute inset-x-4 sm:inset-x-6 lg:inset-x-10 inset-y-0 z-20 mx-auto flex max-w-4xl items-center will-change-transform ${stopPhaseClass(4)}`}
            >
              <div className="glass-panel max-h-full w-full overflow-y-auto rounded-2xl p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/14 pb-2.5">
                  <div>
                    <p className="text-xs font-semibold text-[#F2845C]">
                      05 / 05 · Owner Decision Checklist
                    </p>
                    <h3 className="mt-0.5 text-lg sm:text-xl font-semibold tracking-[-0.018em] text-[#F4F7FA]">
                      Before you spend a dollar on AI
                    </h3>
                  </div>
                  <TourCardPauseButton tabIndex={activeBend === 4 ? 0 : -1} />
                </div>

                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {OWNER_CHECKLIST_ITEMS.map((tile) => {
                    const isCopper = tile.accent === 'copper';
                    return (
                      <div
                        key={tile.id}
                        className="rounded-xl border border-white/18 bg-[#0C1116]/66 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] p-3.5"
                      >
                        <div className="flex items-center gap-2">
                          <ShieldCheck
                            className={`h-4 w-4 shrink-0 ${
                              isCopper ? 'text-[#F2845C]' : 'text-[#64C8F0]'
                            }`}
                            aria-hidden="true"
                          />
                          <h4 className="text-sm font-semibold text-[#F4F7FA]">
                            {tile.title}
                          </h4>
                        </div>
                        <p className="mt-1 text-xs sm:text-[13.5px] leading-relaxed text-[#DCE5EE]">
                          {tile.detail}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 pt-1">
                  <p className="text-xs sm:text-sm text-[#DCE5EE]">
                    Ready to map your first 1–2 wins in plain English?
                  </p>
                  <a
                    href="#book-call"
                    tabIndex={activeBend === 4 ? 0 : -1}
                    onClick={(e) => {
                      if (springScrollToHash('#book-call')) e.preventDefault();
                    }}
                    className="apple-bubble-btn inline-flex min-h-[40px] items-center justify-center gap-2 rounded-full bg-[#F4F7FA] px-5 py-2 text-xs sm:text-sm font-semibold text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_8px_22px_rgba(0,0,0,0.3)] hover:bg-white whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0]"
                  >
                    <span>Book Your Free 15-Min Call</span>
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>

            </div>

            {/* Sleek Floating Bottom 5-Stop Waypoints Pill Bar */}
            <div
              data-testid="diagnostic-waypoints"
              className="pointer-events-auto shrink-0 flex justify-center px-2"
            >
              <div className="apple-glass-track max-w-full rounded-full px-1.5 sm:px-2.5 pt-1.5 pb-1.5">
                <div
                  className="flex items-center gap-0.5 sm:gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
                          aria-label={stop.desktopLabel}
                          onClick={(e) => {
                            const prefersReduced =
                              typeof window !== 'undefined' &&
                              window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
                            e.currentTarget.scrollIntoView({
                              behavior: prefersReduced ? 'auto' : 'smooth',
                              inline: 'center',
                              block: 'nearest',
                            });
                            jumpToBend(idx);
                          }}
                          className={`apple-bubble-btn min-h-[34px] rounded-full border px-2 sm:px-3 py-1 text-[11px] sm:text-xs font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] ${
                            isActive
                              ? 'border-white/40 bg-[#F4F7FA] text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] waypoint-pill-active-light'
                              : 'border-transparent text-[#DCE5EE] hover:border-white/28 hover:bg-white/16 hover:text-white'
                          }`}
                        >
                          <span className="sm:hidden">{stop.mobileLabel}</span>
                          <span className="hidden sm:inline">{stop.desktopLabel}</span>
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
  );
};
