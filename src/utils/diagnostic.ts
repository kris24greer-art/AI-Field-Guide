/**
 * Pure business logic for the 3-step "Which Path Fits Your Business?" diagnostic
 * and consultation form validation.
 */

export type TeamSize = '1-5' | '6-15' | '16+';
export type Bottleneck = 'admin' | 'leads' | 'both';
export type WebsiteStatus = 'happy' | 'upgrade';
export type ConsultationInterest = 'path-1' | 'path-2' | 'both' | 'not-sure';

export interface DiagnosticInput {
  teamSize: TeamSize;
  bottleneck: Bottleneck;
  websiteStatus: WebsiteStatus;
}

export interface DiagnosticRecommendation {
  recommendedPath: 'path-1' | 'path-2' | 'bundle';
  badgeLabel: string;
  headline: string;
  summary: string;
  setupLabel: string;
  monthlyLabel: string;
  perkNote?: string;
  weeklyHoursSaved: string;
  actionInterest: ConsultationInterest;
  accent: 'copper' | 'alpine' | 'dual';
  includedHighlights: string[];
}

export function evaluateDiagnostic(input: DiagnosticInput): DiagnosticRecommendation {
  const { teamSize, bottleneck, websiteStatus } = input;

  const needsPath1 = bottleneck === 'admin' || bottleneck === 'both';
  const needsPath2 = bottleneck === 'leads' || bottleneck === 'both' || websiteStatus === 'upgrade';

  // Case 1: Pure Path 1 (Admin bottleneck + happy with current site)
  if (needsPath1 && !needsPath2) {
    if (teamSize === '1-5') {
      return {
        recommendedPath: 'path-1',
        badgeLabel: 'Path 1 · Red River · Small Team (1–5)',
        headline: 'AI Team Training & Monthly Advisory',
        summary:
          'Keep your current website. We run a focused 1-Week AI Launch Sprint with your crew, build a private prompt library for your daily estimates and customer replies, and stay on for a 1-hour monthly session.',
        setupLabel: '$750 one-time Launch Sprint',
        monthlyLabel: '$199/mo Monthly AI Advisory',
        weeklyHoursSaved: '4–8 hrs / week across your team',
        actionInterest: 'path-1',
        accent: 'copper',
        includedHighlights: [
          'Works with your existing website and tools',
          '~3.5–4 live training hours across 5 days',
          'Private AI workspace setup (no data shared for model training)',
          '1-hour monthly Zoom advisory for the whole team',
        ],
      };
    }

    if (teamSize === '6-15') {
      return {
        recommendedPath: 'path-1',
        badgeLabel: 'Path 1 · Red River · Growing Team (6–15)',
        headline: 'AI Team Training & Monthly Advisory',
        summary:
          'Keep your current website and equip your office staff and field leads. We standardize estimating, SOP documentation, and customer follow-up, then keep managers and AI champions sharp every month.',
        setupLabel: '$1,495 one-time Launch Sprint',
        monthlyLabel: '$349/mo Monthly AI Advisory',
        weeklyHoursSaved: '10–18 hrs / week across office & leads',
        actionInterest: 'path-1',
        accent: 'copper',
        includedHighlights: [
          'Workflow audit tailored to your trade and office bottlenecks',
          'Role-specific prompt library for quotes, SOPs, and scheduling prep',
          'Live hands-on sessions for your team across 5 days',
          'Monthly advisory for managers & AI champions + recap recording',
        ],
      };
    }

    return {
      recommendedPath: 'path-1',
      badgeLabel: 'Path 1 · Red River · Larger Team (16+)',
      headline: 'Department-Wide AI Launch & Ongoing Advisory',
      summary:
        'Keep your existing web stack while rolling out practical AI habits across departments—sales, dispatch, estimating, and operations—backed by structured monthly advisory.',
      setupLabel: 'From $2,495 Launch Sprint',
      monthlyLabel: 'From $595/mo Monthly AI Advisory',
      weeklyHoursSaved: '20+ hrs / week across departments',
      actionInterest: 'path-1',
      accent: 'copper',
      includedHighlights: [
        'Department-by-department workflow audit and rollout plan',
        'Private business AI workspace governance & guardrails',
        'Custom internal playbook and manager champion coaching',
        'Monthly Zoom advisory with recordings for wider staff',
      ],
    };
  }

  // Case 2: Pure Path 2 (Leads bottleneck or site upgrade, not asking for team training)
  if (needsPath2 && !needsPath1) {
    const isLarger = teamSize === '16+';
    if (isLarger) {
      return {
        recommendedPath: 'path-2',
        badgeLabel: 'Path 2 · Blue River · Tier 3 Local Authority',
        headline: 'Full Local Authority Website & Operations Autopilot',
        summary:
          'Upgrade your online presence into a local lead engine with custom service architecture, local SEO foundation, instant text/email lead response, and Operations Autopilot.',
        setupLabel: 'From $3,995 ($2,995 Founding Partner rate)',
        monthlyLabel: 'From $895/mo',
        perkNote: 'Shared pool of 5 Founding Local Partner spots for Southern Oregon businesses.',
        weeklyHoursSaved: '8–14 hrs / week in lead chasing & follow-up',
        actionInterest: 'path-2',
        accent: 'alpine',
        includedHighlights: [
          'Custom multi-service website built for Rogue Valley search',
          'Instant automated text/email reply to web leads in seconds',
          'Operations Autopilot: unified messaging, reminders & review requests',
          'Eligible for Path 1 bundle savings anytime you add team training',
        ],
      };
    }

    return {
      recommendedPath: 'path-2',
      badgeLabel: 'Path 2 · Blue River · Tier 2 Growth',
      headline: 'Growth Website + Instant Lead Reply',
      summary:
        'Replace an outdated site and stop losing after-hours inquiries to the 42-hour industry average wait time. Prospects get an instant, helpful text/email reply while you are on the job.',
      setupLabel: '$1,995 setup ($995 Founding Partner rate)',
      monthlyLabel: '$349/mo (optional Operations Autopilot +$149/mo)',
      perkNote:
        'Founding Local Partner rate available from a shared pool of 5 Southern Oregon spots. Add Operations Autopilot ($500 setup + $149/mo) for unified messaging, reminders, and reviews.',
      weeklyHoursSaved: '5–9 hrs / week + faster lead capture',
      actionInterest: 'path-2',
      accent: 'alpine',
      includedHighlights: [
        'Fast, mobile-first local website built to generate calls & quotes',
        'Automated instant text & email lead reply 24/7',
        'Optional Operations Autopilot add-on replaces scattered apps',
        'Qualifies you for $250 off Path 1 training whenever you are ready',
      ],
    };
  }

  // Case 3: Combined Bundle (Needs both team training AND website/lead automation)
  if (teamSize === '1-5') {
    return {
      recommendedPath: 'bundle',
      badgeLabel: 'Combined Bundle · Path 2 + Path 1 Small Team',
      headline: 'Growth Website + Instant Lead Reply + AI Team Training',
      summary:
        'Capture every web lead automatically AND give your small team hours back every week on estimates, job notes, and follow-ups—with active client bundle savings built in.',
      setupLabel: '$2,495 standard ($1,495 with Founding Partner rate)',
      monthlyLabel: '$498/mo ($349/mo Tier 2 + $149/mo bundled Advisory)',
      perkNote:
        'Includes the Path 1 Bundle Perk: $250 off the $750 Launch Sprint ($500) + Small Team Monthly Advisory reduced from $199/mo to $149/mo.',
      weeklyHoursSaved: '9–15 hrs / week combined',
      actionInterest: 'both',
      accent: 'dual',
      includedHighlights: [
        'Tier 2 Growth Website + Instant Text/Email Lead Reply',
        '1-Week AI Launch Sprint with $250 active-client discount ($500)',
        'Small Team Monthly AI Advisory discounted to $149/mo',
        'Optional Operations Autopilot add-on ($500 setup + $149/mo)',
      ],
    };
  }

  if (teamSize === '6-15') {
    return {
      recommendedPath: 'bundle',
      badgeLabel: 'Combined Bundle · Path 2 + Path 1 Growing Team',
      headline: 'Growth Website + Operations Autopilot + Growing Team Training',
      summary:
        'Modernize your web presence, unify customer messaging and reminders, and train your office and field leads to save hours every week—with $250 off your Launch Sprint.',
      setupLabel: '$3,240 standard ($2,240 with Founding Partner rate)',
      monthlyLabel: '$698/mo ($349/mo Tier 2 + $349/mo Advisory)',
      perkNote:
        'Includes $250 off the $1,495 Growing Team Launch Sprint ($1,245) as an active Tier 2 client. Add Operations Autopilot for $500 setup + $149/mo.',
      weeklyHoursSaved: '14–24 hrs / week combined',
      actionInterest: 'both',
      accent: 'dual',
      includedHighlights: [
        'Tier 2 Growth Website + Instant Lead Reply',
        'Growing Team Launch Sprint with $250 bundle savings ($1,245)',
        'Monthly AI Advisory for managers & AI champions + recap',
        'Optional Operations Autopilot to consolidate scattered apps',
      ],
    };
  }

  return {
    recommendedPath: 'bundle',
    badgeLabel: 'Combined Bundle · Tier 3 Local Authority + Larger Team Training',
    headline: 'Full Local Authority + Department AI Rollout',
    summary:
      'Pair a custom local SEO and automation architecture with hands-on AI training across your departments—including $250 off your Launch Sprint as a Tier 3 partner.',
    setupLabel: 'From $6,240 ($5,240 with Founding Partner rate)',
    monthlyLabel: 'From $1,490/mo combined',
    perkNote:
      'Includes $250 off the Larger Team Launch Sprint (from $2,245) plus priority Founding Local Partner availability.',
    weeklyHoursSaved: '25+ hrs / week across teams & lead pipeline',
    actionInterest: 'both',
    accent: 'dual',
    includedHighlights: [
      'Tier 3 Full Local Authority website, SEO & end-to-end automation',
      'Department-wide AI Launch Sprint ($250 bundle discount applied)',
      'Ongoing monthly Zoom advisory for managers & department leads',
      'Shared pool of 5 Founding Local Partner spots in Southern Oregon',
    ],
  };
}

export interface Path1PricingView {
  teamLabel: string;
  sprintPrice: string;
  standardSprintPrice: string;
  monthlyPrice: string;
  standardMonthlyPrice: string;
  savingsBadge: string | null;
  advisoryFormat: string;
}

export function computePath1BendPricing(
  teamSize: TeamSize,
  isBundleClient: boolean
): Path1PricingView {
  if (teamSize === '1-5') {
    return {
      teamLabel: 'Small Team (1–5 people)',
      sprintPrice: isBundleClient ? '$500' : '$750',
      standardSprintPrice: '$750',
      monthlyPrice: isBundleClient ? '$149/mo' : '$199/mo',
      standardMonthlyPrice: '$199/mo',
      savingsBadge: isBundleClient ? 'Bundle perk active: $250 off sprint + $50/mo off advisory' : null,
      advisoryFormat: 'Whole team joins the 1-hour monthly Zoom session.',
    };
  }

  if (teamSize === '6-15') {
    return {
      teamLabel: 'Growing Team (6–15 people)',
      sprintPrice: isBundleClient ? '$1,245' : '$1,495',
      standardSprintPrice: '$1,495',
      monthlyPrice: '$349/mo',
      standardMonthlyPrice: '$349/mo',
      savingsBadge: isBundleClient ? 'Bundle perk active: $250 off Launch Sprint' : null,
      advisoryFormat: 'Managers & AI champions live + recording/recap for wider staff.',
    };
  }

  return {
    teamLabel: 'Larger Team (16+ people)',
    sprintPrice: isBundleClient ? 'From $2,245' : 'From $2,495',
    standardSprintPrice: 'From $2,495',
    monthlyPrice: 'From $595/mo',
    standardMonthlyPrice: 'From $595/mo',
    savingsBadge: isBundleClient ? 'Bundle perk active: $250 off Launch Sprint' : null,
    advisoryFormat: 'Department leads & AI champions live + full internal recap.',
  };
}

export interface CostOfWaitingEstimate {
  adminHoursPerWeek: number;
  missedLeadsPerWeek: number;
  annualAdminHours: number;
  reclaimableHoursMin: number;
  reclaimableHoursMax: number;
  annualMissedLeads: number;
}

/**
 * Computes illustrative annual admin hours, realistic reclaimable range (~35%–50%),
 * and annual delayed/missed inquiries based on a 50-working-week year.
 */
export function computeCostOfWaiting(
  adminHoursPerWeek: number,
  missedLeadsPerWeek: number
): CostOfWaitingEstimate {
  const safeAdmin = Math.min(30, Math.max(2, Math.round(Number.isFinite(adminHoursPerWeek) ? adminHoursPerWeek : 8)));
  const safeLeads = Math.min(20, Math.max(1, Math.round(Number.isFinite(missedLeadsPerWeek) ? missedLeadsPerWeek : 5)));
  const annualAdminHours = safeAdmin * 50;
  return {
    adminHoursPerWeek: safeAdmin,
    missedLeadsPerWeek: safeLeads,
    annualAdminHours,
    reclaimableHoursMin: Math.round(annualAdminHours * 0.35),
    reclaimableHoursMax: Math.round(annualAdminHours * 0.5),
    annualMissedLeads: safeLeads * 50,
  };
}

export interface ConsultationFormValues {
  fullName: string;
  businessName: string;
  contact: string;
  interest: ConsultationInterest;
  note: string;
}

export interface ConsultationFormErrors {
  fullName?: string;
  businessName?: string;
  contact?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_DIGIT_MIN = 7;

export function isValidEmailOrPhone(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (EMAIL_PATTERN.test(trimmed)) return true;

  // Check if it looks like a phone number (only digits, spaces, parentheses, dots, dashes, optional leading +)
  if (/^[+\d\s().-]+$/.test(trimmed)) {
    const digits = trimmed.replace(/\D/g, '');
    return digits.length >= PHONE_DIGIT_MIN && digits.length <= 15;
  }
  return false;
}

export function validateConsultationForm(values: ConsultationFormValues): ConsultationFormErrors {
  const errors: ConsultationFormErrors = {};

  if (values.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }

  if (values.businessName.trim().length < 2) {
    errors.businessName = 'Please enter your business name.';
  }

  if (!values.contact.trim()) {
    errors.contact = 'Please enter an email address or phone number.';
  } else if (!isValidEmailOrPhone(values.contact)) {
    errors.contact = 'Enter a valid email address or 10-digit phone number.';
  }

  return errors;
}

export function formatInterestLabel(interest: ConsultationInterest): string {
  switch (interest) {
    case 'path-1':
      return 'Path 1: AI Team Training';
    case 'path-2':
      return 'Path 2: Website & Automation';
    case 'both':
      return 'Both (Bundle)';
    case 'not-sure':
      return 'Not Sure Yet';
  }
}

export function buildConsultationMailto(values: ConsultationFormValues): string {
  const subject = `15-Min AI Field Guide Call — ${values.businessName.trim() || 'Local Business'}`;
  const lines = [
    `Name: ${values.fullName.trim()}`,
    `Business: ${values.businessName.trim()}`,
    `Best Contact: ${values.contact.trim()}`,
    `Interested In: ${formatInterestLabel(values.interest)}`,
    values.note.trim() ? `Notes: ${values.note.trim()}` : '',
  ].filter(Boolean);

  return `mailto:Kris@kcgconsultingor.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    lines.join('\n')
  )}`;
}
