import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { resolveNextRiverUpdate, RiverChoice } from '../utils/riverRouting';
import { springScrollToHash } from '../utils/magneticScroll';
import { SectionSeam } from './SectionPhaseReveal';
import { HD, HdPicture } from './HdPicture';

interface RiverForkSectionProps {
  selectedNextRiver: RiverChoice;
  onSelectNextRiver: (river: RiverChoice) => void;
}

/** Light bloom cut from the picture itself, so the glowing current slowly breathes. */
const RiverGlow: React.FC<{ base: string; className?: string }> = ({ base, className = '' }) => (
  <div aria-hidden="true" className={`pointer-events-none absolute inset-0 mix-blend-screen ${className}`}>
    <img
      src={`${base}-glow.webp`}
      alt=""
      loading="lazy"
      decoding="async"
      className="river-glow h-full w-full object-cover object-center"
    />
  </div>
);

export const RiverForkSection: React.FC<RiverForkSectionProps> = ({
  selectedNextRiver,
  onSelectNextRiver,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const isForkVisibleRef = useRef<boolean>(false);

  const [hoveredSide, setHoveredSide] = useState<RiverChoice | null>(null);
  const [forkInView, setForkInView] = useState<boolean>(false);

  // Track visibility so river order below the fork only changes while the fork is on screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      isForkVisibleRef.current = true;
      setForkInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const anyIntersecting = entries.some((entry) => entry.isIntersecting);
        const sufficientlyVisible = entries.some(
          (entry) => entry.isIntersecting && entry.intersectionRatio >= 0.12
        );
        isForkVisibleRef.current = sufficientlyVisible;
        if (anyIntersecting) {
          setForkInView(true);
        }
      },
      { threshold: [0.01, 0.12] }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const selectRiverWhileVisible = (candidate: RiverChoice) => {
    if (!isForkVisibleRef.current) return;
    const next = resolveNextRiverUpdate(selectedNextRiver, candidate, true);
    onSelectNextRiver(next);
  };

  const handleEnterRiverClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    side: RiverChoice,
    hash: '#path-1' | '#path-2'
  ) => {
    event.preventDefault();
    selectRiverWhileVisible(side);
    // Wait one frame in case selecting the river reorders Path 1 / Path 2 in the DOM
    window.requestAnimationFrame(() => {
      springScrollToHash(hash);
    });
  };

  const handleDesktopSelect = (side: RiverChoice) => {
    setHoveredSide(side);
    selectRiverWhileVisible(side);
  };

  const handleMobileSelect = (side: RiverChoice) => {
    selectRiverWhileVisible(side);
  };

  const forkCardMotionClass = forkInView ? 'magnetic-card-active' : 'magnetic-card-upcoming';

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
        02. Choose Your River — Core AI Engine vs. Path 2 Growth Multipliers
      </h2>

      {/* Subtle h-14 edge feathers ONLY — keeps red canyon & evergreen rivers bright and unmuddied */}
      <SectionSeam className="pointer-events-none absolute inset-x-0 top-0 z-25" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-14 bg-gradient-to-b from-[#0A0E12]/70 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-14 bg-gradient-to-t from-[#0A0E12]/70 to-transparent"
      />
      <SectionSeam className="pointer-events-none absolute inset-x-0 bottom-0 z-25" />

      {/* Floating Top Center Intent Pill + Live Next-River Indicator */}
      <div className="pointer-events-none absolute top-16 sm:top-22 left-1/2 z-30 flex w-[calc(100%-1.5rem)] max-w-2xl -translate-x-1/2 flex-col items-center gap-2">
        <div className="pointer-events-auto glass-panel-compact flex flex-wrap items-center justify-center gap-2 rounded-2xl sm:rounded-full px-3.5 sm:px-4 py-1.5 sm:py-2">
          <span className="px-1 text-xs sm:text-[13px] font-semibold tracking-wide text-[#F4F7FA]">
            02. Choose Your River
          </span>
          <span className="hidden sm:inline text-[#BCCAD8]" aria-hidden="true">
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
        </div>
      </div>

      {/* DESKTOP: Full-Bleed 50/50 Interactive Expanding River Curtain */}
      <div
        className="hidden md:flex min-h-[100dvh] w-full"
        onMouseLeave={() => setHoveredSide(null)}
      >
        {/* Left Panel — Red River (Path 1: AI Team Training) */}
        <article
          data-testid="fork-panel-red"
          onMouseEnter={() => handleDesktopSelect('red')}
          onFocus={() => handleDesktopSelect('red')}
          className={`relative flex min-h-[100dvh] min-w-0 flex-col justify-end overflow-hidden p-7 lg:p-10 transition-[flex] duration-700 ease-out ${redFlexClass}`}
        >
          <HdPicture
            base={HD.forkRed}
            alt="Oregon High Desert canyon river illuminated with a copper light stream"
            sizes="(min-width: 768px) 70vw, 100vw"
            loading="eager"
            className={`absolute inset-0 h-full w-full object-cover object-center opacity-100 transition-transform duration-700 ease-out will-change-transform ${
              hoveredSide === 'red' ? 'scale-[1.03]' : 'scale-100'
            }`}
          />
          <RiverGlow base={HD.forkRed} className={`transition-transform duration-700 ease-out ${hoveredSide === 'red' ? 'scale-[1.03]' : 'scale-100'}`} />
          {/* Subtle seam feather + bottom card-edge vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-14 bg-gradient-to-l from-[#0A0E12]/65 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-64 bg-gradient-to-t from-[#0A0E12]/60 via-[#0A0E12]/20 to-transparent"
          />

          <div className={`glass-panel relative z-20 mt-auto flex max-w-md flex-col justify-between md:min-h-[390px] rounded-2xl p-6 will-change-transform ${forkCardMotionClass}`}>
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center rounded-full border border-[#F2845C]/50 bg-[#E0633C]/22 backdrop-blur-md px-2.5 py-0.5 text-xs font-semibold text-[#F2845C] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                  Best Starting Point · 99% of Local Businesses
                </span>
                {selectedNextRiver === 'red' && (
                  <span className="text-xs font-semibold text-[#F2845C]">Next ↓</span>
                )}
              </div>
              <p className="mt-2.5 text-xs font-semibold tracking-wide text-[#F2845C]">
                Red River · Start Here
              </p>
              <h3 className="mt-1.5 text-xl lg:text-2xl font-semibold leading-tight tracking-[-0.018em] text-[#F4F7FA]">
                Core Engine: AI Workflows &amp; Team Training
              </h3>
              <p className="mt-2.5 text-[15px] sm:text-base leading-relaxed text-[#DCE5EE]">
                Close the Dabbling-to-Workflow Gap. Build your #1 workflow first with up to 3 active seats while keeping your current website.
              </p>
            </div>
            <div>
              <div className="mt-4 border-t border-white/14 pt-3.5">
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="text-xs text-[#BCCAD8]">Starting Rate</span>
                  <span className="font-semibold tabular-nums text-[#F4F7FA]">
                    $295 Pilot · $150/seat + $50/seat/mo
                  </span>
                </div>
                <p className="mt-1 text-xs leading-snug text-[#C4D2DF]">
                  100% credited within 30 days · 30-Day Time-Saved Guarantee
                </p>
              </div>
              <a
                href="#path-1"
                onClick={(e) => handleEnterRiverClick(e, 'red', '#path-1')}
                className="apple-bubble-btn mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#E0633C] px-5 py-2.5 text-sm font-semibold text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_8px_22px_rgba(224,99,60,0.28)] hover:bg-[#F2845C] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2845C]"
              >
                <span>Enter the Red River</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </article>

        {/* Soft Blended Vertical Divider Between Rivers */}
        <div
          aria-hidden="true"
          className="relative z-20 w-px shrink-0 bg-gradient-to-b from-transparent via-white/20 to-transparent"
        />

        {/* Right Panel — Blue River (Path 2: Full AI Automation) */}
        <article
          data-testid="fork-panel-blue"
          onMouseEnter={() => handleDesktopSelect('blue')}
          onFocus={() => handleDesktopSelect('blue')}
          className={`relative flex min-h-[100dvh] min-w-0 flex-col justify-end overflow-hidden p-7 lg:p-10 transition-[flex] duration-700 ease-out ${blueFlexClass}`}
        >
          <HdPicture
            base={HD.forkBlue}
            alt="Pacific Northwest evergreen forest river illuminated with an alpine-blue light stream"
            sizes="(min-width: 768px) 70vw, 100vw"
            loading="eager"
            className={`absolute inset-0 h-full w-full object-cover object-center opacity-100 transition-transform duration-700 ease-out will-change-transform ${
              hoveredSide === 'blue' ? 'scale-[1.03]' : 'scale-100'
            }`}
          />
          <RiverGlow base={HD.forkBlue} className={`transition-transform duration-700 ease-out ${hoveredSide === 'blue' ? 'scale-[1.03]' : 'scale-100'}`} />
          {/* Subtle seam feather + bottom card-edge vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-14 bg-gradient-to-r from-[#0A0E12]/65 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-64 bg-gradient-to-t from-[#0A0E12]/60 via-[#0A0E12]/20 to-transparent"
          />

          <div className={`glass-panel relative z-20 mt-auto ml-auto flex max-w-md flex-col justify-between md:min-h-[390px] rounded-2xl p-6 will-change-transform ${forkCardMotionClass}`}>
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center rounded-full border border-[#64C8F0]/45 bg-[#3AA7D6]/18 backdrop-blur-md px-2.5 py-0.5 text-xs font-semibold text-[#64C8F0] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                  Done-For-You Build · Website + AI Automation
                </span>
                {selectedNextRiver === 'blue' && (
                  <span className="text-xs font-semibold text-[#64C8F0]">Next ↓</span>
                )}
              </div>
              <p className="mt-2.5 text-xs font-semibold tracking-wide text-[#64C8F0]">
                Blue River · Optional Add-Ons
              </p>
              <h3 className="mt-1.5 text-xl lg:text-2xl font-semibold leading-tight tracking-[-0.018em] text-[#F4F7FA]">
                Path 2: Website &amp; Social Growth Multipliers
              </h3>
              <p className="mt-2.5 text-[15px] sm:text-base leading-relaxed text-[#DCE5EE]">
                Add a conversion-ready site and steady weekly social, GBP updates, and automated Google reviews once Core AI proves ROI.
              </p>
            </div>
            <div>
              <div className="mt-4 border-t border-white/14 pt-3.5">
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="text-xs text-[#BCCAD8]">Starting Rate</span>
                  <span className="font-semibold tabular-nums text-[#F4F7FA]">
                    $750 + $149/mo · $250 + $299/mo
                  </span>
                </div>
                <p className="mt-1 text-xs leading-snug text-[#C4D2DF]">
                  Flat stackable add-ons · $1,000 setup waived in Founding All-In
                </p>
              </div>
              <a
                href="#path-2"
                onClick={(e) => handleEnterRiverClick(e, 'blue', '#path-2')}
                className="apple-bubble-btn mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#3AA7D6] px-5 py-2.5 text-sm font-semibold text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_8px_22px_rgba(58,167,214,0.28)] hover:bg-[#64C8F0] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0]"
              >
                <span>Enter the Blue River</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </article>
      </div>

      {/* MOBILE: Clean Interactive Segmented Toggle Over Full-Bleed Untinted Artwork */}
      <div className="relative flex min-h-[100dvh] flex-col justify-end px-4 pb-6 pt-24 md:hidden">
        <HdPicture
          key={selectedNextRiver}
          base={selectedNextRiver === 'red' ? HD.forkRed : HD.forkBlue}
          alt={
            selectedNextRiver === 'red'
              ? 'Oregon High Desert canyon river illuminated with a copper light stream'
              : 'Pacific Northwest evergreen forest river illuminated with an alpine-blue light stream'
          }
          sizes="100vw"
          loading="eager"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-100 transition-transform duration-700 ease-out"
        />
        <RiverGlow base={selectedNextRiver === 'red' ? HD.forkRed : HD.forkBlue} />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-64 bg-gradient-to-t from-[#0A0E12]/65 via-[#0A0E12]/25 to-transparent"
        />

        {/* Segmented Frosted-Glass Capsule Switcher Over Full-Bleed Artwork */}
        <div className="relative z-20 mb-4 flex justify-center">
          <div
            role="tablist"
            aria-label="Choose a river path"
            className="apple-glass-track inline-grid w-full max-w-sm grid-cols-2 gap-1 rounded-full p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedNextRiver === 'red'}
              data-testid="mobile-fork-tab-red"
              onClick={() => handleMobileSelect('red')}
              className={`apple-bubble-btn min-h-[38px] rounded-full border px-3 py-1.5 text-xs font-semibold ${
                selectedNextRiver === 'red'
                  ? 'border-[#F2845C]/80 bg-[#E0633C] text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]'
                  : 'border-transparent text-[#DCE5EE] hover:border-white/28 hover:bg-white/16 hover:text-white'
              }`}
            >
              Red River · Core AI
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={selectedNextRiver === 'blue'}
              data-testid="mobile-fork-tab-blue"
              onClick={() => handleMobileSelect('blue')}
              className={`apple-bubble-btn min-h-[38px] rounded-full border px-3 py-1.5 text-xs font-semibold ${
                selectedNextRiver === 'blue'
                  ? 'border-[#64C8F0]/80 bg-[#3AA7D6] text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]'
                  : 'border-transparent text-[#DCE5EE] hover:border-white/28 hover:bg-white/16 hover:text-white'
              }`}
            >
              Blue River · Multipliers
            </button>
          </div>
        </div>

        {/* Lower-Half Glass Card for Selected River on Mobile */}
        {selectedNextRiver === 'red' ? (
          <article className={`glass-panel relative z-20 mx-auto w-full max-w-sm rounded-2xl p-5 will-change-transform ${forkCardMotionClass}`}>
            <span className="inline-flex items-center rounded-full border border-[#F2845C]/50 bg-[#E0633C]/22 backdrop-blur-md px-2.5 py-0.5 text-xs font-semibold text-[#F2845C] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
              Best Starting Point · 99% of Local Businesses
            </span>
            <p className="mt-2 text-xs font-semibold text-[#F2845C]">Red River · Start Here</p>
            <h3 className="mt-1 text-xl font-semibold leading-tight text-[#F4F7FA]">
              Core Engine: AI Workflows &amp; Team Training
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-[#DCE5EE]">
              Close the Dabbling-to-Workflow Gap. Build your #1 workflow first with up to 3 active seats while keeping your current website.
            </p>
            <div className="mt-3.5 border-t border-white/14 pt-3">
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="text-xs text-[#BCCAD8]">Starting Rate</span>
                <span className="font-semibold tabular-nums text-[#F4F7FA]">
                  $295 Pilot · $150/seat + $50/seat/mo
                </span>
              </div>
              <p className="mt-1 text-xs leading-snug text-[#C4D2DF]">
                100% credited within 30 days · 30-Day Time-Saved Guarantee
              </p>
            </div>
            <a
              href="#path-1"
              onClick={(e) => handleEnterRiverClick(e, 'red', '#path-1')}
              className="apple-bubble-btn mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#E0633C] px-4 py-2.5 text-sm font-semibold text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] hover:bg-[#F2845C]"
            >
              <span>Enter the Red River</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </article>
        ) : (
          <article className={`glass-panel relative z-20 mx-auto w-full max-w-sm rounded-2xl p-5 will-change-transform ${forkCardMotionClass}`}>
            <p className="text-xs font-semibold text-[#64C8F0]">Blue River · Optional Add-Ons</p>
            <h3 className="mt-1.5 text-xl font-semibold leading-tight text-[#F4F7FA]">
              Path 2: Website &amp; Social Growth Multipliers
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-[#DCE5EE]">
              Add a conversion-ready site and steady weekly social, GBP updates, and automated Google reviews once Core AI proves ROI.
            </p>
            <div className="mt-3.5 border-t border-white/14 pt-3">
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="text-xs text-[#BCCAD8]">Starting Rate</span>
                <span className="font-semibold tabular-nums text-[#F4F7FA]">
                  $750 + $149/mo · $250 + $299/mo
                </span>
              </div>
              <p className="mt-1 text-xs leading-snug text-[#C4D2DF]">
                Flat stackable add-ons · $1,000 setup waived in Founding All-In
              </p>
            </div>
            <a
              href="#path-2"
              onClick={(e) => handleEnterRiverClick(e, 'blue', '#path-2')}
              className="apple-bubble-btn mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#3AA7D6] px-4 py-2.5 text-sm font-semibold text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] hover:bg-[#64C8F0]"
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
