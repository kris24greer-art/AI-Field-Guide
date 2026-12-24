import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { ConsultationInterest } from '../utils/diagnostic';
import { springScrollToHash } from '../utils/magneticScroll';
import { SectionPhaseReveal, SectionSeam } from './SectionPhaseReveal';
import { TourCardPauseButton } from './GuidedTourUI';

interface PathComparisonSectionProps {
  onSelectPath: (interest: ConsultationInterest) => void;
}

const PATH_1_INCLUSIONS = [
  '1-Week Launch Sprint tailored to your daily admin & quoting bottlenecks',
  'Custom prompts, SOP templates & estimating workflows for your crew',
  'Live 1-hr monthly AI advisory meetings & clear safety guardrails',
  'Keep your existing website & tools—zero website overhaul required',
] as const;

const PATH_2_INCLUSIONS = [
  'Fast, conversion-focused Southern Oregon local website build',
  'Instant Lead Reply (automated SMS/email response in under 5 min)',
  'Optional Operations Autopilot CRM pipeline, scheduling & review triggers',
  'Founding Local Partner setup savings across 5 local spots',
] as const;

export const PathComparisonSection: React.FC<PathComparisonSectionProps> = ({ onSelectPath }) => {
  const handleSelectAndScroll = (
    event: React.MouseEvent<HTMLAnchorElement>,
    interest: ConsultationInterest
  ) => {
    onSelectPath(interest);
    if (springScrollToHash('#consultation')) {
      event.preventDefault();
    }
  };

  return (
    <section
      id="compare-paths"
      data-testid="path-comparison-section"
      aria-labelledby="path-comparison-heading"
      className="relative flex min-h-[100dvh] w-full flex-col justify-center overflow-x-clip bg-[#0A0E12] py-14 sm:py-20 lg:py-16"
    >
      {/* Sticky 100dvh 4K Twilight Lake Panoramic Still (never stretches on tall mobile screens) */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
          <img
            src="/media/lake-lines-still.jpeg?v=5"
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center opacity-100"
          />
        </div>
      </div>

      {/* Subtle h-14 Top & Bottom Obsidian Edge Feathers ONLY */}
      <SectionSeam className="pointer-events-none absolute inset-x-0 top-0 z-20" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-14 bg-gradient-to-b from-[#0A0E12]/70 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-14 bg-gradient-to-t from-[#0A0E12]/70 to-transparent"
      />
      <SectionSeam className="pointer-events-none absolute inset-x-0 bottom-0 z-20" />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8 lg:px-10">
        {/* Centered Header */}
        <SectionPhaseReveal>
          <div className="mx-auto max-w-2xl text-center">
            <div className="inline-flex flex-wrap items-center justify-center gap-2">
              <p className="eyebrow-glass-pill text-xs sm:text-[13px] font-medium tracking-wide text-[#F4F7FA]">
                <span>Side-by-Side Comparison</span>
              </p>
              <TourCardPauseButton />
            </div>
            <h2
              id="path-comparison-heading"
              className="hero-text-shadow mt-2.5 text-2xl sm:text-4xl font-semibold leading-[1.12] tracking-[-0.022em] text-[#F4F7FA]"
            >
              Path 1 vs. Path 2 at a Glance
            </h2>
            <p className="hero-text-shadow mt-2 text-sm sm:text-[15px] leading-relaxed text-[#F4F7FA]">
              Compare both paths side by side so you can pick the right starting point before we
              talk.
            </p>
          </div>
        </SectionPhaseReveal>

        {/* Side-by-Side Equal-Height Apple Frosted-Glass Comparison Cards */}
        <SectionPhaseReveal delayMs={80}>
          <div className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6 items-stretch">
            {/* LEFT CARD — Path 1: AI Team Training & Workflows (Copper) */}
            <article
              data-testid="compare-card-path-1"
              className="glass-panel flex flex-col justify-between rounded-2xl border-[#E0633C]/45 p-4 sm:p-6 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-[1.015] hover:border-[#F2845C]/70 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_22px_50px_rgba(224,99,60,0.2)] motion-reduce:transition-none motion-reduce:hover:scale-100"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold tracking-wide text-[#F2845C]">
                    Red River · Path 1
                  </span>
                  <span className="inline-flex items-center rounded-full border border-[#F2845C]/55 bg-[#E0633C]/24 backdrop-blur-md px-2.5 py-0.5 text-[11px] font-semibold text-[#F2845C] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                    Best for 99% of Owners
                  </span>
                </div>

                <h3 className="mt-2 text-xl sm:text-2xl font-semibold leading-tight tracking-[-0.018em] text-[#F4F7FA]">
                  Path 1: AI Team Training &amp; Workflows
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#DCE5EE]">
                  Best for local owners who want fast, low-cost AI workflows without rebuilding
                  their existing website.
                </p>

                <ul className="mt-4 space-y-2 border-t border-white/12 pt-3.5">
                  {PATH_1_INCLUSIONS.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs sm:text-[13.5px] leading-snug text-[#DCE5EE]"
                    >
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#F2845C]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 space-y-3.5">
                <div className="rounded-xl border border-[#E0633C]/32 bg-[#0C1116]/66 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] p-3.5">
                  <p className="text-[11px] font-semibold tracking-wide text-[#F2845C]">
                    KCG Upfront + Monthly Pricing
                  </p>
                  <dl className="mt-2 space-y-1.5 text-xs sm:text-[13px] tabular-nums">
                    <div className="flex items-baseline justify-between gap-2">
                      <dt className="text-[#C4D2DF]">Small Team (1–5 people)</dt>
                      <dd className="font-semibold text-[#F4F7FA]">$750 + $199/mo</dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-2">
                      <dt className="text-[#C4D2DF]">Growing Team (6–15 people)</dt>
                      <dd className="font-semibold text-[#F4F7FA]">$1,495 + $349/mo</dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-2">
                      <dt className="text-[#C4D2DF]">Larger Team (16+ people)</dt>
                      <dd className="font-semibold text-[#F4F7FA]">From $2,495 + $595/mo</dd>
                    </div>
                  </dl>
                  <p className="mt-2.5 border-t border-white/12 pt-2 text-[11px] leading-snug text-[#C4D2DF]">
                    Private business AI software ($20–$200/mo) is billed directly by your AI
                    provider (Google, OpenAI, Anthropic, or Microsoft).
                  </p>
                </div>

                <a
                  href="#consultation"
                  data-testid="compare-cta-path-1"
                  onClick={(e) => handleSelectAndScroll(e, 'path-1')}
                  className="apple-bubble-btn inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#E0633C] px-5 py-2.5 text-sm font-semibold text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_10px_24px_rgba(224,99,60,0.3)] hover:bg-[#F2845C] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2845C]"
                >
                  <span>Start With Path 1 Training</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </article>

            {/* RIGHT CARD — Path 2: Done-For-You Website + AI Automation (Alpine Blue) */}
            <article
              data-testid="compare-card-path-2"
              className="glass-panel flex flex-col justify-between rounded-2xl border-[#3AA7D6]/45 p-4 sm:p-6 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-[1.015] hover:border-[#64C8F0]/70 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_22px_50px_rgba(58,167,214,0.2)] motion-reduce:transition-none motion-reduce:hover:scale-100"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold tracking-wide text-[#64C8F0]">
                    Blue River · Path 2
                  </span>
                  <span className="inline-flex items-center rounded-full border border-[#64C8F0]/55 bg-[#3AA7D6]/22 backdrop-blur-md px-2.5 py-0.5 text-[11px] font-semibold text-[#64C8F0] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                    Full Build + Connected AI
                  </span>
                </div>

                <h3 className="mt-2 text-xl sm:text-2xl font-semibold leading-tight tracking-[-0.018em] text-[#F4F7FA]">
                  Path 2: Done-For-You Website + AI Automation
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#DCE5EE]">
                  Best for owners ready for a high-converting local site plus automated lead reply,
                  CRM pipeline, and review workflows.
                </p>

                <ul className="mt-4 space-y-2 border-t border-white/12 pt-3.5">
                  {PATH_2_INCLUSIONS.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs sm:text-[13.5px] leading-snug text-[#DCE5EE]"
                    >
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#64C8F0]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 space-y-3.5">
                <div className="rounded-xl border border-[#3AA7D6]/32 bg-[#0C1116]/66 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] p-3.5">
                  <p className="text-[11px] font-semibold tracking-wide text-[#64C8F0]">
                    Website + AI Integration Upfront &amp; Monthly
                  </p>
                  <dl className="mt-2 space-y-1.5 text-xs sm:text-[13px] tabular-nums">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                      <dt className="text-[#C4D2DF]">Tier 2 · Website + Instant Reply</dt>
                      <dd className="font-semibold text-[#F4F7FA]">
                        $995 Founding{' '}
                        <span className="font-normal text-[#BCCAD8]">($1,995 Std)</span> + $349/mo
                      </dd>
                    </div>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                      <dt className="text-[#C4D2DF]">Tier 2 + Operations Autopilot</dt>
                      <dd className="font-semibold text-[#F4F7FA]">
                        $1,495 Founding{' '}
                        <span className="font-normal text-[#BCCAD8]">($2,495 Std)</span> + $498/mo
                      </dd>
                    </div>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                      <dt className="text-[#C4D2DF]">Tier 3 · Full Local Authority</dt>
                      <dd className="font-semibold text-[#F4F7FA]">
                        From $2,995 Founding{' '}
                        <span className="font-normal text-[#BCCAD8]">($3,995 Std)</span> + From
                        $895/mo
                      </dd>
                    </div>
                  </dl>
                  <p className="mt-2.5 border-t border-white/12 pt-2 text-[11px] leading-snug text-[#C4D2DF]">
                    Founding setup rates apply to the first 5 Southern Oregon partner spots. Active
                    Tier 2/3 clients unlock{' '}
                    <span className="font-semibold text-[#F2845C]">
                      $250 off Path 1 + $149/mo Small Team Advisory
                    </span>
                    . Already love your site? Add standalone Operations Autopilot for{' '}
                    <span className="font-semibold text-[#F4F7FA]">$500 setup + $149/mo</span>.
                  </p>
                </div>

                <a
                  href="#consultation"
                  data-testid="compare-cta-path-2"
                  onClick={(e) => handleSelectAndScroll(e, 'path-2')}
                  className="apple-bubble-btn inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#3AA7D6] px-5 py-2.5 text-sm font-semibold text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_10px_24px_rgba(58,167,214,0.3)] hover:bg-[#64C8F0] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0]"
                >
                  <span>Build Path 2 Website + AI</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </article>
          </div>
        </SectionPhaseReveal>
      </div>
    </section>
  );
};
