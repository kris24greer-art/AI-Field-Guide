import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, Layers } from 'lucide-react';
import { resolveNextRiverUpdate, RiverChoice } from '../utils/riverRouting';
import { InteractiveCue } from './InteractiveCue';

interface RiverForkSectionProps {
  selectedNextRiver: RiverChoice;
  onSelectNextRiver: (river: RiverChoice) => void;
}

export const RiverForkSection: React.FC<RiverForkSectionProps> = ({
  selectedNextRiver,
  onSelectNextRiver,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const isForkVisibleRef = useRef<boolean>(false);

  const [hoveredSide, setHoveredSide] = useState<RiverChoice | null>(null);
  const [showBundlePerk, setShowBundlePerk] = useState(false);

  // Track visibility so river order below the fork only changes while the fork is on screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      isForkVisibleRef.current = true;
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isForkVisibleRef.current = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const selectRiverWhileVisible = (candidate: RiverChoice) => {
    if (!isForkVisibleRef.current) return;
    const next = resolveNextRiverUpdate(selectedNextRiver, candidate, true);
    onSelectNextRiver(next);
  };

  const handleDesktopSelect = (side: RiverChoice) => {
    setHoveredSide(side);
    selectRiverWhileVisible(side);
  };

  const handleMobileSelect = (side: RiverChoice) => {
    selectRiverWhileVisible(side);
  };

  const redFlexClass =
    hoveredSide === 'red'
      ? 'md:flex-[1.55]'
      : hoveredSide === 'blue'
      ? 'md:flex-[0.95]'
      : 'md:flex-1';

  const blueFlexClass =
    hoveredSide === 'blue'
      ? 'md:flex-[1.55]'
      : hoveredSide === 'red'
      ? 'md:flex-[0.95]'
      : 'md:flex-1';

  const isBlueNext = selectedNextRiver === 'blue';

  return (
    <section
      ref={sectionRef}
      id="river-fork"
      aria-labelledby="river-fork-heading"
      className="relative scroll-mt-0 w-full overflow-hidden bg-[#0A0E12]"
    >
      <h2 id="river-fork-heading" className="sr-only">
        02. Choose Your River — Two straightforward ways to put AI to work
      </h2>

      {/* Subtle top and bottom obsidian edge feathers ONLY — zero scrim over river artwork */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-16 bg-gradient-to-b from-[#0A0E12] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-16 bg-gradient-to-t from-[#0A0E12] to-transparent"
      />

      {/* Floating Top Center Intent Pill + Live Next-River Indicator + Bundle Perk Toggle */}
      <div className="pointer-events-none absolute top-20 sm:top-24 left-1/2 z-30 flex w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2 flex-col items-center gap-2">
        <div className="pointer-events-auto glass-panel-compact flex flex-wrap items-center justify-center gap-2 rounded-2xl sm:rounded-full px-3.5 py-2 shadow-[0_14px_40px_rgba(0,0,0,0.5)]">
          <span className="px-1 text-xs sm:text-[13px] font-semibold tracking-wide text-[#F4F6F8]">
            02. Choose Your River
          </span>
          <span className="hidden sm:inline text-white/30" aria-hidden="true">
            ·
          </span>
          <span
            data-testid="scrolling-next-indicator"
            aria-live="polite"
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
              isBlueNext
                ? 'border-[#3AA7D6]/45 bg-[#3AA7D6]/18 text-[#64C8F0]'
                : 'border-[#E0633C]/45 bg-[#E0633C]/18 text-[#F2845C]'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isBlueNext ? 'bg-[#64C8F0]' : 'bg-[#F2845C]'
              }`}
              aria-hidden="true"
            />
            <span>{isBlueNext ? 'Scrolling Next: Blue River ↓' : 'Scrolling Next: Red River ↓'}</span>
          </span>
          <button
            type="button"
            aria-pressed={showBundlePerk}
            data-testid="bundle-perk-toggle"
            onClick={() => setShowBundlePerk((prev) => !prev)}
            className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] ${
              showBundlePerk
                ? 'bg-[#F4F6F8] text-[#0A0E12]'
                : 'bg-white/10 text-[#F4F6F8] hover:bg-white/18'
            }`}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Compare Bundle Perk</span>
          </button>
        </div>

        {/* Crisp Editorial Hover / Click Cue */}
        <div className="pointer-events-none glass-panel-compact rounded-2xl sm:rounded-full px-3.5 py-1.5 sm:py-1 text-center shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
          <InteractiveCue
            variant="inline"
            accent={isBlueNext ? 'alpine' : 'copper'}
            label="Hover either river to choose which scrolls next · Click to jump"
            className="text-[#E4EBF0]"
          />
        </div>

        {/* Sleek Floating Bundle Perk Callout Bar */}
        {showBundlePerk && (
          <div
            role="status"
            data-testid="bundle-perk-callout"
            className="pointer-events-auto glass-panel w-full max-w-xl rounded-2xl px-4 py-3 text-center shadow-[0_18px_48px_rgba(0,0,0,0.55)]"
          >
            <p className="text-xs sm:text-[13px] leading-relaxed text-[#F4F6F8]">
              <span className="font-semibold text-[#F2845C]">Active Tier 2 / Tier 3 Bundle Perk:</span>{' '}
              Combine both rivers to get{' '}
              <span className="font-semibold tabular-nums">$250 off your Launch Sprint</span> plus{' '}
              <span className="font-semibold tabular-nums">
                Small Team Monthly Advisory for $149/mo
              </span>{' '}
              (instead of $199/mo).
            </p>
          </div>
        )}
      </div>

      {/* DESKTOP: Full-Bleed 50/50 Interactive Expanding River Curtain */}
      <div
        className="hidden md:flex min-h-[92vh] w-full"
        onMouseLeave={() => setHoveredSide(null)}
      >
        {/* Left Panel — Red River (Path 1) */}
        <article
          data-testid="fork-panel-red"
          onMouseEnter={() => handleDesktopSelect('red')}
          onFocus={() => handleDesktopSelect('red')}
          className={`relative flex min-h-[92vh] min-w-0 flex-col justify-end overflow-hidden p-7 lg:p-10 transition-[flex] duration-700 ease-out ${redFlexClass}`}
        >
          <img
            src="/media/river-red-still.jpeg"
            alt="Oregon High Desert canyon river illuminated with a copper light stream"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-100"
          />

          <div className="glass-panel relative z-20 mt-auto max-w-md rounded-2xl p-6 shadow-[0_24px_64px_rgba(0,0,0,0.55)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold tracking-wide text-[#F2845C]">
                Red River · Keep Your Current Website
              </p>
              {selectedNextRiver === 'red' && (
                <span className="text-[11px] font-semibold text-[#F2845C]">Next ↓</span>
              )}
            </div>
            <h3 className="mt-2 text-xl lg:text-2xl font-semibold leading-tight tracking-[-0.018em] text-[#F4F6F8]">
              Path 1: AI Team Training &amp; Monthly Advisory
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#D8E1E8]">
              Keep your current site and software. Train your crew in a practical 1-week sprint to
              cut hours off quotes, emails, and job paperwork—backed by a monthly 1-hour session.
            </p>
            <div className="mt-4 flex items-baseline justify-between border-t border-white/12 pt-3.5 text-sm">
              <span className="text-xs text-[#A3B1BD]">Starting Rate</span>
              <span className="font-semibold tabular-nums text-[#F4F6F8]">
                From $750 + $199/mo
              </span>
            </div>
            <div className="mt-3.5 flex items-center justify-between">
              <InteractiveCue
                variant="inline"
                icon="pointer"
                accent="copper"
                label="Click to jump straight in"
              />
            </div>
            <a
              href="#path-1"
              onClick={() => selectRiverWhileVisible('red')}
              className="mt-2 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#E0633C] px-5 py-2.5 text-sm font-semibold text-[#0A0E12] hover:bg-[#F2845C] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2845C]"
            >
              <span>Enter the Red River</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </article>

        {/* Crisp 1px Vertical Divider Between Rivers */}
        <div aria-hidden="true" className="relative z-20 w-px shrink-0 bg-white/25" />

        {/* Right Panel — Blue River (Path 2) */}
        <article
          data-testid="fork-panel-blue"
          onMouseEnter={() => handleDesktopSelect('blue')}
          onFocus={() => handleDesktopSelect('blue')}
          className={`relative flex min-h-[92vh] min-w-0 flex-col justify-end overflow-hidden p-7 lg:p-10 transition-[flex] duration-700 ease-out ${blueFlexClass}`}
        >
          <img
            src="/media/river-blue-still.jpeg"
            alt="Pacific Northwest evergreen forest river illuminated with an alpine-blue light stream"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-100"
          />

          <div className="glass-panel relative z-20 mt-auto ml-auto max-w-md rounded-2xl p-6 shadow-[0_24px_64px_rgba(0,0,0,0.55)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold tracking-wide text-[#64C8F0]">
                Blue River · Upgrade Site &amp; Automate Leads
              </p>
              {selectedNextRiver === 'blue' && (
                <span className="text-[11px] font-semibold text-[#64C8F0]">Next ↓</span>
              )}
            </div>
            <h3 className="mt-2 text-xl lg:text-2xl font-semibold leading-tight tracking-[-0.018em] text-[#F4F6F8]">
              Path 2: Done-For-You Websites &amp; Automation
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#D8E1E8]">
              Upgrade to a fast, mobile-first local website with instant automated lead reply plus
              Operations Autopilot—so inquiries never wait 42 hours while you are on the job.
            </p>
            <div className="mt-4 flex items-baseline justify-between border-t border-white/12 pt-3.5 text-sm">
              <span className="text-xs text-[#A3B1BD]">Starting Rate</span>
              <span className="font-semibold tabular-nums text-[#F4F6F8]">
                From $495 Founding + $149/mo
              </span>
            </div>
            <div className="mt-3.5 flex items-center justify-between">
              <InteractiveCue
                variant="inline"
                icon="pointer"
                accent="alpine"
                label="Click to jump straight in"
              />
            </div>
            <a
              href="#path-2"
              onClick={() => selectRiverWhileVisible('blue')}
              className="mt-2 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#3AA7D6] px-5 py-2.5 text-sm font-semibold text-[#0A0E12] hover:bg-[#64C8F0] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0]"
            >
              <span>Enter the Blue River</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </article>
      </div>

      {/* MOBILE: Clean Interactive Segmented Toggle Over Full-Bleed Untinted Artwork */}
      <div className="relative flex min-h-[92vh] flex-col justify-end px-4 pb-8 pt-56 md:hidden">
        <img
          src={
            selectedNextRiver === 'red'
              ? '/media/river-red-still.jpeg'
              : '/media/river-blue-still.jpeg'
          }
          alt={
            selectedNextRiver === 'red'
              ? 'Oregon High Desert canyon river illuminated with a copper light stream'
              : 'Pacific Northwest evergreen forest river illuminated with an alpine-blue light stream'
          }
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-100"
        />

        {/* Segmented Toggle Over Full-Bleed Artwork */}
        <div className="relative z-20 mb-4 flex justify-center">
          <div
            role="tablist"
            aria-label="Choose a river path"
            className="glass-panel-compact inline-grid w-full max-w-sm grid-cols-2 gap-1 rounded-full p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedNextRiver === 'red'}
              data-testid="mobile-fork-tab-red"
              onClick={() => handleMobileSelect('red')}
              className={`min-h-[38px] rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                selectedNextRiver === 'red'
                  ? 'bg-[#E0633C] text-[#0A0E12]'
                  : 'text-[#E4EBF0] hover:bg-white/10'
              }`}
            >
              Red River · Training
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={selectedNextRiver === 'blue'}
              data-testid="mobile-fork-tab-blue"
              onClick={() => handleMobileSelect('blue')}
              className={`min-h-[38px] rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                selectedNextRiver === 'blue'
                  ? 'bg-[#3AA7D6] text-[#0A0E12]'
                  : 'text-[#E4EBF0] hover:bg-white/10'
              }`}
            >
              Blue River · Websites
            </button>
          </div>
        </div>

        {/* Lower-Half Glass Card for Selected River on Mobile */}
        {selectedNextRiver === 'red' ? (
          <article className="glass-panel relative z-20 mx-auto w-full max-w-sm rounded-2xl p-5 shadow-[0_24px_64px_rgba(0,0,0,0.55)]">
            <p className="text-xs font-semibold text-[#F2845C]">
              Red River · Keep Your Current Website
            </p>
            <h3 className="mt-1.5 text-xl font-semibold leading-tight text-[#F4F6F8]">
              Path 1: AI Team Training &amp; Monthly Advisory
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#D8E1E8]">
              Keep your current site and software. Train your crew in a practical 1-week sprint to
              cut hours off quotes, emails, and job paperwork.
            </p>
            <div className="mt-3.5 flex items-baseline justify-between border-t border-white/12 pt-3 text-sm">
              <span className="text-xs text-[#A3B1BD]">Starting Rate</span>
              <span className="font-semibold tabular-nums text-[#F4F6F8]">From $750 + $199/mo</span>
            </div>
            <div className="mt-3">
              <InteractiveCue
                variant="inline"
                icon="pointer"
                accent="copper"
                label="Click to jump straight in"
              />
            </div>
            <a
              href="#path-1"
              onClick={() => selectRiverWhileVisible('red')}
              className="mt-2 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#E0633C] px-4 py-2.5 text-sm font-semibold text-[#0A0E12]"
            >
              <span>Enter the Red River</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </article>
        ) : (
          <article className="glass-panel relative z-20 mx-auto w-full max-w-sm rounded-2xl p-5 shadow-[0_24px_64px_rgba(0,0,0,0.55)]">
            <p className="text-xs font-semibold text-[#64C8F0]">
              Blue River · Upgrade Site &amp; Automate Leads
            </p>
            <h3 className="mt-1.5 text-xl font-semibold leading-tight text-[#F4F6F8]">
              Path 2: Done-For-You Websites &amp; Automation
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#D8E1E8]">
              Upgrade to a fast, mobile-first local website with instant automated lead reply plus
              Operations Autopilot—so leads never wait 42 hours.
            </p>
            <div className="mt-3.5 flex items-baseline justify-between border-t border-white/12 pt-3 text-sm">
              <span className="text-xs text-[#A3B1BD]">Starting Rate</span>
              <span className="font-semibold tabular-nums text-[#F4F6F8]">
                From $495 Founding + $149/mo
              </span>
            </div>
            <div className="mt-3">
              <InteractiveCue
                variant="inline"
                icon="pointer"
                accent="alpine"
                label="Click to jump straight in"
              />
            </div>
            <a
              href="#path-2"
              onClick={() => selectRiverWhileVisible('blue')}
              className="mt-2 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#3AA7D6] px-4 py-2.5 text-sm font-semibold text-[#0A0E12]"
            >
              <span>Enter the Blue River</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </article>
        )}
      </div>
    </section>
  );
};
