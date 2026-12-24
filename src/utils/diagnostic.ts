/**
 * Pure business logic for Path 1 team pricing, the multi-select Bottom Lake
 * Bundle & Fit Builder, Cost-of-Waiting calculator, and consultation form validation.
 */

export type TeamSize = '1-5' | '6-15' | '16+';
export type WebsiteTier = 'tier-1' | 'tier-2' | 'tier-3';
export type RateMode = 'founding' | 'standard';
export type ConsultationInterest = 'path-1' | 'path-2' | 'both' | 'not-sure';

export interface BundleBuilderInput {
  teamSize: TeamSize;
  includePath1: boolean;
  includePath2: boolean;
  includeWebsite: boolean;
  websiteTier: WebsiteTier;
  rateMode: RateMode;
}

export interface BundleRecommendation {
  badgeLabel: string;
  headline: string;
  summary: string;
  setupLabel: string;
  monthlyLabel: string;
  perkApplied: boolean;
  perkNote?: string;
  actionInterest: ConsultationInterest;
  accent: 'copper' | 'alpine' | 'dual';
  includedItems: string[];
}

const PATH_1_RATES: Record<TeamSize, { sprint: number; monthly: number; isFrom: boolean; label: string }> = {
  '1-5': { sprint: 750, monthly: 199, isFrom: false, label: 'Small Team (1–5)' },
  '6-15': { sprint: 1495, monthly: 349, isFrom: false, label: 'Growing Team (6–15)' },
  '16+': { sprint: 2495, monthly: 595, isFrom: true, label: 'Larger Team (16+)' },
};

const WEBSITE_RATES: Record<
  WebsiteTier,
  { standardSetup: number; foundingSetup: number; monthly: number; isFrom: boolean; label: string }
> = {
  'tier-1': {
    standardSetup: 1295,
    foundingSetup: 495,
    monthly: 149,
    isFrom: false,
    label: 'Tier 1 · Essential Website',
  },
  'tier-2': {
    standardSetup: 1995,
    foundingSetup: 995,
    monthly: 349,
    isFrom: false,
    label: 'Tier 2 · Growth + Instant Lead Reply',
  },
  'tier-3': {
    standardSetup: 3995,
    foundingSetup: 2995,
    monthly: 895,
    isFrom: true,
    label: 'Tier 3 · Full Local Authority',
  },
};

const PATH_2_AUTOPILOT = { setup: 500, monthly: 149 };

function formatDollars(amount: number, isFrom: boolean, suffix = ''): string {
  const formatted = `$${amount.toLocaleString('en-US')}${suffix}`;
  return isFrom ? `From ${formatted}` : formatted;
}

/**
 * Evaluates any combination of Path 1 (Training), Path 2 (Operations Autopilot),
 * and Local Website Tiers (1/2/3) under Founding Partner or Standard pricing,
 * automatically applying the Active Tier 2/3 Client Bundle Perk when unlocked.
 */
export function evaluateBundleSelection(input: BundleBuilderInput): BundleRecommendation {
  const { teamSize, includePath1, includePath2, includeWebsite, websiteTier, rateMode } = input;

  if (!includePath1 && !includePath2 && !includeWebsite) {
    return {
      badgeLabel: 'Pick 1 or more options on the left',
      headline: 'Build Your Exact AI & Website Plan',
      summary: 'Toggle any combination of Team Training, AI Automation, or a Local Website to see transparent flat pricing.',
      setupLabel: '$0 selected',
      monthlyLabel: '$0/mo',
      perkApplied: false,
      actionInterest: 'not-sure',
      accent: 'dual',
      includedItems: ['Free 15-minute call to map your highest-payback starting point'],
    };
  }

  const p1 = PATH_1_RATES[teamSize];
  const web = WEBSITE_RATES[websiteTier];

  const qualifiesForBundlePerk =
    includePath1 && includeWebsite && (websiteTier === 'tier-2' || websiteTier === 'tier-3');

  let setupTotal = 0;
  let monthlyTotal = 0;
  let isFromSetup = false;
  let isFromMonthly = false;
  const includedItems: string[] = [];

  if (includeWebsite) {
    const webSetup = rateMode === 'founding' ? web.foundingSetup : web.standardSetup;
    setupTotal += webSetup;
    monthlyTotal += web.monthly;
    if (web.isFrom) {
      isFromSetup = true;
      isFromMonthly = true;
    }
    includedItems.push(
      `${web.label} (${formatDollars(webSetup, web.isFrom)} + ${formatDollars(web.monthly, web.isFrom, '/mo')})`
    );
  }

  if (includePath2) {
    if (includeWebsite && websiteTier === 'tier-3') {
      includedItems.push('Path 2 · Operations Autopilot (Included with Tier 3 — $0 extra)');
    } else {
      setupTotal += PATH_2_AUTOPILOT.setup;
      monthlyTotal += PATH_2_AUTOPILOT.monthly;
      includedItems.push('Path 2 · Operations Autopilot ($500 setup + $149/mo)');
    }
  }

  if (includePath1) {
    const sprintCost = qualifiesForBundlePerk ? p1.sprint - 250 : p1.sprint;
    const advisoryCost = qualifiesForBundlePerk && teamSize === '1-5' ? 149 : p1.monthly;
    setupTotal += sprintCost;
    monthlyTotal += advisoryCost;
    if (p1.isFrom) {
      isFromSetup = true;
      isFromMonthly = true;
    }
    includedItems.push(
      `Path 1 · ${p1.label} (${formatDollars(sprintCost, p1.isFrom)} sprint + ${formatDollars(advisoryCost, p1.isFrom, '/mo')})`
    );
  }

  const selectedCount = Number(includePath1) + Number(includePath2) + Number(includeWebsite);

  let badgeLabel = 'Custom Bundle';
  let headline = 'Combined AI & Website Plan';
  let summary = 'Your exact selected modules combined with transparent flat-rate pricing.';
  let accent: 'copper' | 'alpine' | 'dual' = 'dual';
  let actionInterest: ConsultationInterest = 'both';

  if (selectedCount === 1) {
    if (includePath1) {
      badgeLabel = `Path 1 · ${p1.label}`;
      headline = 'AI Team Training & Monthly Advisory';
      summary = 'Keep your existing setup. Train your crew in 1 week and stay sharp with a 1-hr monthly session.';
      accent = 'copper';
      actionInterest = 'path-1';
    } else if (includePath2) {
      badgeLabel = 'Path 2 · Operations Autopilot';
      headline = 'AI Automation & Operations Autopilot';
      summary = 'Connect instant lead follow-up (<5 min), CRM-to-scheduling sync, and invoice/review triggers into your current setup.';
      accent = 'alpine';
      actionInterest = 'path-2';
    } else {
      badgeLabel = web.label;
      headline =
        websiteTier === 'tier-1'
          ? 'Essential Local Website'
          : websiteTier === 'tier-2'
          ? 'Growth Website + Instant Lead Reply'
          : 'Full Local Authority Website';
      summary =
        rateMode === 'founding'
          ? 'Founding Local Partner pricing (5 Southern Oregon spots) for a fast, high-converting local site.'
          : 'Standard setup pricing for a fast, mobile-first Southern Oregon website.';
      accent = 'alpine';
      actionInterest = 'both';
    }
  } else {
    badgeLabel = qualifiesForBundlePerk ? 'Active-Client Bundle · Perk Unlocked' : 'Custom Multi-Path Bundle';
    if (includeWebsite && includePath1 && includePath2) {
      headline = 'Complete Website + Automation + Team Training';
      summary = 'Every lever working together: modern site, automated lead follow-up, and a trained crew.';
    } else if (includeWebsite && includePath1) {
      headline = `${web.label.split('·')[0].trim()} Website + AI Team Training`;
      summary = 'Capture more local leads online while saving your team hours every week on quotes and admin.';
    } else if (includeWebsite && includePath2) {
      headline = `${web.label.split('·')[0].trim()} Website + Operations Autopilot`;
      summary = 'Pair a fast local site with instant missed-call & web-lead follow-up, scheduling sync, and review triggers.';
    } else {
      headline = 'AI Team Training + Operations Autopilot';
      summary = 'Keep your current website—train your crew and automate lead replies & follow-up together.';
    }
  }

  let perkNote: string | undefined;
  if (qualifiesForBundlePerk) {
    perkNote =
      teamSize === '1-5'
        ? 'Bundle Perk Applied: $250 off Launch Sprint + Small Team Advisory reduced from $199/mo to $149/mo.'
        : 'Bundle Perk Applied: $250 off your Path 1 Launch Sprint as an active Tier 2/3 client.';
  } else if (includeWebsite && rateMode === 'founding') {
    perkNote = 'Founding Local Partner rate applied (shared pool of 5 Southern Oregon spots).';
  }

  return {
    badgeLabel,
    headline,
    summary,
    setupLabel: `${formatDollars(setupTotal, isFromSetup)} setup`,
    monthlyLabel: formatDollars(monthlyTotal, isFromMonthly, '/mo'),
    perkApplied: qualifiesForBundlePerk,
    perkNote,
    actionInterest,
    accent,
    includedItems,
  };
}

export interface Path1PricingView {
  teamLabel: string;
  sprintPrice: string;
  monthlyPrice: string;
  advisoryFormat: string;
}

export function computePath1BendPricing(teamSize: TeamSize): Path1PricingView {
  if (teamSize === '1-5') {
    return {
      teamLabel: 'Small Team (1–5 people)',
      sprintPrice: '$750',
      monthlyPrice: '$199/mo',
      advisoryFormat: 'Whole team joins the 1-hr monthly Zoom session.',
    };
  }

  if (teamSize === '6-15') {
    return {
      teamLabel: 'Growing Team (6–15 people)',
      sprintPrice: '$1,495',
      monthlyPrice: '$349/mo',
      advisoryFormat: 'Managers & AI champions live + recording/recap for wider staff.',
    };
  }

  return {
    teamLabel: 'Larger Team (16+ people)',
    sprintPrice: 'From $2,495',
    monthlyPrice: 'From $595/mo',
    advisoryFormat: 'Department leads & champions live + full internal recap.',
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
  consentAccepted: boolean;
}

export interface ConsultationFormErrors {
  fullName?: string;
  businessName?: string;
  contact?: string;
  consentAccepted?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_DIGIT_MIN = 7;

export function isValidEmailOrPhone(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (EMAIL_PATTERN.test(trimmed)) return true;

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

  if (!values.consentAccepted) {
    errors.consentAccepted = 'Please agree to the Privacy Policy and Terms of Service so Kris can follow up on your request.';
  }

  return errors;
}

export function formatInterestLabel(interest: ConsultationInterest): string {
  switch (interest) {
    case 'path-1':
      return 'Path 1: AI Team Training';
    case 'path-2':
      return 'Path 2: AI Automation & Workflows';
    case 'both':
      return 'Bundle (AI + Website)';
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
