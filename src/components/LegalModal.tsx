import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { CONTACT_INFO } from '../data/fieldGuideContent';

export type LegalPolicyKey = 'privacy' | 'terms' | 'disclaimer' | 'accessibility';

interface LegalModalProps {
  activePolicy: LegalPolicyKey | null;
  onClose: () => void;
}

interface PolicyDocument {
  title: string;
  updated: string;
  sections: Array<{ heading: string; body: string }>;
}

const LEGAL_DOCUMENTS: Record<LegalPolicyKey, PolicyDocument> = {
  privacy: {
    title: 'Privacy Policy',
    updated: 'Effective 2026 · KCG Consulting (Central Point, Oregon)',
    sections: [
      {
        heading: '1. Minimal Data Collection',
        body: 'This AI Field Guide collects only the contact details you voluntarily enter in the consultation form (your name, business name, email or phone number, selected interest, and optional note). We do not collect sensitive personal financial records, social security numbers, or behavioral ad profiles.',
      },
      {
        heading: '2. Zero Third-Party Ad Trackers or Data Resale',
        body: 'We do not run third-party advertising pixels, cross-site tracking cookies, or retargeting scripts. Your contact details are never sold, rented, or shared with lead brokers or outside marketing lists, and we never feed your private business data into public AI training models.',
      },
      {
        heading: '3. How We Use Your Consultation Request',
        body: 'When you request a free 30-minute discovery coffee and check the consent box, Kris Greer at KCG Consulting uses your information solely to follow up on your inquiry by email, phone, or SMS. You can reply STOP at any time to opt out of SMS.',
      },
      {
        heading: '4. Data Access & Deletion Requests',
        body: `You may request access to or permanent deletion of any information you have shared with us at any time by emailing ${CONTACT_INFO.email} or calling ${CONTACT_INFO.phoneDisplay}.`,
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    updated: 'Effective 2026 · KCG Consulting (Central Point, Oregon)',
    sections: [
      {
        heading: '1. Informational Field Guide',
        body: 'The content published at ai.kcgconsultingor.com is an educational overview of KCG Consulting services, workflows, and published third-party research. Reading this site or submitting an inquiry does not establish a client-consultant agreement until a written scope is approved.',
      },
      {
        heading: '2. Transparent Pricing & Pilot Guarantee',
        body: 'Published pricing, Core-Team Pilot ($295, up to 3 active seats, 100% credited within 30 days, conditional 30-Day Time-Saved Guarantee requiring 14-day team use and a 7-day fix-first window), and Founding Local Partner All-In Bundle availability (5 spots total) are confirmed in writing at scoping.',
      },
      {
        heading: '3. Acceptable Use & Intellectual Property',
        body: 'All original copy, interactive tools, and visual presentations on this field guide belong to KCG Consulting. You may share links to this guide freely, but may not republish or resell its content as your own.',
      },
      {
        heading: '4. Governing Law',
        body: 'These terms and any disputes arising from use of this website are governed by the laws of the State of Oregon, without regard to conflict-of-law principles.',
      },
    ],
  },
  disclaimer: {
    title: 'AI & Results Disclaimer',
    updated: 'Effective 2026 · KCG Consulting (Central Point, Oregon)',
    sections: [
      {
        heading: '1. Third-Party Research Benchmarks Only',
        body: 'All cited statistics and benchmarks (U.S. Chamber of Commerce 2026, Ipsos / U.S. Chamber Foundation May 2026, Intuit QuickBooks May 2026, U.S. Census Bureau BTOS Nov 2026, BrightLocal 2026, and Metricool 2026) are published third-party research figures provided strictly for informational context. They are not guaranteed financial, revenue, or social-growth outcomes for any individual business.',
      },
      {
        heading: '2. Fictional Scenario Disclosure',
        body: 'Local business examples referenced in this guide—such as "Rogue Valley Hearth & Patio" and "Applegate Ridge Plumbing"—are clearly labeled fictional composites built to illustrate realistic Southern Oregon workflows without exposing private client records.',
      },
      {
        heading: '3. Human Oversight & Safe AI Operations',
        body: 'AI tools and automated workflows can make mistakes and must operate with clear human review, business-specific guardrails, and privacy hygiene. KCG Consulting does not provide legal, tax, accounting, or medical advice.',
      },
    ],
  },
  accessibility: {
    title: 'Accessibility Statement',
    updated: 'Effective 2026 · KCG Consulting (Central Point, Oregon)',
    sections: [
      {
        heading: '1. WCAG 2.1 AA Commitment',
        body: 'KCG Consulting is committed to making ai.kcgconsultingor.com accessible and usable for every Southern Oregon visitor, targeting Web Content Accessibility Guidelines (WCAG) 2.1 Level AA standards.',
      },
      {
        heading: '2. Built-In Keyboard & Motion Support',
        body: 'This field guide includes a Skip to Main Content link, full keyboard navigation with visible focus rings, accessible modal dialogs with focus trapping and Escape dismissal, high-contrast frosted reading cards, and automatic reduced-motion support when your device prefers reduced motion.',
      },
      {
        heading: '3. Feedback & Direct Assistance',
        body: `If you encounter an accessibility barrier or need any information in an alternative format, please contact ${CONTACT_INFO.founder} directly at ${CONTACT_INFO.email} or ${CONTACT_INFO.phoneDisplay} (Central Point, OR) and we will assist you promptly.`,
      },
    ],
  },
};

export const LegalModal: React.FC<LegalModalProps> = ({ activePolicy, onClose }) => {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!activePolicy) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [activePolicy, onClose]);

  if (!activePolicy) return null;

  const doc = LEGAL_DOCUMENTS[activePolicy];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0A0E12]/78 p-4 sm:p-6 backdrop-blur-sm"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="legal-modal-title"
        data-testid={`legal-modal-${activePolicy}`}
        className="glass-panel relative flex max-h-[85dvh] w-full max-w-2xl flex-col rounded-2xl shadow-[0_28px_80px_rgba(0,0,0,0.7)]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/16 px-6 py-5">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#64C8F0]">{doc.updated}</p>
            <h2
              id="legal-modal-title"
              className="mt-1 text-xl sm:text-2xl font-semibold tracking-[-0.018em] text-[#F4F7FA]"
            >
              {doc.title}
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={`Close ${doc.title}`}
            data-testid="legal-modal-close"
            className="apple-glass-pill inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#F4F7FA] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5 space-y-5">
          {doc.sections.map((section) => (
            <section key={section.heading}>
              <h3 className="text-sm sm:text-[15px] font-semibold text-[#F4F7FA]">
                {section.heading}
              </h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-[#DCE5EE]">{section.body}</p>
            </section>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/16 px-6 py-4">
          <p className="text-xs text-[#C4D2DF]">
            KCG Consulting · Central Point, OR · {CONTACT_INFO.email}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="apple-bubble-btn inline-flex min-h-[40px] items-center justify-center rounded-full bg-[#F4F7FA] px-5 py-2 text-xs sm:text-sm font-semibold text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
