import React from 'react';
import { ArrowUpRight, Check, Minus } from 'lucide-react';
import { AI_HELPS_WITH, AI_IS_NOT, RESEARCH_STATS } from '../data/fieldGuideContent';
import { ScrollScrubVideoSection } from './ScrollScrubVideoSection';

export const RealityCheckSection: React.FC = () => {
  return (
    <div id="why-ai" className="relative bg-[#0A0E12]">
      {/* Scroll-Scrubbed Visual Transition: Twin Copper & Alpine-Blue Currents Over Twilight Lake */}
      <ScrollScrubVideoSection
        id="reality-check-visual"
        videoSrc="/media/lake-lines-video.mp4"
        posterSrc="/media/lake-lines-still.jpeg"
        videoAlt="Pacific Northwest twilight mountain lake illuminating with twin copper and alpine-blue light currents"
        stepCount={2}
        trackHeightClass="h-[220vh] md:h-[260vh]"
        scrimClassName="bg-gradient-to-b from-[#0A0E12]/80 via-[#0A0E12]/38 to-[#0A0E12]/90"
      >
        {({ activeStep, jumpToStep, progressBarRef }) => (
          <div className="mx-auto flex h-full w-full max-w-6xl flex-col justify-center px-5 pt-20 pb-10 sm:px-8 lg:px-10">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <p className="text-[13px] font-medium tracking-wide text-[#A3B1BD]">
                  <span>01. The Reality Check</span>
                  <span className="mx-2 text-white/30" aria-hidden="true">
                    ·
                  </span>
                  <span>Plain English, Zero Buzzwords</span>
                </p>

                <h2 className="mt-3 text-[clamp(1.75rem,3.4vw,2.75rem)] font-semibold leading-[1.12] tracking-[-0.02em] text-[#F4F6F8]">
                  What practical AI actually looks like on a Tuesday afternoon.
                </h2>

                {/* Single frosted-glass card transitioning between Beat 1 (What it helps with) and Beat 2 (What it is NOT) */}
                <div className="glass-panel mt-6 rounded-2xl p-6 sm:p-8 transition-all duration-300">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div className="flex items-center gap-2" role="tablist" aria-label="AI reality check views">
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeStep === 0}
                        onClick={() => jumpToStep(0)}
                        className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs sm:text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] ${
                          activeStep === 0
                            ? 'bg-[#F4F6F8] text-[#0A0E12]'
                            : 'bg-white/6 text-[#A3B1BD] hover:bg-white/12 hover:text-[#F4F6F8]'
                        }`}
                      >
                        What AI Helps With Today
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeStep === 1}
                        onClick={() => jumpToStep(1)}
                        className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs sm:text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] ${
                          activeStep === 1
                            ? 'bg-[#F4F6F8] text-[#0A0E12]'
                            : 'bg-white/6 text-[#A3B1BD] hover:bg-white/12 hover:text-[#F4F6F8]'
                        }`}
                      >
                        What AI Is Not
                      </button>
                    </div>
                    <span className="text-xs font-medium tabular-nums text-[#A3B1BD]">
                      {activeStep === 0 ? '01 / 02' : '02 / 02'}
                    </span>
                  </div>

                  {activeStep === 0 ? (
                    <div className="mt-5 space-y-3.5" role="tabpanel">
                      <p className="text-sm sm:text-[15px] leading-relaxed text-[#D2DCE4]">
                        Think of modern AI less like a robot and more like a sharp, fast office
                        assistant that works inside the tools you already use:
                      </p>
                      <ul className="space-y-3 pt-1">
                        {AI_HELPS_WITH.map((item) => (
                          <li key={item} className="flex items-start gap-3 text-sm sm:text-[15px] leading-relaxed text-[#F4F6F8]">
                            <Check
                              className="mt-1 h-4 w-4 shrink-0 text-[#64C8F0]"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <div className="mt-5 space-y-3.5" role="tabpanel">
                      <p className="text-sm sm:text-[15px] leading-relaxed text-[#D2DCE4]">
                        If you have been skeptical because of noisy tech headlines, your instincts
                        are right. For a local business, practical AI is strictly NOT:
                      </p>
                      <ul className="space-y-3 pt-1">
                        {AI_IS_NOT.map((item) => (
                          <li key={item} className="flex items-start gap-3 text-sm sm:text-[15px] leading-relaxed text-[#F4F6F8]">
                            <Minus
                              className="mt-1 h-4 w-4 shrink-0 text-[#F2845C]"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              {/* Subtle vertical scroll progress track on desktop */}
              <div className="hidden lg:flex lg:col-span-4 justify-end">
                <div className="glass-panel-subtle flex flex-col items-end gap-4 rounded-xl px-5 py-5 text-right">
                  <span className="text-xs font-medium text-[#A3B1BD]">
                    Two currents · One landscape
                  </span>
                  <div className="flex items-center gap-4">
                    <div className="space-y-3 text-xs">
                      <button
                        type="button"
                        onClick={() => jumpToStep(0)}
                        className={`block w-full text-right transition-colors ${
                          activeStep === 0 ? 'font-semibold text-[#F4F6F8]' : 'text-[#A3B1BD] hover:text-[#F4F6F8]'
                        }`}
                      >
                        01 · Practical daily help
                      </button>
                      <button
                        type="button"
                        onClick={() => jumpToStep(1)}
                        className={`block w-full text-right transition-colors ${
                          activeStep === 1 ? 'font-semibold text-[#F4F6F8]' : 'text-[#A3B1BD] hover:text-[#F4F6F8]'
                        }`}
                      >
                        02 · What it is not
                      </button>
                    </div>
                    <div className="relative h-16 w-[3px] overflow-hidden rounded-full bg-white/15">
                      <div
                        ref={progressBarRef}
                        className="h-full w-full origin-top rounded-full bg-gradient-to-b from-[#E0633C] to-[#3AA7D6]"
                        style={{ transform: 'scaleY(0.08)' }}
                      />
                    </div>
                  </div>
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
