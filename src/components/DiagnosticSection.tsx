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

interface DiagnosticSectionProps {
  onSelectRecommendation: (interest: ConsultationInterest) => void;
}

const TEAM_OPTIONS: Array<{ value: TeamSize; label: string; hint: string }> = [
  { value: '1-5', label: '1–5 people', hint: 'Owner-operator & small crew' },
  { value: '6-15', label: '6–15 people', hint: 'Office staff + field leads' },
  { value: '16+', label: '16+ people', hint: 'Multi-department team' },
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

export const DiagnosticSection: React.FC<DiagnosticSectionProps> = ({
  onSelectRecommendation,
}) => {
  const [teamSize, setTeamSize] = useState<TeamSize>('1-5');
  const [bottleneck, setBottleneck] = useState<Bottleneck>('both');
  const [websiteStatus, setWebsiteStatus] = useState<WebsiteStatus>('upgrade');

  const recommendation = useMemo(
    () => evaluateDiagnostic({ teamSize, bottleneck, websiteStatus }),
    [teamSize, bottleneck, websiteStatus]
  );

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
    <section
      id="find-your-fit"
      aria-labelledby="diagnostic-heading"
      className="relative scroll-mt-20 overflow-hidden border-t border-white/10 bg-[#0A0E12] py-20 sm:py-28"
    >
      {/* Subtle dimmed lake-lines-still atmospheric backdrop */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <img
          src="/media/lake-lines-still.jpeg"
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center opacity-22"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A0E12] via-[#0A0E12]/82 to-[#0A0E12]" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl">
          <p className="text-[13px] font-medium tracking-wide text-[#A3B1BD]">
            05. Quick Self-Check · Honest Numbers
          </p>
          <h2
            id="diagnostic-heading"
            className="mt-3 text-[clamp(1.85rem,3.6vw,2.75rem)] font-semibold leading-[1.12] tracking-[-0.02em] text-[#F4F6F8]"
          >
            Which path fits your business?
          </h2>
          <p className="mt-3 text-[15px] sm:text-base leading-relaxed text-[#A3B1BD]">
            Answer three quick questions to see the recommended path, exact setup and monthly cost,
            and a realistic estimate of hours back each week.
          </p>
        </div>

        {/* Interactive 3-Step Selector + Instant Recommendation */}
        <div className="mt-10 grid gap-6 lg:grid-cols-12 items-stretch">
          {/* Left: 3-Step Controls */}
          <div className="glass-panel rounded-2xl p-6 sm:p-8 lg:col-span-5 flex flex-col justify-between space-y-7">
            {/* Step 1: Team Size */}
            <fieldset>
              <legend className="text-sm font-semibold text-[#F4F6F8]">
                1. How big is your team?
              </legend>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {TEAM_OPTIONS.map((opt) => {
                  const selected = teamSize === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setTeamSize(opt.value)}
                      className={`min-h-[46px] rounded-xl border px-3 py-2.5 text-center text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] ${
                        selected
                          ? 'border-[#F4F6F8] bg-[#F4F6F8] text-[#0A0E12]'
                          : 'border-white/12 bg-white/4 text-[#D2DCE4] hover:border-white/25 hover:bg-white/8'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-[#A3B1BD]">
                {TEAM_OPTIONS.find((o) => o.value === teamSize)?.hint}
              </p>
            </fieldset>

            {/* Step 2: Biggest Bottleneck */}
            <fieldset className="border-t border-white/10 pt-6">
              <legend className="text-sm font-semibold text-[#F4F6F8]">
                2. What is your biggest bottleneck right now?
              </legend>
              <div className="mt-3 space-y-2">
                {BOTTLENECK_OPTIONS.map((opt) => {
                  const selected = bottleneck === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setBottleneck(opt.value)}
                      className={`flex min-h-[46px] w-full items-center justify-between rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] ${
                        selected
                          ? 'border-[#F4F6F8] bg-[#F4F6F8] text-[#0A0E12] font-semibold'
                          : 'border-white/12 bg-white/4 text-[#D2DCE4] hover:border-white/25 hover:bg-white/8'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {selected && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Step 3: Website Status */}
            <fieldset className="border-t border-white/10 pt-6">
              <legend className="text-sm font-semibold text-[#F4F6F8]">
                3. How do you feel about your current website?
              </legend>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {WEBSITE_OPTIONS.map((opt) => {
                  const selected = websiteStatus === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setWebsiteStatus(opt.value)}
                      className={`min-h-[46px] rounded-xl border px-4 py-2.5 text-center text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] ${
                        selected
                          ? 'border-[#F4F6F8] bg-[#F4F6F8] text-[#0A0E12] font-semibold'
                          : 'border-white/12 bg-white/4 text-[#D2DCE4] hover:border-white/25 hover:bg-white/8'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>

          {/* Right: Live Recommendation Output */}
          <div
            className="glass-panel rounded-2xl p-6 sm:p-8 lg:col-span-7 flex flex-col justify-between"
            aria-live="polite"
            data-testid="diagnostic-result"
          >
            <div>
              <p className={`text-xs sm:text-[13px] font-semibold tracking-wide ${accentLabelClass}`}>
                {recommendation.badgeLabel}
              </p>
              <h3 className="mt-2.5 text-2xl sm:text-[28px] font-semibold leading-tight tracking-[-0.02em] text-[#F4F6F8]">
                {recommendation.headline}
              </h3>
              <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#D2DCE4]">
                {recommendation.summary}
              </p>

              {/* Transparent Cost & Time Breakdown */}
              <dl className="mt-6 grid gap-4 border-y border-white/10 py-5 sm:grid-cols-3">
                <div>
                  <dt className="text-xs font-medium text-[#A3B1BD]">Setup Investment</dt>
                  <dd className="mt-1.5 text-sm sm:text-[15px] font-semibold tabular-nums text-[#F4F6F8]">
                    {recommendation.setupLabel}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[#A3B1BD]">Ongoing Monthly</dt>
                  <dd className="mt-1.5 text-sm sm:text-[15px] font-semibold tabular-nums text-[#F4F6F8]">
                    {recommendation.monthlyLabel}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[#A3B1BD]">Realistic Time Saved</dt>
                  <dd className="mt-1.5 text-sm sm:text-[15px] font-semibold tabular-nums text-[#64C8F0]">
                    {recommendation.weeklyHoursSaved}
                  </dd>
                </div>
              </dl>

              {recommendation.perkNote && (
                <p className="mt-4 text-xs sm:text-[13.5px] leading-relaxed text-[#F2845C]">
                  {recommendation.perkNote}
                </p>
              )}

              <ul className="mt-5 space-y-2.5">
                {recommendation.includedHighlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-[#F4F6F8]"
                  >
                    <Check className="mt-1 h-4 w-4 shrink-0 text-[#64C8F0]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#book-call"
                onClick={handleBookClick}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#F4F6F8] px-6 py-3 text-sm font-semibold text-[#0A0E12] hover:bg-white transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0E12]"
              >
                <span>Discuss This Plan With Kris</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <span className="text-xs text-[#A3B1BD]">
                Free 15-minute call · No sales pressure
              </span>
            </div>
          </div>
        </div>

        {/* 2 Concise Fictional Illustrative Local Examples */}
        <div className="mt-20">
          <div className="max-w-2xl">
            <p className="text-[13px] font-medium tracking-wide text-[#A3B1BD]">
              Illustrative Local Examples · Fictional Southern Oregon Scenarios
            </p>
            <h3 className="mt-2.5 text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#F4F6F8]">
              How each path plays out in a real workweek
            </h3>
            <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-[#A3B1BD]">
              The two businesses below are fictional examples modeled on common Rogue Valley trades
              to illustrate before-and-after workflows.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2 items-stretch">
            {FICTIONAL_EXAMPLES.map((example) => {
              const accentClass =
                example.accent === 'copper' ? 'text-[#F2845C]' : 'text-[#64C8F0]';
              return (
                <article
                  key={example.id}
                  className="glass-panel flex flex-col justify-between rounded-2xl p-6 sm:p-7"
                >
                  <div>
                    <p className={`text-xs font-semibold ${accentClass}`}>{example.pathLabel}</p>
                    <h4 className="mt-2 text-xl font-semibold text-[#F4F6F8]">
                      {example.businessName}
                    </h4>
                    <p className="mt-1 text-xs font-medium text-[#A3B1BD]">{example.town}</p>

                    <div className="mt-5 space-y-4 border-t border-white/10 pt-5">
                      <div>
                        <p className="text-xs font-semibold text-[#A3B1BD]">Before</p>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#D2DCE4]">
                          {example.before}
                        </p>
                      </div>
                      <div className="border-t border-white/8 pt-4">
                        <p className={`text-xs font-semibold ${accentClass}`}>After</p>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#F4F6F8]">
                          {example.after}
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="mt-5 border-t border-white/10 pt-4 text-sm font-semibold text-[#F4F6F8]">
                    Result: <span className="font-normal text-[#D2DCE4]">{example.outcome}</span>
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
