import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { ConsultationInterest } from '../utils/diagnostic';
import { springScrollToHash } from '../utils/magneticScroll';
import { SectionPhaseReveal, SectionSeam } from './SectionPhaseReveal';

interface PathComparisonSectionProps {
  onSelectPath: (interest: ConsultationInterest) => void;
}

const PATH_1_INCLUSIONS = [
  'Free 30-min discovery coffee → $295 Core-Team Pilot (up to 3 active seats)',
  '2–3 hr office visit, #1 workflow built, 90-min walkthrough (100% credited in 30 days)',
  'Conditional 30-Day Time-Saved Guarantee (14-day team use + 7-day fix-first window)',
  'Active seats only — client pays business AI licenses directly (~$20–$30/user/mo)',
] as const;

const PATH_2_INCLUSIONS = [
  'Website & Conversion Hub: mobile-fast SEO/AI-search site, hosting/SSL, minor edits & GBP sync',
  'Social & Google Reviews: 2–3 posts/wk + GBP updates + automated reviews & drafted replies',
  'Zero overlap, zero per-seat math — flat stackable add-ons added once Core AI proves ROI',
  'Founding Local Partner All-In Bundle (5 spots): $1,000 setup waived + 15% off monthly',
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
            </div>
            <h2
              id="path-comparison-heading"
              className="hero-text-shadow mt-2.5 text-2xl sm:text-4xl font-semibold leading-[1.12] tracking-[-0.022em] text-[#F4F7FA]"
            >
              Core Engine vs. Growth Multipliers
            </h2>
            <p className="hero-text-shadow mt-2 text-sm sm:text-[15px] leading-relaxed text-[#F4F7FA]">
              Start with Core AI workflows and training, then stack flat Growth Multipliers only when ready.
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
                    Red River · Start Here
                  </span>
                  <span className="inline-flex items-center rounded-full border border-[#F2845C]/55 bg-[#E0633C]/24 backdrop-blur-md px-2.5 py-0.5 text-[11px] font-semibold text-[#F2845C] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                    $295 Pilot First
                  </span>
                </div>

                <h3 className="mt-2 text-xl sm:text-2xl font-semibold leading-tight tracking-[-0.018em] text-[#F4F7FA]">
                  Core Engine: AI Workflows &amp; Team Training
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#DCE5EE]">
                  Close the Dabbling-to-Workflow Gap — build real repeatable workflows with your team first.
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
                    Active-Seat Core Pricing
                  </p>
                  <dl className="mt-2 space-y-1.5 text-xs sm:text-[13px] tabular-nums">
                    <div className="flex items-baseline justify-between gap-2">
                      <dt className="text-[#C4D2DF]">3 Active Seats</dt>
                      <dd className="font-semibold text-[#F4F7FA]">$450 build + $150/mo</dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-2">
                      <dt className="text-[#C4D2DF]">5 Active Seats</dt>
                      <dd className="font-semibold text-[#F4F7FA]">$750 build + $250/mo</dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-2">
                      <dt className="text-[#C4D2DF]">10 Active Seats</dt>
                      <dd className="font-semibold text-[#F4F7FA]">$1,500 build + $500/mo</dd>
                    </div>
                  </dl>
                  <p className="mt-2.5 border-t border-white/12 pt-2 text-[11px] leading-snug text-[#C4D2DF]">
                    Client pays business AI licenses directly (~$20–$30/user/mo). Referral credit: $100 off next KCG monthly invoice per paid $295 Pilot referred within 30 days.
                  </p>
                </div>

                <a
                  href="#consultation"
                  data-testid="compare-cta-path-1"
                  onClick={(e) => handleSelectAndScroll(e, 'path-1')}
                  className="apple-bubble-btn inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#E0633C] px-5 py-2.5 text-sm font-semibold text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_10px_24px_rgba(224,99,60,0.3)] hover:bg-[#F2845C] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2845C]"
                >
                  <span>Start With the $295 Pilot</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </article>

            {/* RIGHT CARD — Growth Multipliers &amp; Founding All-In (Alpine Blue) */}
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
                    Optional Add-Ons
                  </span>
                </div>

                <h3 className="mt-2 text-xl sm:text-2xl font-semibold leading-tight tracking-[-0.018em] text-[#F4F7FA]">
                  Path 2: Done-For-You Website + AI Automation
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#DCE5EE]">
                  Flat stackable website, social, and GBP consistency add-ons once Core AI proves ROI.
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
                    Flat Multipliers &amp; 5-Seat All-In Example
                  </p>
                  <dl className="mt-2 space-y-1.5 text-xs sm:text-[13px] tabular-nums">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                      <dt className="text-[#C4D2DF]">Website &amp; Conversion Hub</dt>
                      <dd className="font-semibold text-[#F4F7FA]">
                        $750 build + $149/mo flat
                      </dd>
                    </div>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                      <dt className="text-[#C4D2DF]">Social Content &amp; Google Reviews</dt>
                      <dd className="font-semibold text-[#F4F7FA]">
                        $250 setup + $299/mo flat ($499/mo high cadence)
                      </dd>
                    </div>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                      <dt className="text-[#C4D2DF]">Founding All-In Bundle (5 Spots)</dt>
                      <dd className="font-semibold text-[#F4F7FA]">
                        $750 build ($455 after Pilot) + $593/mo vs. $698/mo
                      </dd>
                    </div>
                  </dl>
                  <p className="mt-2.5 border-t border-white/12 pt-2 text-[11px] leading-snug text-[#C4D2DF]">
                    Founding Local Partner All-In Bundle (5 spots total):{' '}
                    <span className="font-semibold text-[#F2845C]">
                      $1,000 setup waived ($750 web + $250 social) + 15% off KCG monthly fees
                    </span>{' '}
                    while active.
                  </p>
                </div>

                <a
                  href="#consultation"
                  data-testid="compare-cta-path-2"
                  onClick={(e) => handleSelectAndScroll(e, 'path-2')}
                  className="apple-bubble-btn inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#3AA7D6] px-5 py-2.5 text-sm font-semibold text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_10px_24px_rgba(58,167,214,0.3)] hover:bg-[#64C8F0] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0]"
                >
                  <span>Ask About Founding All-In</span>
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
