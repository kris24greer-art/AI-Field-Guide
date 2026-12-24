import React, { useMemo, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { FICTIONAL_EXAMPLES } from '../data/fieldGuideContent';
import {
  Bottleneck,
  ConsultationInterest,
  evaluateDiagnostic,
  TeamSize,
  WebsiteStatus,
} from '../utils/diagnostic';
import { DIAGNOSTIC_STOP_WINDOWS } from '../utils/scrollMath';
import { ScrollScrubVideoSection } from './ScrollScrubVideoSection';
import { InteractiveCue } from './InteractiveCue';

interface DiagnosticSectionProps {
  onSelectRecommendation: (interest: ConsultationInterest) => void;
}

const TEAM_OPTIONS: Array<{ value: TeamSize; label: string }> = [
  { value: '1-5', label: '1–5 people' },
  { value: '6-15', label: '6–15 people' },
  { value: '16+', label: '16+ people' },
];

const BOTTLENECK_OPTIONS: Array<{ value: Bottleneck; label: string }> = [
  { value: 'admin', label: 'Team drowning in admin & quotes' },
  { value: 'leads', label: 'Losing web leads & outdated site' },
  { value: 'both', label: 'Both admin overload & lead leakage' },
];

const WEBSITE_OPTIONS: Array<{ value: WebsiteStatus; label: string }> = [
  { value: 'happy', label: 'Happy with current site' },
  { value: 'upgrade', label: 'Needs an upgrade' },
];

const DIAGNOSTIC_STOPS = [
  { id: 'fit-check', shortLabel: '01 Fit Check', desktopSuffix: '' },
  { id: 'plumbing-example', shortLabel: '02 Plumbing', desktopSuffix: ' Example' },
  { id: 'hearth-example', shortLabel: '03 Hearth & Patio', desktopSuffix: ' Example' },
] as const;

export const DiagnosticSection: React.FC<DiagnosticSectionProps> = ({
  onSelectRecommendation,
}) => {
  const [teamSize, setTeamSize] = useState<TeamSize>('1-5');
  const [bottleneck, setBottleneck] = useState<Bottleneck>('both');
  const [websiteStatus, setWebsiteStatus] = useState<WebsiteStatus>('upgrade');
  const [mobilePanel, setMobilePanel] = useState<'questions' | 'result'>('questions');
  const [plumbingMode, setPlumbingMode] = useState<'before' | 'after'>('after');
  const [hearthMode, setHearthMode] = useState<'before' | 'after'>('after');

  const recommendation = useMemo(
    () => evaluateDiagnostic({ teamSize, bottleneck, websiteStatus }),
    [teamSize, bottleneck, websiteStatus]
  );

  const plumbingExample = FICTIONAL_EXAMPLES[0];
  const hearthExample = FICTIONAL_EXAMPLES[1];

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
      posterSrc="/media/lake-lines-still.jpeg"
      videoAlt="Pacific Northwest twilight mountain lake illuminating with twin copper and alpine-blue light currents"
      revealWindows={DIAGNOSTIC_STOP_WINDOWS}
      trackHeightClass="h-[460vh] md:h-[540vh]"
    >
      {({ activeBend, jumpToBend, progressBarRef }) => (
        <div className="relative h-full w-full">
          {/* Compact Top-Left Editorial Header */}
          <div className="pointer-events-none absolute top-18 left-5 right-5 z-20 sm:top-20 sm:left-8 lg:left-12 max-w-xl">
            <p className="hero-text-shadow text-xs sm:text-[13px] font-medium tracking-wide text-[#F4F6F8]/95">
              <span>05. Quick Self-Check</span>
              <span className="mx-2 text-white/50" aria-hidden="true">
                ·
              </span>
              <span>Honest Numbers &amp; Local Examples</span>
            </p>
            <h2
              id="diagnostic-heading"
              className="hero-text-shadow mt-1 text-lg sm:text-2xl lg:text-[28px] font-semibold leading-[1.15] tracking-[-0.02em] text-[#F4F6F8]"
            >
              Which path fits your business?
            </h2>
          </div>

          {/* STOP 01: Interactive 3-Question Fit Check + Live Recommendation Card */}
          <div
            aria-hidden={activeBend !== 0}
            data-testid="diagnostic-stop-0"
            data-visible={activeBend === 0 ? 'true' : 'false'}
            className={`absolute inset-x-4 sm:inset-x-6 lg:inset-x-10 bottom-25 sm:bottom-22 z-20 mx-auto max-w-5xl transition-all duration-500 ease-out will-change-transform ${
              activeBend === 0
                ? 'pointer-events-auto opacity-100 translate-y-0'
                : 'pointer-events-none opacity-0 translate-y-3'
            }`}
          >
            <div className="glass-panel max-h-[calc(100dvh-13.5rem)] sm:max-h-[calc(100dvh-11.5rem)] overflow-y-auto overflow-x-hidden rounded-2xl p-4 sm:p-5 lg:p-6 shadow-[0_24px_64px_rgba(0,0,0,0.55)]">
              {/* Mobile Compact Switch between Questions and Result so nothing overflows 375px viewports */}
              <div className="mb-3.5 grid grid-cols-2 gap-1.5 rounded-full border border-white/12 bg-white/5 p-1 lg:hidden">
                <button
                  type="button"
                  tabIndex={activeBend === 0 ? 0 : -1}
                  aria-pressed={mobilePanel === 'questions'}
                  onClick={() => setMobilePanel('questions')}
                  className={`min-h-[34px] rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                    mobilePanel === 'questions'
                      ? 'bg-[#F4F6F8] text-[#0A0E12]'
                      : 'text-[#D8E1E8] hover:text-white'
                  }`}
                >
                  1. Your 3 Answers
                </button>
                <button
                  type="button"
                  tabIndex={activeBend === 0 ? 0 : -1}
                  aria-pressed={mobilePanel === 'result'}
                  onClick={() => setMobilePanel('result')}
                  className={`min-h-[34px] rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                    mobilePanel === 'result'
                      ? 'bg-[#F4F6F8] text-[#0A0E12]'
                      : 'text-[#D8E1E8] hover:text-white'
                  }`}
                >
                  2. Recommended Plan
                </button>
              </div>

              <div className="grid min-w-0 gap-5 lg:grid-cols-12 items-start">
                {/* Left Column: 3 Quick Questions */}
                <div
                  className={`min-w-0 space-y-4 lg:col-span-5 ${
                    mobilePanel === 'questions' ? 'block' : 'hidden lg:block'
                  }`}
                >
                  <div>
                    <InteractiveCue
                      accent="alpine"
                      label="Interactive · Click your answers below"
                    />
                  </div>
                  {/* Step 1: Team Size */}
                  <fieldset className="min-w-0">
                    <legend className="text-xs sm:text-[13px] font-semibold text-[#F4F6F8]">
                      1. How big is your team?
                    </legend>
                    <div className="mt-2 grid grid-cols-3 gap-1.5">
                      {TEAM_OPTIONS.map((opt) => {
                        const selected = teamSize === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            tabIndex={activeBend === 0 ? 0 : -1}
                            aria-pressed={selected}
                            onClick={() => setTeamSize(opt.value)}
                            className={`min-h-[38px] min-w-0 rounded-lg border px-1.5 sm:px-2 py-1.5 text-center text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] ${
                              selected
                                ? 'border-[#F4F6F8] bg-[#F4F6F8] text-[#0A0E12]'
                                : 'border-white/14 bg-white/5 text-[#D8E1E8] hover:border-white/25 hover:bg-white/10'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Step 2: Biggest Bottleneck */}
                  <fieldset className="min-w-0 border-t border-white/10 pt-3.5">
                    <legend className="text-xs sm:text-[13px] font-semibold text-[#F4F6F8]">
                      2. What is your biggest bottleneck?
                    </legend>
                    <div className="mt-2 space-y-1.5">
                      {BOTTLENECK_OPTIONS.map((opt) => {
                        const selected = bottleneck === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            tabIndex={activeBend === 0 ? 0 : -1}
                            aria-pressed={selected}
                            onClick={() => setBottleneck(opt.value)}
                            className={`flex min-h-[38px] w-full min-w-0 items-center justify-between gap-2 rounded-lg border px-3 py-1.5 text-left text-xs sm:text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] ${
                              selected
                                ? 'border-[#F4F6F8] bg-[#F4F6F8] text-[#0A0E12] font-semibold'
                                : 'border-white/14 bg-white/5 text-[#D8E1E8] hover:border-white/25 hover:bg-white/10'
                            }`}
                          >
                            <span className="min-w-0">{opt.label}</span>
                            {selected && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Step 3: Website Status */}
                  <fieldset className="min-w-0 border-t border-white/10 pt-3.5">
                    <legend className="text-xs sm:text-[13px] font-semibold text-[#F4F6F8]">
                      3. How is your current website?
                    </legend>
                    <div className="mt-2 grid grid-cols-2 gap-1.5">
                      {WEBSITE_OPTIONS.map((opt) => {
                        const selected = websiteStatus === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            tabIndex={activeBend === 0 ? 0 : -1}
                            aria-pressed={selected}
                            onClick={() => setWebsiteStatus(opt.value)}
                            className={`min-h-[38px] min-w-0 rounded-lg border px-2 sm:px-2.5 py-1.5 text-center text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] ${
                              selected
                                ? 'border-[#F4F6F8] bg-[#F4F6F8] text-[#0A0E12] font-semibold'
                                : 'border-white/14 bg-white/5 text-[#D8E1E8] hover:border-white/25 hover:bg-white/10'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Mobile Quick Peek to Flip Straight to Result */}
                  <button
                    type="button"
                    tabIndex={activeBend === 0 ? 0 : -1}
                    onClick={() => setMobilePanel('result')}
                    className="flex min-h-[42px] w-full min-w-0 items-center justify-between gap-2 rounded-xl border border-white/18 bg-[#F4F6F8] px-3.5 py-2 text-xs font-semibold text-[#0A0E12] lg:hidden"
                  >
                    <span className="min-w-0 truncate">See Your Match: {recommendation.badgeLabel}</span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>

                {/* Right Column: Live Recommendation Card */}
                <div
                  aria-live="polite"
                  data-testid="diagnostic-result"
                  className={`min-w-0 lg:col-span-7 lg:border-l lg:border-white/12 lg:pl-6 ${
                    mobilePanel === 'result' ? 'block' : 'hidden lg:block'
                  }`}
                >
                  <p className={`text-xs font-semibold tracking-wide ${accentLabelClass}`}>
                    {recommendation.badgeLabel}
                  </p>
                  <h3 className="mt-1.5 text-lg sm:text-xl lg:text-[22px] font-semibold leading-snug tracking-[-0.018em] text-[#F4F6F8]">
                    {recommendation.headline}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-[13.5px] leading-relaxed text-[#D8E1E8]">
                    {recommendation.summary}
                  </p>

                  {/* Compact Cost & Time Breakdown */}
                  <dl className="mt-3.5 grid gap-3 border-y border-white/10 py-3 sm:grid-cols-3">
                    <div>
                      <dt className="text-[11px] font-medium text-[#A3B1BD]">Setup Investment</dt>
                      <dd className="mt-0.5 text-xs sm:text-[13px] font-semibold tabular-nums text-[#F4F6F8]">
                        {recommendation.setupLabel}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-medium text-[#A3B1BD]">Ongoing Monthly</dt>
                      <dd className="mt-0.5 text-xs sm:text-[13px] font-semibold tabular-nums text-[#F4F6F8]">
                        {recommendation.monthlyLabel}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-medium text-[#A3B1BD]">Realistic Time Saved</dt>
                      <dd className="mt-0.5 text-xs sm:text-[13px] font-semibold tabular-nums text-[#64C8F0]">
                        {recommendation.weeklyHoursSaved}
                      </dd>
                    </div>
                  </dl>

                  {recommendation.perkNote && (
                    <p className="mt-2.5 text-xs leading-relaxed text-[#F2845C]">
                      {recommendation.perkNote}
                    </p>
                  )}

                  <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
                    {recommendation.includedHighlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-xs leading-relaxed text-[#F4F6F8]"
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#64C8F0]" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <a
                      href="#book-call"
                      tabIndex={activeBend === 0 ? 0 : -1}
                      onClick={handleBookClick}
                      className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#F4F6F8] px-5 py-2 text-xs sm:text-sm font-semibold text-[#0A0E12] hover:bg-white transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0]"
                    >
                      <span>Discuss This Plan With Kris</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                    <span className="text-xs text-[#A3B1BD]">
                      Free 15-min call · Zero sales pressure
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* STOP 02: Fictional Example 1 — Applegate Ridge Plumbing (Interactive Before vs. After) */}
          <article
            aria-hidden={activeBend !== 1}
            data-testid="diagnostic-stop-1"
            data-visible={activeBend === 1 ? 'true' : 'false'}
            className={`glass-panel absolute bottom-26 sm:bottom-24 left-4 right-4 mx-auto md:mx-0 md:right-auto md:left-8 lg:left-12 z-20 w-auto max-w-lg rounded-2xl p-5 sm:p-6 shadow-[0_24px_64px_rgba(0,0,0,0.55)] transition-all duration-500 ease-out will-change-transform ${
              activeBend === 1
                ? 'pointer-events-auto opacity-100 translate-y-0'
                : 'pointer-events-none opacity-0 translate-y-3'
            }`}
          >
            <div className="flex items-center justify-between gap-2 border-b border-white/12 pb-3">
              <p className="text-xs font-semibold text-[#64C8F0]">
                02 / 03 · {plumbingExample.pathLabel}
              </p>
            </div>

            <h3 className="mt-3 text-xl sm:text-2xl font-semibold tracking-[-0.018em] text-[#F4F6F8]">
              {plumbingExample.businessName}
            </h3>
            <p className="mt-1 text-xs font-medium text-[#A3B1BD]">{plumbingExample.town}</p>

            {/* Interactive Before vs. After Pill Toggle */}
            <div className="mt-4 space-y-2">
              <InteractiveCue
                accent="alpine"
                label="Interactive · Click to flip Before / After"
              />
              <div
                role="group"
                aria-label="Compare before and after for Applegate Ridge Plumbing"
                className="grid grid-cols-2 gap-1.5 rounded-full border border-white/12 bg-white/5 p-1"
              >
              <button
                type="button"
                tabIndex={activeBend === 1 ? 0 : -1}
                aria-pressed={plumbingMode === 'before'}
                data-testid="plumbing-toggle-before"
                onClick={() => setPlumbingMode('before')}
                className={`min-h-[36px] rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  plumbingMode === 'before'
                    ? 'bg-[#F4F6F8] text-[#0A0E12]'
                    : 'text-[#D8E1E8] hover:text-white'
                }`}
              >
                Before · 42-Hr Wait
              </button>
              <button
                type="button"
                tabIndex={activeBend === 1 ? 0 : -1}
                aria-pressed={plumbingMode === 'after'}
                data-testid="plumbing-toggle-after"
                onClick={() => setPlumbingMode('after')}
                className={`min-h-[36px] rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  plumbingMode === 'after'
                    ? 'bg-[#3AA7D6] text-[#0A0E12]'
                    : 'text-[#D8E1E8] hover:text-white'
                }`}
              >
                After · Instant Reply
              </button>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-white/10 bg-[#0A0E12]/70 p-4">
              <p
                className={`text-xs font-semibold ${
                  plumbingMode === 'after' ? 'text-[#64C8F0]' : 'text-[#A3B1BD]'
                }`}
              >
                {plumbingMode === 'after'
                  ? 'After · Automated Lead Capture & Operations Autopilot'
                  : 'Before · Voicemail & After-Hours Lead Leakage'}
              </p>
              <p
                data-testid="plumbing-narrative"
                className="mt-2 text-sm leading-relaxed text-[#F4F6F8]"
              >
                {plumbingMode === 'after' ? plumbingExample.after : plumbingExample.before}
              </p>
            </div>

            <p className="mt-4 border-t border-white/10 pt-3.5 text-sm font-semibold text-[#F4F6F8]">
              Result:{' '}
              <span className="font-normal text-[#D8E1E8]">{plumbingExample.outcome}</span>
            </p>
          </article>

          {/* STOP 03: Fictional Example 2 — Rogue Valley Hearth & Patio (Interactive Before vs. After) */}
          <article
            aria-hidden={activeBend !== 2}
            data-testid="diagnostic-stop-2"
            data-visible={activeBend === 2 ? 'true' : 'false'}
            className={`glass-panel absolute bottom-26 sm:bottom-24 left-4 right-4 mx-auto md:mx-0 md:left-auto md:right-8 lg:right-12 z-20 w-auto max-w-lg rounded-2xl p-5 sm:p-6 shadow-[0_24px_64px_rgba(0,0,0,0.55)] transition-all duration-500 ease-out will-change-transform ${
              activeBend === 2
                ? 'pointer-events-auto opacity-100 translate-y-0'
                : 'pointer-events-none opacity-0 translate-y-3'
            }`}
          >
            <div className="flex items-center justify-between gap-2 border-b border-white/12 pb-3">
              <p className="text-xs font-semibold text-[#F2845C]">
                03 / 03 · {hearthExample.pathLabel}
              </p>
            </div>

            <h3 className="mt-3 text-xl sm:text-2xl font-semibold tracking-[-0.018em] text-[#F4F6F8]">
              {hearthExample.businessName}
            </h3>
            <p className="mt-1 text-xs font-medium text-[#A3B1BD]">{hearthExample.town}</p>

            {/* Interactive Before vs. After Pill Toggle */}
            <div className="mt-4 space-y-2">
              <InteractiveCue
                accent="copper"
                label="Interactive · Click to flip Before / After"
              />
              <div
                role="group"
                aria-label="Compare before and after for Rogue Valley Hearth & Patio"
                className="grid grid-cols-2 gap-1.5 rounded-full border border-white/12 bg-white/5 p-1"
              >
              <button
                type="button"
                tabIndex={activeBend === 2 ? 0 : -1}
                aria-pressed={hearthMode === 'before'}
                data-testid="hearth-toggle-before"
                onClick={() => setHearthMode('before')}
                className={`min-h-[36px] rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  hearthMode === 'before'
                    ? 'bg-[#F4F6F8] text-[#0A0E12]'
                    : 'text-[#D8E1E8] hover:text-white'
                }`}
              >
                Before · Sunday Admin
              </button>
              <button
                type="button"
                tabIndex={activeBend === 2 ? 0 : -1}
                aria-pressed={hearthMode === 'after'}
                data-testid="hearth-toggle-after"
                onClick={() => setHearthMode('after')}
                className={`min-h-[36px] rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  hearthMode === 'after'
                    ? 'bg-[#E0633C] text-[#0A0E12]'
                    : 'text-[#D8E1E8] hover:text-white'
                }`}
              >
                After · 5-Min Proposals
              </button>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-white/10 bg-[#0A0E12]/70 p-4">
              <p
                className={`text-xs font-semibold ${
                  hearthMode === 'after' ? 'text-[#F2845C]' : 'text-[#A3B1BD]'
                }`}
              >
                {hearthMode === 'after'
                  ? 'After · 1-Week Launch Sprint & Monthly Advisory'
                  : 'Before · Weekend Estimating Backlog'}
              </p>
              <p
                data-testid="hearth-narrative"
                className="mt-2 text-sm leading-relaxed text-[#F4F6F8]"
              >
                {hearthMode === 'after' ? hearthExample.after : hearthExample.before}
              </p>
            </div>

            <p className="mt-4 border-t border-white/10 pt-3.5 text-sm font-semibold text-[#F4F6F8]">
              Result:{' '}
              <span className="font-normal text-[#D8E1E8]">{hearthExample.outcome}</span>
            </p>
          </article>

          {/* Sleek Floating Bottom Waypoints Pill Bar */}
          <div
            data-testid="diagnostic-waypoints"
            className="pointer-events-auto absolute bottom-5 left-1/2 z-30 -translate-x-1/2 max-w-[calc(100%-1rem)]"
          >
            <div className="glass-panel-compact rounded-2xl sm:rounded-full px-2 sm:px-2.5 pt-1.5 pb-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.45)]">
              <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2">
                <InteractiveCue
                  variant="inline"
                  icon="pointer"
                  accent="alpine"
                  label="Click any stop below"
                  className="px-1.5 text-[10.5px] sm:text-[11px] whitespace-nowrap"
                />
                <span className="hidden sm:inline h-3.5 w-px bg-white/15" aria-hidden="true" />
                <div
                  className="flex items-center gap-1 sm:gap-1.5"
                  role="tablist"
                  aria-label="Diagnostic and local example stops"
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
                        className={`min-h-[34px] rounded-full px-2.5 sm:px-3.5 py-1 text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] ${
                          isActive
                            ? 'bg-[#F4F6F8] text-[#0A0E12]'
                            : 'text-[#E4EBF0]/85 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <span>{stop.shortLabel}</span>
                        {stop.desktopSuffix && (
                          <span className="hidden sm:inline">{stop.desktopSuffix}</span>
                        )}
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
      )}
    </ScrollScrubVideoSection>
  );
};
