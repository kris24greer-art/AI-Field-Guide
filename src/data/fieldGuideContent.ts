export interface ResearchStat {
  id: string;
  figure: string;
  percentValue: number;
  decimals?: number;
  accent: 'copper' | 'alpine';
  headline: string;
  detail: string;
  localTakeaway: string;
  sourceLabel: string;
  sourceUrl: string;
}

export interface RiverBend {
  number: string;
  shortLabel: string;
  title: string;
  summary: string;
  highlights: string[];
  pricingRows?: Array<{
    tier: string;
    detail: string;
    highlight?: boolean;
  }>;
  path2Rate?: {
    tierLabel: string;
    standardSetup: string;
    foundingSetup: string;
    monthly: string;
    savingsNote: string;
  };
  calloutNote?: string;
}

export interface FictionalExample {
  id: string;
  businessName: string;
  town: string;
  pathLabel: string;
  accent: 'copper' | 'alpine';
  before: string;
  after: string;
  outcome: string;
}

export const AI_HELPS_WITH: string[] = [
  'Drafting clear estimates, scope sheets, and customer replies in minutes instead of late at night.',
  'Turning rough voice memos and job-site notes into clean checklists, SOPs, and crew handoffs.',
  'Replying to new web quote requests in seconds—even after hours or while you are on a ladder.',
  'Clearing repetitive office admin so your team focuses on customers and billable work.',
];

export const AI_IS_NOT: string[] = [
  'Replacing your skilled crew, craftsmanship, or personal relationships in the valley.',
  'Months of complex enterprise IT software or expensive custom servers.',
  'A magic button that runs on autopilot without your business rules and oversight.',
];

export const RESEARCH_STATS: ResearchStat[] = [
  {
    id: 'st-louis-fed',
    figure: '39.2%',
    percentValue: 39.2,
    decimals: 1,
    accent: 'alpine',
    headline: 'of U.S. workers used generative AI by Q2 2026',
    detail:
      'Workers report a 33% productivity boost per AI-assisted hour, and 33.5% of daily users save 4+ hours every week.',
    localTakeaway:
      'In the Rogue Valley, reclaiming 4+ hours a week means getting estimates out the same day instead of catching up on Sunday night.',
    sourceLabel: 'Federal Reserve Bank of St. Louis (FRED)',
    sourceUrl: 'https://fred.stlouisfed.org/blog/2026/08/does-generative-ai-save-time-at-work',
  },
  {
    id: 'us-chamber',
    figure: '58%',
    percentValue: 58,
    accent: 'copper',
    headline: 'of U.S. small businesses already use generative AI',
    detail:
      'Rather than shrinking headcount, 82% of AI-adopting small businesses grew their workforce as capacity expanded.',
    localTakeaway:
      'Local crews are not replacing good tradespeople—they are clearing office bottlenecks so the same shop can take on more profitable work.',
    sourceLabel: 'U.S. Chamber of Commerce',
    sourceUrl:
      'https://www.uschamber.com/technology/empowering-small-business-the-impact-of-technology-on-u-s-small-business',
  },
  {
    id: 'salesforce-smb',
    figure: '85%',
    percentValue: 85,
    accent: 'copper',
    headline: 'of SMB leaders say AI is critical to staying competitive',
    detail:
      'Yet 54% lack in-house expertise to roll it out cleanly and juggle an average of 10 disconnected apps.',
    localTakeaway:
      'You do not need ten shiny apps—just a calm, private setup tailored to how your Southern Oregon team already quotes, schedules, and bills.',
    sourceLabel: 'Salesforce SMB Trends (Dec 2026)',
    sourceUrl: 'https://www.salesforce.com/news/stories/smb-ai-trends/',
  },
  {
    id: 'lead-response',
    figure: '56%',
    percentValue: 56,
    accent: 'alpine',
    headline: 'of local business phone calls are answered live',
    detail:
      '78% of callers move on after an unanswered call, and the average web lead waits 42 hours for a reply.',
    localTakeaway:
      'When a Medford or Grants Pass homeowner needs a quote while you are on a job site, replying in 30 seconds instead of 42 hours wins the job.',
    sourceLabel: 'Vendasta / CallRail / Invoca / HBR',
    sourceUrl: 'https://www.vendasta.com/blog/lead-response-time/',
  },
];

export const PATH_1_BENDS: RiverBend[] = [
  {
    number: '01',
    shortLabel: 'Any Website',
    title: 'Works With Any Website You Already Have',
    summary:
      'You do not need to rebuild your website or rip out your current software to put AI to work. We train your team right inside the workflows you already run every day.',
    highlights: [
      'Keep your existing website, estimating tools, email, and calendar intact.',
      'Your team simply uses a standard paid business AI plan ($20–$200/mo paid directly to your provider).',
      'Paying your provider directly keeps your company quotes, customer info, and financials private and excluded from public model training.',
    ],
  },
  {
    number: '02',
    shortLabel: 'Launch Sprint',
    title: '1-Week AI Launch Sprint (~3.5–4 Live Hours Across 5 Days)',
    summary:
      'Instead of vague slide decks, we work hands-on with your real quotes, customer emails, job notes, and office paperwork across five practical days.',
    highlights: [
      'Hands-on workflow audit to pinpoint where your team loses the most hours each week.',
      'Private business workspace setup with clear staff guardrails and data hygiene.',
      'Custom prompt library written specifically for your trade, services, and voice.',
      'Live team training on real daily tasks: estimates, emails, SOPs, and scheduling prep.',
    ],
  },
  {
    number: '03',
    shortLabel: 'Monthly Advisory',
    title: 'Monthly AI Department (Ongoing Advisory)',
    summary:
      'AI tools change every few weeks, and good habits fade without a steady cadence. We stay in your corner with a focused 1-hour monthly Zoom session to keep your crew sharp.',
    highlights: [
      'Small teams (1–5 people): the whole team joins together to refine live workflows and tackle new bottlenecks.',
      'Growing teams (6+ people): managers and designated AI champions attend live, with a clean recording and recap notes for the wider crew.',
      'Plain-English updates on what new tools are actually worth using—and what noise to skip.',
    ],
  },
  {
    number: '04',
    shortLabel: 'Clear Pricing',
    title: 'Transparent Path 1 Pricing',
    summary:
      'Straightforward flat rates based on team size, with zero hidden software markups or long-term lock-ins.',
    highlights: [],
    pricingRows: [
      {
        tier: 'Small Team (1–5 people)',
        detail: '$750 1-Week Launch Sprint + $199/mo Monthly AI Advisory',
      },
      {
        tier: 'Growing Team (6–15 people)',
        detail: '$1,495 Launch Sprint + $349/mo Monthly AI Advisory',
      },
      {
        tier: 'Larger Team (16+ people)',
        detail: 'From $2,495 Launch Sprint + from $595/mo Advisory',
      },
    ],
    calloutNote:
      'Bundle Perk: Active Tier 2 or Tier 3 website clients receive $250 off the Launch Sprint plus Small Team Monthly Advisory for $149/mo.',
  },
];

export const PATH_2_BENDS: RiverBend[] = [
  {
    number: '01',
    shortLabel: 'Tier 1 Site',
    title: 'Tier 1: Essential Website',
    summary:
      'A fast, mobile-first local business website engineered to turn Southern Oregon Google searches into direct phone calls and quote requests.',
    highlights: [
      'Clean, plain-English service pages built around how Rogue Valley customers actually search.',
      'Fast mobile load speeds, clear tap-to-call actions, and trustworthy local proof.',
      'Managed hosting, updates, and reliable local support handled for you.',
    ],
    path2Rate: {
      tierLabel: 'Tier 1: Essential Website',
      standardSetup: '$1,295 setup',
      foundingSetup: '$495 setup',
      monthly: '$149/mo',
      savingsNote: 'Save $800 on setup with 1 of 5 Founding Local Partner spots.',
    },
  },
  {
    number: '02',
    shortLabel: 'Tier 2 Growth',
    title: 'Tier 2: Growth + Instant Lead Reply',
    summary:
      'Everything in Tier 1 plus automated instant text and email lead response—so every web prospect receives a helpful reply in seconds instead of waiting 42 hours.',
    highlights: [
      'Instant, friendly text and email confirmation the moment a customer submits a quote request.',
      'Gathers job details and timing automatically while you are with a client or on a job site.',
      'Stops warm local leads from moving on to the next listing on Google.',
    ],
    path2Rate: {
      tierLabel: 'Tier 2: Growth + Instant Lead Reply',
      standardSetup: '$1,995 setup',
      foundingSetup: '$995 setup',
      monthly: '$349/mo',
      savingsNote: 'Save $1,000 on setup with 1 of 5 Founding Local Partner spots.',
    },
  },
  {
    number: '03',
    shortLabel: 'Autopilot Add-On',
    title: 'Operations Autopilot Add-On',
    summary:
      'Replace scattered spreadsheets, sticky notes, and disconnected apps with one calm, unified operating system built for day-to-day local service work.',
    highlights: [
      'Unified customer messaging hub for texts, emails, and web inquiries in one place.',
      'Automated appointment reminders that cut down on no-shows and last-minute reschedules.',
      'Polite post-job Google review requests and clear job-stage tracking from quote to completion.',
    ],
    path2Rate: {
      tierLabel: 'Operations Autopilot Add-On',
      standardSetup: '$500 setup',
      foundingSetup: '$500 setup',
      monthly: '$149/mo',
      savingsNote: 'Flat add-on rate for any Tier 1, 2, or 3 website partner (or paired with Founding setup).',
    },
  },
  {
    number: '04',
    shortLabel: 'Tier 3 Authority',
    title: 'Tier 3: Full Local Authority & Founding Partner Spots',
    summary:
      'Complete custom service architecture, deep local SEO foundation across Medford, Central Point, Grants Pass, and Ashland, and end-to-end lead automation.',
    highlights: [
      'Dedicated city and service landing architecture designed to earn top local visibility.',
      'End-to-end automated follow-up sequences and Operations Autopilot configured to your workflow.',
      'Qualifies automatically for Path 1 Bundle Perks ($250 off Launch Sprint + $149/mo Small Team Advisory).',
    ],
    path2Rate: {
      tierLabel: 'Tier 3: Full Local Authority',
      standardSetup: 'From $3,995 setup',
      foundingSetup: 'From $2,995 setup',
      monthly: 'From $895/mo',
      savingsNote: 'Save $1,000 on setup · Shared pool of 5 Founding Local Partner spots in Southern Oregon.',
    },
    calloutNote:
      'Shared pool of 5 Founding Local Partner spots available for Southern Oregon businesses across Tiers 1, 2, and 3.',
  },
];

export const FICTIONAL_EXAMPLES: FictionalExample[] = [
  {
    id: 'applegate-plumbing',
    businessName: 'Applegate Ridge Plumbing',
    town: 'Medford & Central Point · 4-person crew',
    pathLabel: 'Illustrative Example (Fictional) · Path 2: Growth + Operations Autopilot',
    accent: 'alpine',
    before:
      'Homeowners submitted website quote forms at 7:30 PM while the owner was off the clock. Calls went to voicemail during daytime installs, and inquiries often waited 1–2 days for a callback.',
    after:
      'A fast mobile website with Instant Lead Reply texts back in under 30 seconds to confirm the issue and address. Operations Autopilot keeps every customer message, appointment reminder, and post-job review request in one place.',
    outcome: 'Booked jobs captured after hours without extra front-desk payroll.',
  },
  {
    id: 'rogue-valley-hearth',
    businessName: 'Rogue Valley Hearth & Patio',
    town: 'Grants Pass & Ashland · 8-person team',
    pathLabel: 'Illustrative Example (Fictional) · Path 1: AI Team Training & Monthly Advisory',
    accent: 'copper',
    before:
      'Happy with their current website, but estimators spent Sunday afternoons turning scribbled showroom measurements into formal proposals and answering repetitive install-prep emails.',
    after:
      'After a 1-Week Launch Sprint, staff turn voice notes into structured customer proposals in 5 minutes inside a private workspace, backed by a 1-hour monthly session for their office lead and showroom manager.',
    outcome: 'Roughly 12 hours saved every week across estimating and customer communication.',
  },
];

export const CONTACT_INFO = {
  founder: 'Kris Greer',
  role: 'Founder, KCG Consulting',
  location: 'Central Point, OR',
  serviceArea: 'Serving Medford, Grants Pass, Ashland & the Rogue Valley',
  email: 'Kris@kcgconsultingor.com',
  phoneDisplay: '(541) 414-5546',
  phoneHref: 'tel:+15414145546',
  mainSiteUrl: 'https://kcgconsultingor.com',
  mainSiteLabel: 'kcgconsultingor.com',
};
