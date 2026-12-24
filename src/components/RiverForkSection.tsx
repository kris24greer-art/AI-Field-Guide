import React from 'react';
import { ArrowDown } from 'lucide-react';

export const RiverForkSection: React.FC = () => {
  return (
    <section
      id="river-fork"
      aria-labelledby="river-fork-heading"
      className="relative scroll-mt-20 border-t border-white/10 bg-[#11171D] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl">
          <p className="text-[13px] font-medium tracking-wide text-[#A3B1BD]">
            02. The Fork in the River · Choose Your Starting Point
          </p>
          <h2
            id="river-fork-heading"
            className="mt-3 text-[clamp(1.85rem,3.6vw,2.85rem)] font-semibold leading-[1.12] tracking-[-0.02em] text-[#F4F6F8]"
          >
            Two straightforward ways to put AI to work
          </h2>
          <p className="mt-4 text-[15px] sm:text-base leading-relaxed text-[#A3B1BD]">
            Every local business starts from a different place. Some already have a solid website
            and simply want their crew saving hours every week. Others need a modern site that
            captures leads automatically. Scroll down either river—or combine both.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 items-stretch">
          {/* Path 1: Copper / Red River Card */}
          <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/12 bg-[#0A0E12] transition-colors hover:border-[#E0633C]/50">
            <div>
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0A0E12]">
                <img
                  src="/media/river-red-still.jpeg"
                  alt="Oregon High Desert canyon river illuminated with a copper light stream"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0E12] via-[#0A0E12]/25 to-transparent"
                  aria-hidden="true"
                />
              </div>

              <div className="p-6 sm:p-8">
                <p className="text-xs font-semibold tracking-wide text-[#F2845C]">
                  Red River Path · Keep Your Current Website
                </p>
                <h3 className="mt-2.5 text-xl sm:text-2xl font-semibold tracking-[-0.015em] text-[#F4F6F8]">
                  Path 1: AI Team Training &amp; Monthly Advisory
                </h3>
                <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#A3B1BD]">
                  Keep your current website and everyday software. We train your existing team in a
                  practical 1-week sprint to cut hours off quotes, emails, and job paperwork—then
                  stay sharp with a monthly 1-hour session.
                </p>

                <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-white/10 pt-5 text-sm">
                  <div>
                    <dt className="text-xs text-[#A3B1BD]">Launch Sprint</dt>
                    <dd className="mt-1 font-semibold tabular-nums text-[#F4F6F8]">From $750</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#A3B1BD]">Monthly Advisory</dt>
                    <dd className="mt-1 font-semibold tabular-nums text-[#F4F6F8]">From $199/mo</dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="px-6 pb-6 sm:px-8 sm:pb-8">
              <a
                href="#path-1"
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#E0633C] px-5 py-2.5 text-sm font-semibold text-[#0A0E12] hover:bg-[#F2845C] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2845C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0E12]"
              >
                <span>Follow the Red River (Path 1)</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </article>

          {/* Path 2: Alpine Blue River Card */}
          <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/12 bg-[#0A0E12] transition-colors hover:border-[#3AA7D6]/50">
            <div>
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0A0E12]">
                <img
                  src="/media/river-blue-still.jpeg"
                  alt="Pacific Northwest evergreen forest river illuminated with an alpine-blue light stream"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0E12] via-[#0A0E12]/25 to-transparent"
                  aria-hidden="true"
                />
              </div>

              <div className="p-6 sm:p-8">
                <p className="text-xs font-semibold tracking-wide text-[#64C8F0]">
                  Blue River Path · Upgrade Site &amp; Automate Leads
                </p>
                <h3 className="mt-2.5 text-xl sm:text-2xl font-semibold tracking-[-0.015em] text-[#F4F6F8]">
                  Path 2: Done-For-You Websites &amp; Automation
                </h3>
                <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#A3B1BD]">
                  Upgrade to a fast, mobile-first local website and install instant automated lead
                  reply plus Operations Autopilot—so inquiries never wait 42 hours while you are on
                  the job.
                </p>

                <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-white/10 pt-5 text-sm">
                  <div>
                    <dt className="text-xs text-[#A3B1BD]">Website Setup</dt>
                    <dd className="mt-1 font-semibold tabular-nums text-[#F4F6F8]">
                      From $495 <span className="text-xs font-normal text-[#A3B1BD]">(Founding)</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#A3B1BD]">Monthly Care &amp; Tools</dt>
                    <dd className="mt-1 font-semibold tabular-nums text-[#F4F6F8]">From $149/mo</dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="px-6 pb-6 sm:px-8 sm:pb-8">
              <a
                href="#path-2"
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#3AA7D6] px-5 py-2.5 text-sm font-semibold text-[#0A0E12] hover:bg-[#64C8F0] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0E12]"
              >
                <span>Follow the Blue River (Path 2)</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
};
