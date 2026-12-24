import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { CONTACT_INFO } from '../data/fieldGuideContent';
import { springScrollToHash } from '../utils/magneticScroll';

const NAV_LINKS = [
  { label: 'Why AI', href: '#why-ai' },
  { label: 'Path 1: Training', href: '#path-1' },
  { label: 'Path 2: Automation', href: '#path-2' },
  { label: 'Find Your Fit', href: '#find-your-fit' },
];

export const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 28);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
    <header className="fixed top-0 inset-x-0 z-50 px-4 pt-3 sm:px-6 sm:pt-4 pointer-events-none">
      <div
        className={`pointer-events-auto mx-auto max-w-6xl rounded-xl border transition-all duration-200 ${
          scrolled || mobileOpen
            ? 'bg-[#0C1116]/85 backdrop-blur-xl border-white/14 shadow-[0_12px_40px_rgba(0,0,0,0.45)]'
            : 'bg-[#0C1116]/52 backdrop-blur-md border-white/10'
        }`}
      >
        <div className="flex h-14 items-center justify-between gap-4 px-4 sm:px-5 lg:gap-8">
          {/* Zone 1: Sibling KCG Monogram + Single-Line Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => handleAnchorJump(e, '#top')}
            className="inline-flex items-center gap-2.5 text-sm sm:text-[15px] font-semibold tracking-tight text-[#F4F6F8] hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] rounded-md"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 64 64"
              width="24"
              height="24"
              aria-hidden="true"
              className="h-6 w-6 shrink-0 rounded-[5px] ring-1 ring-white/15"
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
            <span>KCG Consulting · AI Field Guide</span>
          </a>

          {/* Zone 2: Concise Single-Line Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 text-[13.5px] font-medium text-[#A3B1BD]"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleAnchorJump(e, link.href)}
                className="py-1 hover:text-[#F4F6F8] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] rounded"
              >
                {link.label}
              </a>
            ))}
            <a
              href={CONTACT_INFO.mainSiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 py-1 text-[#A3B1BD]/85 hover:text-[#F4F6F8] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] rounded"
            >
              <span>kcgconsultingor.com</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
            </a>
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Menu Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href="#book-call"
              onClick={(e) => handleAnchorJump(e, '#book-call')}
              className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#F4F6F8] px-4 py-2 text-xs font-semibold text-[#0A0E12] hover:bg-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0E12]"
            >
              Book 15-Min Call
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-lg border border-white/12 bg-white/5 text-[#F4F6F8] hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0]"
            >
              {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            className="lg:hidden border-t border-white/10 px-4 py-4 space-y-1"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleAnchorJump(e, link.href)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-[#F4F6F8] hover:bg-white/8 transition-colors"
              >
                {link.label}
              </a>
            ))}
            <a
              href={CONTACT_INFO.mainSiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleLinkClick}
              className="flex min-h-[44px] items-center justify-between rounded-lg px-3 text-sm font-medium text-[#A3B1BD] hover:bg-white/8 hover:text-[#F4F6F8] transition-colors"
            >
              <span>Main Website (kcgconsultingor.com)</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <div className="pt-2">
              <a
                href="#book-call"
                onClick={(e) => handleAnchorJump(e, '#book-call')}
                className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#F4F6F8] px-4 py-2.5 text-sm font-semibold text-[#0A0E12] hover:bg-white transition-colors"
              >
                Book 15-Min Call
              </a>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
};
