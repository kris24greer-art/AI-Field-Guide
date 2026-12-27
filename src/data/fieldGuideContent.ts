export interface CitationLink {
  label: string;
  url: string;
}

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
  statCallouts?: Array<{
    value: string;
    label: string;
  }>;
  title: string;
  summary: string;
  pills?: string[];
  bullets?: string[];
  citations?: CitationLink[];
  calloutNote?: string;
}

export interface WebsiteBundleTier {
  id: 'tier-1' | 'tier-2' | 'tier-3';
  badge: string;
  title: string;
  standardSetup: string;
  foundingSetup: string;
  monthly: string;
  summary: string;
  perkHighlight?: string;
  accent: 'neutral' | 'alpine' | 'copper';
}

export interface FictionalExample {
  id: string;
  tabLabel: string;
  businessName: string;
  town: string;
  pathLabel: string;
  accent: 'copper' | 'alpine';
  beforeLabel: string;
  afterLabel: string;
  before: string;
  after: string;
  outcome: string;
}

export interface ChecklistTile {
  id: string;
  number: string;
  title: string;
  detail: string;
  accent: 'copper' | 'alpine';
}

export const RESEARCH_STATS: ResearchStat[] = [
  {
    id: 'us-chamber-2026',
    figure: '66%',
    percentValue: 66,
    accent: 'alpine',
    headline: 'of U.S. small businesses now use AI (66%–74% across 2026 studies)',
    detail:
      'AI adopters report 89% vs. 82% sales growth (+7 pts) and 23% vs. 9% hiring growth compared with non-adopters.',
    localTakeaway:
      'Most Rogue Valley owners have already tested an AI tool—the real advantage now goes to shops that wire it into daily work.',
    sourceLabel: 'U.S. Chamber of Commerce (2026)',
    sourceUrl: 'https://www.uschamber.com/technology/2026-empowering-small-business-report',
  },
  {
    id: 'ipsos-workflow-gap',
    figure: '6%',
    percentValue: 6,
    accent: 'copper',
    headline: 'of small-business workers automate full workflows',
    detail:
      'About half of workers try AI tools occasionally, yet only 6% automate complete workflows—the Dabbling-to-Workflow Gap.',
    localTakeaway:
      'Typing one-off prompts saves minutes. Turning quotes, follow-ups, and file routing into repeatable workflows saves hours every week.',
    sourceLabel: 'Ipsos / U.S. Chamber Foundation (May 2026)',
    sourceUrl:
      'https://www.forbes.com/sites/rahuldogra/2026/11/09/why-small-business-ai-adoption-runs-wide-but-stays-shallow/',
  },
  {
    id: 'intuit-quickbooks-2026',
    figure: '78%',
    percentValue: 78,
    accent: 'copper',
    headline: 'of AI-using U.S. businesses report higher productivity',
    detail:
      '43% report higher revenue while only 2% report a decrease—a more than 20-to-1 upside gap in real SMB survey data.',
    localTakeaway:
      'For Central Point, Medford, and Grants Pass crews, higher productivity means faster estimates and fewer Sunday admin catch-ups.',
    sourceLabel: 'Intuit QuickBooks AI Impact Report (May 2026)',
    sourceUrl: 'https://www.intuit.com/blog/global-stories/ai-impact-report/',
  },
  {
    id: 'census-btos-2026',
    figure: '24.6%',
    percentValue: 24.6,
    decimals: 1,
    accent: 'alpine',
    headline: 'of U.S. employer firms use AI in core functions',
    detail:
      'Core-function adoption still trails casual dabbling across small employer firms nationwide.',
    localTakeaway:
      'There is still a wide window for local trades, salons, clinics, and offices to build reliable workflows before competitors standardize.',
    sourceLabel: 'U.S. Census Bureau BTOS (Nov 2026)',
    sourceUrl: 'https://www.census.gov/programs-surveys/btos.html',
  },
];

export const ALL_RESEARCH_CITATIONS: CitationLink[] = [
  {
    label: 'U.S. Chamber of Commerce · Empowering Small Business (2026)',
    url: 'https://www.uschamber.com/technology/2026-empowering-small-business-report',
  },
  {
    label: 'Ipsos / U.S. Chamber Foundation (May 2026) via Forbes',
    url: 'https://www.forbes.com/sites/rahuldogra/2026/11/09/why-small-business-ai-adoption-runs-wide-but-stays-shallow/',
  },
  {
    label: 'Intuit QuickBooks · 2026 AI Impact Report (May 2026)',
    url: 'https://www.intuit.com/blog/global-stories/ai-impact-report/',
  },
  {
    label: 'U.S. Census Bureau · Business Trends & Outlook Survey (Nov 2026)',
    url: 'https://www.census.gov/programs-surveys/btos.html',
  },
  {
    label: 'BrightLocal · Local Consumer Review Survey (2026)',
    url: 'https://www.brightlocal.com/research/local-consumer-review-survey/',
  },
  {
    label: 'BrightLocal · Small Business Marketing Report (2026)',
    url: 'https://www.brightlocal.com/research/smb-report-confident-visibility/',
  },
  {
    label: 'Metricool · Social Media Study 2026 (39M+ Posts)',
    url: 'https://metricool.com/social-media-study-2026/',
  },
];

export const PATH_1_BENDS: RiverBend[] = [
  {
    number: '01',
    shortLabel: 'Dabbling-to-Workflow Gap',
    statCallouts: [
      { value: '66%–74%', label: 'SMBs trying AI tools' },
      { value: '6%', label: 'Workers automating workflows' },
    ],
    title: 'Close the Dabbling-to-Workflow Gap.',
    summary:
      'Most teams dabble with chatbots on the side. We start by turning your #1 recurring office or quoting bottleneck into one reliable workflow your crew actually uses.',
    pills: [
      'AI workflow implementation & team training FIRST',
      'Built inside tools your staff already open daily',
      'Zero website overhaul required to start',
    ],
    citations: [
      {
        label: 'U.S. Chamber of Commerce (2026)',
        url: 'https://www.uschamber.com/technology/2026-empowering-small-business-report',
      },
      {
        label: 'Ipsos / U.S. Chamber Foundation (May 2026)',
        url: 'https://www.forbes.com/sites/rahuldogra/2026/11/09/why-small-business-ai-adoption-runs-wide-but-stays-shallow/',
      },
    ],
  },
  {
    number: '02',
    shortLabel: 'Core Workflow Payback',
    statCallouts: [
      { value: '78%', label: 'Report higher productivity' },
      { value: '43% vs 2%', label: 'Higher vs. lower revenue' },
    ],
    title: 'Real workflows, owned by your team—not ten shiny apps.',
    summary:
      'Intuit QuickBooks 2026 data shows SMBs using AI report broad productivity and revenue gains when AI handles practical day-to-day work with human approval.',
    pills: [
      'Lead follow-up, quote drafting & intake sorting',
      'Client file/folder auditing & naming standards',
      'Invoice nudges, job notes & review replies',
    ],
    citations: [
      {
        label: 'Intuit QuickBooks AI Impact Report (May 2026)',
        url: 'https://www.intuit.com/blog/global-stories/ai-impact-report/',
      },
      {
        label: 'U.S. Census Bureau BTOS (Nov 2026)',
        url: 'https://www.census.gov/programs-surveys/btos.html',
      },
    ],
  },
  {
    number: '03',
    shortLabel: '$295 Core-Team Pilot',
    statCallouts: [
      { value: '$295', label: 'Flat Core-Team Pilot (up to 3 seats)' },
      { value: '100%', label: 'Credited within 30 days' },
    ],
    title: 'Free discovery coffee → $295 Pilot → conditional 30-day guarantee.',
    summary:
      'Start with a free 30-min discovery coffee. If it fits, our $295 Core-Team Pilot includes a 2–3 hr office visit, your #1 workflow built, and a 90-min walkthrough.',
    pills: [
      'Up to 3 active seats included in the Pilot',
      '30-Day Time-Saved Guarantee (14-day team use + 7-day fix-first window)',
      '100% credited toward Core build within 30 days',
    ],
  },
  {
    number: '04',
    shortLabel: 'Core Engine Pricing',
    title: 'Simple Per-Seat Scaling (Active AI Users Only)',
    summary:
      'Pay only for active seats using AI (office, sales, front desk). Client pays business AI licenses directly (~$20–$30/user/mo) for full data ownership.',
  },
];

export const PATH_2_BENDS: RiverBend[] = [
  {
    number: '01',
    shortLabel: 'GBP Consistency Gap',
    statCallouts: [
      { value: '85% vs 35%', label: 'Have GBP vs. actively maintain it' },
      { value: '2.7×', label: 'More likely seen as reputable' },
    ],
    title: 'Add local visibility once Core AI proves ROI.',
    summary:
      'BrightLocal 2026 shows 85% of SMBs have a Google Business Profile, yet only 35% actively maintain it. Complete profiles are 2.7× more likely to look reputable, 70% more likely to get a visit, and 50% more likely to be considered.',
    pills: [
      'Mobile-fast SEO & AI-search-ready Website Hub',
      'Plugged directly into Core workflows (zero overlap)',
      'Ongoing GBP sync, updates & uptime care',
    ],
    citations: [
      {
        label: 'BrightLocal Small Business Marketing Report (2026)',
        url: 'https://www.brightlocal.com/research/smb-report-confident-visibility/',
      },
    ],
  },
  {
    number: '02',
    shortLabel: 'Reviews & Active Replies',
    statCallouts: [
      { value: '47%', label: "Won't use <20 Google reviews" },
      { value: '80%', label: 'Likely to use businesses that reply' },
    ],
    title: 'Fresh reviews and real replies build local trust.',
    summary:
      '47% of SMBs sit under 20 reviews—the exact threshold 47% of consumers skip. 74% look for reviews from the last 3 months (32% within 2 weeks, up from 20% in 2025), and 54% visit the website after positive reviews.',
    pills: [
      'Consistent post-job review requests',
      'Human-approved drafted replies to every review',
      'Built to support local trust, not fake spikes',
    ],
    citations: [
      {
        label: 'BrightLocal Local Consumer Review Survey (2026)',
        url: 'https://www.brightlocal.com/research/local-consumer-review-survey/',
      },
    ],
  },
  {
    number: '03',
    shortLabel: 'Weekly Social Cadence',
    statCallouts: [
      { value: '2–5 /wk', label: 'Consistent posts per active platform' },
      { value: '71% / 45%', label: 'Use Google / AI for local search' },
    ],
    title: 'From dormant accounts to steady Southern Oregon familiarity.',
    summary:
      'Metricool 2026 (39M+ posts) benchmarks 2–5 posts/wk on Facebook, 3–5/wk on Instagram, and 2–3/wk on LinkedIn. For a Central Point, Medford, or Grants Pass contractor, salon, or clinic, turning 1–2 real job photos/notes per week into consistent posts + GBP updates + review replies builds steady discovery—never overnight viral promises.',
    pills: [
      'Facebook 2–5/wk · Instagram 3–5/wk · LinkedIn 2–3/wk',
      '1–2 real job photos/notes → weekly posts + GBP updates',
      'Pairs with Google (71%) & AI local search (45%)',
    ],
    citations: [
      {
        label: 'Metricool Social Media Study 2026 (39M+ posts)',
        url: 'https://metricool.com/social-media-study-2026/',
      },
      {
        label: 'BrightLocal (2026)',
        url: 'https://www.brightlocal.com/research/local-consumer-review-survey/',
      },
    ],
  },
  {
    number: '04',
    shortLabel: 'Growth Multipliers Pricing',
    title: 'Optional Flat Stackable Add-Ons (Zero Overlap)',
    summary:
      'Add Website & Conversion Hub or Social Content & Google Reviews Engine flat—no per-seat math and no double-charged lead messaging.',
  },
];

export const WEBSITE_BUNDLE_TIERS: WebsiteBundleTier[] = [
  {
    id: 'tier-1',
    badge: 'Core Engine · Start Here',
    title: 'AI Workflows & Team Training',
    standardSetup: '$150/seat',
    foundingSetup: '$295 Pilot',
    monthly: '$50/seat/mo',
    summary:
      'Active seats only (office, sales, front desk). 3 seats = $450 build + $150/mo · 5 seats = $750 build + $250/mo · 10 seats = $1,500 build + $500/mo.',
    perkHighlight: '$295 Core-Team Pilot (up to 3 seats) is 100% credited within 30 days',
    accent: 'copper',
  },
  {
    id: 'tier-2',
    badge: 'Path 2 · Growth Multiplier',
    title: 'Website & Conversion Hub',
    standardSetup: '$750',
    foundingSetup: '$0 Setup',
    monthly: '$149/mo flat',
    summary:
      'Modern mobile-fast SEO/AI-search-ready site plugged into Core workflows, hosting/SSL/uptime, minor edits, and Google Business Profile sync.',
    perkHighlight: '$750 build waived inside Founding Local Partner All-In Bundle (5 spots)',
    accent: 'alpine',
  },
  {
    id: 'tier-3',
    badge: 'Path 2 · Growth Multiplier',
    title: 'Social & Google Reviews Engine',
    standardSetup: '$250',
    foundingSetup: '$0 Setup',
    monthly: '$299/mo flat',
    summary:
      '2–3 posts/wk from 1–2 real job photos/notes + GBP updates + automated Google reviews & drafted replies. Higher cadence option: $499/mo flat.',
    perkHighlight: '$250 setup waived + 15% off KCG monthly fees in Founding All-In Bundle',
    accent: 'neutral',
  },
];

export const FICTIONAL_EXAMPLES: FictionalExample[] = [
  {
    id: 'rogue-valley-hearth',
    tabLabel: 'Rogue Valley Hearth & Patio · Core AI',
    businessName: 'Rogue Valley Hearth & Patio',
    town: 'Grants Pass & Ashland · 5 active seats',
    pathLabel: 'Fictional Scenario · Core Engine AI Workflows',
    accent: 'copper',
    beforeLabel: 'Before · Sunday Admin',
    afterLabel: 'After · Repeatable Workflow',
    before:
      'Staff dabbled with free AI chats for one-off emails, while estimators still spent Sunday afternoons turning scribbled notes into formal quotes.',
    after:
      'Starting with the $295 Pilot, the team moved onto private business AI seats (~$20–$30/user/mo) with one repeatable voice-note-to-quote workflow—every draft reviewed before send.',
    outcome: 'Consistent quoting and follow-up across all 5 active seats without hiring extra office staff.',
  },
  {
    id: 'applegate-plumbing',
    tabLabel: 'Applegate Ridge Plumbing · Path 2',
    businessName: 'Applegate Ridge Plumbing',
    town: 'Central Point & Medford · Contractor example',
    pathLabel: 'Fictional Scenario · Core AI + Social & GBP',
    accent: 'alpine',
    beforeLabel: 'Before · Dormant Profile',
    afterLabel: 'After · Weekly Consistency',
    before:
      'Their Google Business Profile sat untouched for months, fewer than 20 reviews were posted, and their Facebook page went quiet during busy field weeks.',
    after:
      'Crew texts 1–2 real job photos/notes per week. Those become 2–3 steady local posts, fresh GBP updates, and automated review requests with drafted replies ready to approve.',
    outcome: 'Steady local trust and discovery across Central Point & Medford—without chasing overnight viral spikes.',
  },
];

export const OWNER_CHECKLIST_ITEMS: ChecklistTile[] = [
  {
    id: 'pilot-first',
    number: '01',
    title: 'Start With the $295 Pilot',
    detail:
      'Up to 3 active seats, 2–3 hr office visit, #1 workflow built, and a 90-min walkthrough. 100% credited within 30 days, backed by a conditional 30-Day Time-Saved Guarantee (14-day team use + 7-day fix-first window).',
    accent: 'copper',
  },
  {
    id: 'own-your-accounts',
    number: '02',
    title: 'Own Your Business AI Licenses',
    detail:
      'You pay business AI licenses directly (~$20–$30/user/mo) to Google, OpenAI, Anthropic, or Microsoft so company data stays private and inside accounts you own 100%.',
    accent: 'alpine',
  },
  {
    id: 'human-guardrails',
    number: '03',
    title: 'Keep Humans in the Loop',
    detail:
      'AI drafts quotes, replies, and social posts; your team approves what goes out to customers and keeps final judgment on every job.',
    accent: 'copper',
  },
  {
    id: 'stack-after-roi',
    number: '04',
    title: 'Add Multipliers After ROI',
    detail:
      'Stack Website & Conversion Hub ($750 + $149/mo) or Social & Reviews Engine ($250 + $299/mo) flat only once Core AI earns its keep. Refer a paid $295 Pilot within 30 days for $100 off your next KCG monthly invoice.',
    accent: 'alpine',
  },
];

export const CONTACT_INFO = {
  founder: 'Kris Greer',
  role: 'Founder, KCG Consulting',
  location: 'Central Point, OR',
  serviceArea: 'Serving Medford, Grants Pass, Ashland & Southern Oregon',
  email: 'Kris@kcgconsultingor.com',
  phoneDisplay: '(541) 414-5546',
  phoneHref: 'tel:+15414145546',
  mainSiteUrl: 'https://kcgconsultingor.com',
  mainSiteLabel: 'kcgconsultingor.com',
};
