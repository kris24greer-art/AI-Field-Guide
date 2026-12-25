import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, Play, Square, X } from 'lucide-react';
import { CONTACT_INFO } from '../data/fieldGuideContent';
import { springScrollToHash } from '../utils/magneticScroll';
import { useGuidedTourContext } from './GuidedTourUI';

type NavPillKey = 'why-ai' | 'path-1' | 'path-2' | 'find-your-fit' | 'main-site';

const NAV_LINKS: Array<{ key: Exclude<NavPillKey, 'main-site'>; label: string; href: string }> = [
  { key: 'why-ai', label: 'Why AI', href: '#why-ai' },
  { key: 'path-1', label: 'Path 1: Training', href: '#path-1' },
  { key: 'path-2', label: 'Path 2: Automation', href: '#path-2' },
  { key: 'find-your-fit', label: 'Find Your Fit', href: '#find-your-fit' },
];

interface PillMetrics {
  left: number;
  width: number;
  visible: boolean;
}

export const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<Exclude<NavPillKey, 'main-site'> | null>(null);
  const [hoveredKey, setHoveredKey] = useState<NavPillKey | null>(null);
  const [pillMetrics, setPillMetrics] = useState<PillMetrics>({
    left: 0,
    width: 0,
    visible: false,
  });

  const navLinkRefs = useRef<Partial<Record<NavPillKey, HTMLAnchorElement | null>>>({});
  const headerRef = useRef<HTMLElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const tour = useGuidedTourContext();

  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMobileOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setMobileOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [mobileOpen]);

  const activePillKey: NavPillKey | null = hoveredKey ?? activeSection;

  const measurePill = useCallback((targetKey: NavPillKey | null) => {
    if (!targetKey) {
      setPillMetrics((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    const linkEl = navLinkRefs.current[targetKey];
    if (!linkEl) {
      setPillMetrics((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    const nextLeft = linkEl.offsetLeft;
    const nextWidth = linkEl.offsetWidth;
    if (nextWidth <= 0) return;

    setPillMetrics((prev) =>
      prev.left === nextLeft && prev.width === nextWidth && prev.visible
        ? prev
        : { left: nextLeft, width: nextWidth, visible: true }
    );
  }, []);

  useEffect(() => {
    const syncScrollState = () => {
      const y = window.scrollY || 0;
      setScrolled(y > 24);

      // Determine active section in viewport for resting navbar glass pill
      const anchorLine = y + window.innerHeight * 0.34;
      const sectionIds: Array<Exclude<NavPillKey, 'main-site'>> = [
        'why-ai',
        'path-1',
        'path-2',
        'find-your-fit',
      ];

      let matched: Exclude<NavPillKey, 'main-site'> | null = null;
      let bestTop = -Infinity;

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const top = rect.top + y;
        const bottom = top + rect.height;
        if (anchorLine >= top && anchorLine < bottom && top > bestTop) {
          bestTop = top;
          matched = id;
        }
      }

      setActiveSection(matched);
    };

    syncScrollState();
    window.addEventListener('scroll', syncScrollState, { passive: true });
    window.addEventListener('resize', syncScrollState, { passive: true });
    return () => {
      window.removeEventListener('scroll', syncScrollState);
      window.removeEventListener('resize', syncScrollState);
    };
  }, []);

  useLayoutEffect(() => {
    measurePill(activePillKey);
  }, [activePillKey, measurePill]);

  useEffect(() => {
    const handleResize = () => measurePill(activePillKey);
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, [activePillKey, measurePill]);

  const handleAnchorJump = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (springScrollToHash(href)) {
      event.preventDefault();
    }
    setMobileOpen(false);
  };

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <header
      ref={headerRef}
      data-testid="site-navbar"
      data-scrolled={scrolled ? 'true' : 'false'}
      className={`apple-glass-nav fixed top-0 inset-x-0 z-50 border-b border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.20),0_8px_28px_rgba(0,0,0,0.28)] transition-colors duration-300 ${
        scrolled || mobileOpen ? 'bg-[#0A0E12]/95' : 'bg-[#0A0E12]/82'
      }`}
    >
      <div className="mx-auto max-w-7xl px-3 sm:px-5 lg:px-6">
        <div className="flex h-14 items-center justify-between gap-2 sm:gap-4 lg:gap-5">
          {/* Zone 1: Sibling KCG Monogram + Single-Line Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => handleAnchorJump(e, '#top')}
            className="nav-link-shadow inline-flex min-w-0 lg:shrink-0 items-center gap-2 sm:gap-2.5 text-sm sm:text-[15px] font-semibold tracking-tight text-[#F4F7FA] hover:text-white transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] rounded-md"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 64 64"
              width="24"
              height="24"
              aria-hidden="true"
              className="h-6 w-6 shrink-0 rounded-[5px] ring-1 ring-white/20"
            >
              <rect width="64" height="64" rx="10" fill="#18181B" />
              <path
                d="M15 15v27M15 28.5L27.5 15M19.5 23.8L29 42"
                stroke="#F8F6F1"
                strokeWidth="3.8"
                strokeLinecap="square"
                fill="none"
              />
              <path
                d="M48.5 19a11.5 11.5 0 1 0 0 19v-7.5h-8.5"
                stroke="#F8F6F1"
                strokeWidth="3.8"
                strokeLinecap="square"
                fill="none"
              />
              <rect x="13" y="50" width="18" height="4" rx="2" fill="#C25E2C" />
              <rect x="33" y="50" width="18" height="4" rx="2" fill="#38BDF8" />
            </svg>
            <span className="truncate">
              <span className="sm:hidden">KCG · AI Field Guide</span>
              <span className="hidden sm:inline">KCG Consulting · AI Field Guide</span>
            </span>
          </a>

          {/* Zone 2: Desktop Single-Line Nav Links with Shared Bubbly Gliding Glass Pill */}
          <nav
            aria-label="Primary navigation"
            onMouseLeave={() => setHoveredKey(null)}
            className="relative hidden lg:flex items-center gap-1 text-[13.5px] font-medium text-[#F4F7FA]"
          >
            {/* Shared sliding glass highlight pill */}
            <span
              aria-hidden="true"
              data-testid="nav-hover-pill"
              data-target={activePillKey ?? ''}
              data-hovered={hoveredKey ? 'true' : 'false'}
              className="nav-glass-pill pointer-events-none absolute top-1/2 left-0 h-8 rounded-full border border-white/22 bg-white/14 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]"
              style={{
                width: `${pillMetrics.width}px`,
                opacity: pillMetrics.visible ? 1 : 0,
                transform: `translate3d(${pillMetrics.left}px, -50%, 0) scale(${
                  hoveredKey ? 1.03 : 1
                })`,
              }}
            />

            {NAV_LINKS.map((link) => {
              const isHighlighted = activePillKey === link.key;
              return (
                <a
                  key={link.href}
                  ref={(el) => {
                    navLinkRefs.current[link.key] = el;
                  }}
                  href={link.href}
                  data-testid={`nav-link-${link.key}`}
                  onClick={(e) => handleAnchorJump(e, link.href)}
                  onMouseEnter={() => setHoveredKey(link.key)}
                  onFocus={() => setHoveredKey(link.key)}
                  onBlur={() => setHoveredKey((prev) => (prev === link.key ? null : prev))}
                  className={`nav-link-shadow relative z-10 inline-flex items-center rounded-full px-2.5 xl:px-3.5 py-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] ${
                    isHighlighted ? 'text-white' : 'text-[#F4F7FA] hover:text-white'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}

            <a
              ref={(el) => {
                navLinkRefs.current['main-site'] = el;
              }}
              href={CONTACT_INFO.mainSiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="nav-link-main-site"
              onMouseEnter={() => setHoveredKey('main-site')}
              onFocus={() => setHoveredKey('main-site')}
              onBlur={() => setHoveredKey((prev) => (prev === 'main-site' ? null : prev))}
              className={`nav-link-shadow relative z-10 inline-flex items-center gap-1 rounded-full px-2.5 xl:px-3.5 py-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] ${
                activePillKey === 'main-site' ? 'text-white' : 'text-[#DCE5EE] hover:text-white'
              }`}
            >
              <span>kcgconsultingor.com</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </nav>

          {/* Zone 3: Guided Tour Pill + Primary Action + Mobile Menu Toggle */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              data-tour-control="true"
              data-testid="nav-tour-toggle"
              aria-pressed={Boolean(tour?.isActive)}
              aria-label={tour?.isActive ? 'Stop Guided Tour' : 'Start Guided Tour'}
              onClick={() => {
                if (!tour) return;
                if (tour.isActive) {
                  tour.stopTour();
                } else {
                  tour.startTour();
                }
              }}
              className={`apple-glass-pill nav-link-shadow inline-flex min-h-[34px] items-center justify-center gap-1.5 rounded-full px-2.5 sm:px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] ${
                tour?.isActive
                  ? 'border-[#64C8F0]/55 text-white'
                  : 'text-[#F4F7FA] hover:text-white'
              }`}
            >
              {tour?.isActive ? (
                <>
                  <Square className="h-3 w-3 fill-current text-[#64C8F0]" aria-hidden="true" />
                  <span>Stop Tour</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3 fill-current text-[#64C8F0]" aria-hidden="true" />
                  <span>Tour</span>
                </>
              )}
            </button>

            <a
              href="#book-call"
              onClick={(e) => handleAnchorJump(e, '#book-call')}
              className="apple-bubble-btn hidden sm:inline-flex items-center justify-center rounded-full bg-[#F4F7FA] px-4 py-1.5 text-xs font-semibold text-[#0A0E12] shadow-[0_4px_14px_rgba(0,0,0,0.3)] hover:bg-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0E12]"
            >
              Book 15-Min Call
            </a>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="apple-glass-pill inline-flex lg:hidden h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#F4F7FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0]"
            >
              {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-white/15 bg-[#0A0E12]/94 px-4 py-4 space-y-1"
        >
          <div className="mx-auto max-w-6xl space-y-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleAnchorJump(e, link.href)}
                className="flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-medium text-[#F4F7FA] hover:bg-white/10 transition-colors"
              >
                {link.label}
              </a>
            ))}
            <a
              href={CONTACT_INFO.mainSiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleLinkClick}
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 text-sm font-medium text-[#DCE5EE] hover:bg-white/10 hover:text-white transition-colors"
            >
              <span>Main Website (kcgconsultingor.com)</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
            <div className="pt-2 flex flex-col gap-2">
              <button
                type="button"
                data-tour-control="true"
                data-testid="mobile-nav-tour-toggle"
                onClick={() => {
                  setMobileOpen(false);
                  if (!tour) return;
                  if (tour.isActive) {
                    tour.stopTour();
                  } else {
                    tour.startTour();
                  }
                }}
                className="apple-glass-pill flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-[#F4F7FA] hover:text-white transition-colors"
              >
                {tour?.isActive ? (
                  <>
                    <Square className="h-3.5 w-3.5 fill-current text-[#64C8F0]" aria-hidden="true" />
                    <span>Stop Guided Tour</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current text-[#64C8F0]" aria-hidden="true" />
                    <span>Start Guided Tour</span>
                  </>
                )}
              </button>
              <a
                href="#book-call"
                onClick={(e) => handleAnchorJump(e, '#book-call')}
                className="flex min-h-[44px] w-full items-center justify-center rounded-full bg-[#F4F7FA] px-4 py-2.5 text-sm font-semibold text-[#0A0E12] hover:bg-white transition-colors"
              >
                Book 15-Min Call
              </a>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
};
