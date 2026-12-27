/**
 * Pure business logic for KCG Consulting's Core-plus-Multipliers pricing model,
 * Founding Local Partner All-In Bundle (5 spots total), Cost-of-Waiting calculator,
 * and consultation form validation.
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

const CORE_SEAT_TIERS: Record<TeamSize, { seats: number; label: string; advisoryFormat: string }> = {
  '1-5': {
    seats: 3,
    label: '3 Active Seats',
    advisoryFormat: '3 active seats ($150/seat build + $50/seat/mo) — Pilot credit leaves $155 build.',
  },
  '6-15': {
    seats: 5,
    label: '5 Active Seats',
    advisoryFormat: '5 active seats ($150/seat build + $50/seat/mo) — Pilot credit leaves $455 build.',
  },
  '16+': {
    seats: 10,
    label: '10 Active Seats',
    advisoryFormat: '10 active seats ($150/seat build + $50/seat/mo) — Pilot credit leaves $1,205 build.',
  },
};

const CORE_BUILD_PER_SEAT = 150;
const CORE_MONTHLY_PER_SEAT = 50;
const PILOT_CREDIT = 295;
const WEBSITE_HUB = { setup: 750, monthly: 149, label: 'Website & Conversion Hub' };
const SOCIAL_STANDARD = { setup: 250, monthly: 299, label: 'Social & Google Reviews (Standard)' };
const SOCIAL_HIGH = { setup: 250, monthly: 499, label: 'Social & Google Reviews (Higher Cadence)' };

function formatDollars(amount: number, isFrom = false, suffix = ''): string {
  const formatted = `$${amount.toLocaleString('en-US')}${suffix}`;
  return isFrom ? `From ${formatted}` : formatted;
}

/**
 * Evaluates any combination of Core Engine (active seats), Website & Conversion Hub,
 * and Social Content & Google Reviews Engine under Founding Local Partner All-In Bundle
 * (5 spots total: $1,000 setup waived + 15% off KCG monthly fees while active) or Standard rates.
 */
export function evaluateBundleSelection(input: BundleBuilderInput): BundleRecommendation {
  const { teamSize, includePath1, includePath2, includeWebsite, websiteTier, rateMode } = input;

  if (!includePath1 && !includePath2 && !includeWebsite) {
    return {
      badgeLabel: 'Start with a Free 30-Min Discovery Coffee',
      headline: 'Build Your Core AI + Multiplier Plan',
      summary:
        'Start with the $295 Core-Team Pilot (up to 3 active seats, 100% credited within 30 days), then toggle active seats or flat Growth Multipliers.',
      setupLabel: '$295 Pilot',
      monthlyLabel: '$0/mo',
      perkApplied: false,
      actionInterest: 'not-sure',
      accent: 'dual',
      includedItems: ['Free 30-min discovery coffee to spot your #1 workflow bottleneck'],
    };
  }

  const core = CORE_SEAT_TIERS[teamSize];
  const coreBuild = core.seats * CORE_BUILD_PER_SEAT;
  const coreMonthly = core.seats * CORE_MONTHLY_PER_SEAT;
  const socialPlan = websiteTier === 'tier-3' ? SOCIAL_HIGH : SOCIAL_STANDARD;

  const qualifiesForFoundingAllIn =
    rateMode === 'founding' && includePath1 && includePath2 && includeWebsite;

  let setupTotal = 0;
  let monthlyTotal = 0;
  const includedItems: string[] = [];

  if (includePath1) {
    setupTotal += coreBuild;
    monthlyTotal += coreMonthly;
    includedItems.push(
      `Core Engine · ${core.label} (${formatDollars(coreBuild)} build + ${formatDollars(coreMonthly, false, '/mo')})`
    );
  }

  if (includeWebsite) {
    const webSetup = qualifiesForFoundingAllIn ? 0 : WEBSITE_HUB.setup;
    setupTotal += webSetup;
    monthlyTotal += WEBSITE_HUB.monthly;
    includedItems.push(
      qualifiesForFoundingAllIn
        ? `${WEBSITE_HUB.label} ($0 setup — $750 waived + ${formatDollars(WEBSITE_HUB.monthly, false, '/mo')} flat)`
        : `${WEBSITE_HUB.label} (${formatDollars(WEBSITE_HUB.setup)} build + ${formatDollars(WEBSITE_HUB.monthly, false, '/mo')} flat)`
    );
  }

  if (includePath2) {
    const socialSetup = qualifiesForFoundingAllIn ? 0 : socialPlan.setup;
    setupTotal += socialSetup;
    monthlyTotal += socialPlan.monthly;
    includedItems.push(
      qualifiesForFoundingAllIn
        ? `${socialPlan.label} ($0 setup — $250 waived + ${formatDollars(socialPlan.monthly, false, '/mo')} flat)`
        : `${socialPlan.label} (${formatDollars(socialPlan.setup)} setup + ${formatDollars(socialPlan.monthly, false, '/mo')} flat)`
    );
  }

  const standardMonthly = monthlyTotal;
  if (qualifiesForFoundingAllIn) {
    monthlyTotal = Math.round(standardMonthly * 0.85);
  }

  const selectedCount = Number(includePath1) + Number(includePath2) + Number(includeWebsite);

  let badgeLabel = 'Custom Core + Multipliers Plan';
  let headline = 'Combined Core AI + Growth Multipliers';
  let summary = 'Clean line items with zero per-seat math on multipliers and zero overlap.';
  let accent: 'copper' | 'alpine' | 'dual' = 'dual';
  let actionInterest: ConsultationInterest = 'both';

  if (selectedCount === 1) {
    if (includePath1) {
      badgeLabel = `Core Engine · ${core.label}`;
      headline = 'AI Workflows & Team Training';
      summary =
        'Start with the $295 Core-Team Pilot (up to 3 seats), 100% credited within 30 days. Active AI seats only.';
      accent = 'copper';
      actionInterest = 'path-1';
    } else if (includePath2) {
      badgeLabel = 'Path 2 · Growth Multiplier';
      headline = socialPlan.label;
      summary =
        'Turn 1–2 real job photos/notes per week into consistent local posts, GBP updates, and automated Google reviews with drafted replies.';
      accent = 'alpine';
      actionInterest = 'path-2';
    } else {
      badgeLabel = 'Path 2 · Growth Multiplier';
      headline = WEBSITE_HUB.label;
      summary =
        'Modern mobile-fast SEO/AI-search-ready site plugged into Core workflows, hosting/SSL/uptime, minor edits, and GBP sync.';
      accent = 'alpine';
      actionInterest = 'path-2';
    }
  } else if (qualifiesForFoundingAllIn) {
    badgeLabel = 'Founding Local Partner · All-In Bundle (5 Spots)';
    headline = 'All-In: Core Engine + Website Hub + Social & Reviews';
    summary = `$1,000 setup waived ($750 web + $250 social) + 15% off KCG monthly fees while active (vs. ${formatDollars(standardMonthly, false, '/mo')} standard).`;
  } else if (includePath1 && includeWebsite && includePath2) {
    badgeLabel = 'Standard All-In Stack';
    headline = 'Core Engine + Website Hub + Social & Reviews';
    summary = 'Switch to Founding All-In (5 spots) to waive $1,000 in multiplier setup and save 15% monthly.';
  } else if (includePath1 && includeWebsite) {
    headline = 'Core Engine + Website & Conversion Hub';
    summary = 'Pair active-seat AI workflows with a modern SEO/AI-search-ready site plugged straight in.';
  } else if (includePath1 && includePath2) {
    headline = 'Core Engine + Social & Google Reviews Engine';
    summary = 'Keep your current site while pairing active-seat AI workflows with weekly local visibility.';
  } else {
    headline = 'Website Hub + Social & Google Reviews Engine';
    summary = 'Flat stackable Path 2 Growth Multipliers—pair cleanly with Core AI once ready.';
  }

  let perkNote: string | undefined;
  const afterPilot = Math.max(0, setupTotal - PILOT_CREDIT);
  if (qualifiesForFoundingAllIn) {
    const monthlySaved = standardMonthly - monthlyTotal;
    perkNote = `Founding All-In Applied: $1,000 setup waived + 15% off monthly (saves ${formatDollars(monthlySaved, false, '/mo')}). After $295 Pilot credit: ${formatDollars(afterPilot)} due.`;
  } else if (includePath1) {
    perkNote = `After $295 Core-Team Pilot credit (within 30 days): ${formatDollars(afterPilot)} build remaining. Refer a paid $295 Pilot for $100 off next monthly invoice.`;
  } else if (rateMode === 'founding') {
    perkNote = 'Toggle Core Engine + Website Hub + Social & Reviews together to unlock the Founding All-In Bundle ($1,000 setup waived + 15% off monthly).';
  }

  return {
    badgeLabel,
    headline,
    summary,
    setupLabel: `${formatDollars(setupTotal)} build`,
    monthlyLabel: formatDollars(monthlyTotal, false, '/mo'),
    perkApplied: qualifiesForFoundingAllIn,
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
  const tier = CORE_SEAT_TIERS[teamSize];
  return {
    teamLabel: tier.label,
    sprintPrice: formatDollars(tier.seats * CORE_BUILD_PER_SEAT),
    monthlyPrice: formatDollars(tier.seats * CORE_MONTHLY_PER_SEAT, false, '/mo'),
    advisoryFormat: tier.advisoryFormat,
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
      return 'Core-Team Pilot ($295) / Core AI';
    case 'path-2':
      return 'Growth Multipliers (Web / Social)';
    case 'both':
      return 'Founding All-In Bundle (5 Spots)';
    case 'not-sure':
      return 'Free 30-Min Discovery Coffee';
  }
}

export function buildConsultationMailto(values: ConsultationFormValues): string {
  const subject = `Free 30-Min Discovery Coffee — ${values.businessName.trim() || 'Local Business'}`;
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
