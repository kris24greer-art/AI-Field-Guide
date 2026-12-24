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
    id: 'st-louis-fed',
    figure: '39.2%',
    percentValue: 39.2,
    decimals: 1,
    accent: 'alpine',
    headline: 'of U.S. workers used generative AI by Q2 2026',
    detail:
      'Workers report a 33% productivity boost per AI-assisted hour, and 33.5% of daily users save 4+ hours every week.',
    localTakeaway:
      'In the Rogue Valley, reclaiming 4+ hours a week means sending estimates the same day instead of catching up Sunday night.',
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
      'Local crews are not replacing good tradespeople—they are clearing office bottlenecks so the same shop takes on more profitable jobs.',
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
      'You do not need ten shiny apps—just a calm, private setup wired into how your Southern Oregon team already quotes and schedules.',
    sourceLabel: 'Salesforce SMB Trends (2025–2026)',
    sourceUrl: 'https://www.salesforce.com/blog/small-business/tech-trends-for-startups/',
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
      'When a Medford or Grants Pass homeowner requests a quote while you are on a job site, replying in seconds instead of 42 hours wins the job.',
    sourceLabel: 'HBR / MIT / Vendasta Lead Response',
    sourceUrl: 'https://www.vendasta.com/blog/lead-response-time/',
  },
];

export const ALL_RESEARCH_CITATIONS: CitationLink[] = [
  {
    label: 'Stanford / MIT · Quarterly Journal of Economics (NBER WP 31161)',
    url: 'https://www.nber.org/papers/w31161',
  },
  {
    label: 'MIT · Science (2023) Writing & Productivity Study',
    url: 'https://news.mit.edu/2023/study-finds-chatgpt-boosts-worker-productivity-writing-0714',
  },
  {
    label: 'Harvard Business School / BCG · Organization Science (2026)',
    url: 'https://pubsonline.informs.org/doi/10.1287/orsc.2025.21838',
  },
  {
    label: 'Federal Reserve Bank of St. Louis (FRED, 2026)',
    url: 'https://fred.stlouisfed.org/blog/2026/08/does-generative-ai-save-time-at-work',
  },
  {
    label: 'Salesforce SMB Trends (2025–2026)',
    url: 'https://www.salesforce.com/blog/small-business/tech-trends-for-startups/',
  },
  {
    label: 'U.S. Chamber of Commerce · Small Business Technology',
    url: 'https://www.uschamber.com/technology/empowering-small-business-the-impact-of-technology-on-u-s-small-business',
  },
  {
    label: 'Harvard Business Review / MIT Lead Response Research',
    url: 'https://www.vendasta.com/blog/lead-response-time/',
  },
];

export const PATH_1_BENDS: RiverBend[] = [
  {
    number: '01',
    shortLabel: 'On-the-Job Gains',
    statCallouts: [
      { value: '+34%', label: 'Newer staff productivity' },
      { value: '+14%', label: 'Overall team lift' },
    ],
    title: 'New hires perform like 6-month veterans in 60 days.',
    summary:
      'A Stanford/MIT study of 5,179 real workers proved AI lifts everyday output, customer sentiment, and staff retention.',
    pills: ['Faster onboarding', 'Higher retention'],
    citations: [
      {
        label: 'Stanford / MIT · Quarterly Journal of Economics (NBER WP 31161)',
        url: 'https://www.nber.org/papers/w31161',
      },
    ],
  },
  {
    number: '02',
    shortLabel: 'Launch Sprint',
    statCallouts: [
      { value: '40% faster', label: 'Writing & quotes' },
      { value: '+18%', label: 'Higher quality' },
    ],
    title: 'Cut hours off quotes, emails & SOPs in one week.',
    summary:
      "MIT's Science experiment and St. Louis Fed data (33% boost/hr; 33.5% save 4+ hrs/wk) prove everyday admin is the fastest win.",
    bullets: [
      '1-Week Launch Sprint (~3.5–4 live hrs across 5 days)',
      'Uses your own private paid AI plan ($20–$200/mo)',
    ],
    citations: [
      {
        label: 'MIT · Science (2023)',
        url: 'https://news.mit.edu/2023/study-finds-chatgpt-boosts-worker-productivity-writing-0714',
      },
      {
        label: 'St. Louis Fed (FRED, 2026)',
        url: 'https://fred.stlouisfed.org/blog/2026/08/does-generative-ai-save-time-at-work',
      },
    ],
  },
  {
    number: '03',
    shortLabel: 'Monthly Advisory',
    statCallouts: [{ value: 'The Jagged Frontier', label: 'HBS & BCG guardrail finding' }],
    title: 'Untrained AI use actually hurts quality.',
    summary:
      'Harvard Business School & BCG proved AI shines inside clear guardrails—but degrades results when staff guess blindly.',
    bullets: [
      '1-hr monthly Zoom training & Q&A',
      'Whole team (small) or managers/champions + recap (growing)',
    ],
    citations: [
      {
        label: 'Harvard Business School / BCG · Organization Science (2026)',
        url: 'https://pubsonline.informs.org/doi/10.1287/orsc.2025.21838',
      },
    ],
  },
  {
    number: '04',
    shortLabel: 'Path 1 Pricing',
    title: 'Transparent Path 1 Pricing',
    summary: 'Straightforward flat rates by team size—zero software markups or long-term lock-ins.',
    calloutNote: 'Need a website too? See active-client bundle discounts below on the Lake Fit-Check.',
  },
];

export const PATH_2_BENDS: RiverBend[] = [
  {
    number: '01',
    shortLabel: 'Speed-to-Lead',
    statCallouts: [
      { value: '42 hrs', label: 'Avg web reply' },
      { value: '7x', label: 'More likely to qualify in <1 hr' },
    ],
    title: '23% of web leads never get a reply at all.',
    summary:
      "HBR's audit of 2,241 U.S. firms and MIT's 15,000-lead study (100x contact odds in 5 min vs. 30 min) show speed wins the job.",
    bullets: [
      'Automated SMS & email replies in seconds, 24/7',
      "Captures job details while you're in the field",
    ],
    citations: [
      {
        label: 'Harvard Business Review / MIT Lead Response Research',
        url: 'https://www.vendasta.com/blog/lead-response-time/',
      },
    ],
  },
  {
    number: '02',
    shortLabel: 'Operations Autopilot',
    statCallouts: [
      { value: '10 apps', label: 'Avg SMB stack' },
      { value: '91%', label: 'AI users report revenue lift' },
    ],
    title: 'Stop duct-taping spreadsheets, texts, and calendars.',
    summary:
      'Only 14% of firms have fully integrated data—yet growing SMBs are nearly 2x as likely to run integrated AI systems.',
    bullets: [
      'Unified two-way lead inbox + calendar sync',
      'Automated appointment reminders & review requests',
    ],
    citations: [
      {
        label: 'Salesforce SMB Trends (2025–2026)',
        url: 'https://www.salesforce.com/blog/small-business/tech-trends-for-startups/',
      },
    ],
  },
  {
    number: '03',
    shortLabel: 'Custom Workflows',
    statCallouts: [
      { value: '70%', label: 'See value within 60 days' },
      { value: '82%', label: 'Grew their workforce' },
    ],
    title: 'Automate the busywork, keep the human touch.',
    summary:
      "Salesforce's 2026 data shows AI workflow agents cut routine case time 20% (~4 hrs/wk), while U.S. Chamber data shows adopters grow staff.",
    bullets: [
      'Custom quote follow-up & intake-to-calendar routing',
      'Clean handoffs to your team whenever a human is needed',
    ],
    citations: [
      {
        label: 'U.S. Chamber of Commerce',
        url: 'https://www.uschamber.com/technology/empowering-small-business-the-impact-of-technology-on-u-s-small-business',
      },
    ],
  },
  {
    number: '04',
    shortLabel: 'Automation Options',
    title: 'Transparent Path 2 Automation Options',
    summary: 'Plug instant lead speed and unified workflows directly into your existing stack.',
    calloutNote: 'Want a modern website bundled with automation? Build your exact bundle below.',
  },
];

export const WEBSITE_BUNDLE_TIERS: WebsiteBundleTier[] = [
  {
    id: 'tier-1',
    badge: 'Tier 1',
    title: 'Essential Website',
    standardSetup: '$1,295',
    foundingSetup: '$495',
    monthly: '$149/mo',
    summary: 'Fast mobile local site built for calls and quotes—ready to pair with Path 1 training.',
    accent: 'neutral',
  },
  {
    id: 'tier-2',
    badge: 'Tier 2 · Most Popular',
    title: 'Growth + Instant Lead Reply',
    standardSetup: '$1,995',
    foundingSetup: '$995',
    monthly: '$349/mo',
    summary: 'Mobile site plus instant SMS/email replies. Optional Operations Autopilot (+$500 / +$149/mo).',
    perkHighlight: 'Unlocks $250 off Path 1 Launch Sprint + $149/mo Small Team Advisory',
    accent: 'alpine',
  },
  {
    id: 'tier-3',
    badge: 'Tier 3',
    title: 'Full Local Authority',
    standardSetup: 'From $3,995',
    foundingSetup: 'From $2,995',
    monthly: 'From $895/mo',
    summary: 'Full local SEO architecture + custom automation stack + automatic Path 1 bundle perk.',
    perkHighlight: 'Unlocks $250 off Path 1 Launch Sprint + $149/mo Small Team Advisory',
    accent: 'copper',
  },
];

export const FICTIONAL_EXAMPLES: FictionalExample[] = [
  {
    id: 'rogue-valley-hearth',
    tabLabel: 'Rogue Valley Hearth & Patio · Path 1',
    businessName: 'Rogue Valley Hearth & Patio',
    town: 'Grants Pass & Ashland · 8-person team',
    pathLabel: 'Fictional Scenario · Path 1 AI Team Training',
    accent: 'copper',
    beforeLabel: 'Before · Sunday Admin',
    afterLabel: 'After · 5-Min Proposals',
    before:
      'Estimators spent Sunday afternoons turning scribbled measurements into formal proposals and answering repetitive install emails.',
    after:
      'Staff turn job-site voice notes into clean proposals in 5 minutes inside a private workspace, kept sharp in a 1-hr monthly session.',
    outcome: '~12 hours reclaimed every week across estimating and office replies.',
  },
  {
    id: 'applegate-plumbing',
    tabLabel: 'Applegate Ridge Plumbing · Bundle',
    businessName: 'Applegate Ridge Plumbing',
    town: 'Medford & Central Point · 4-person crew',
    pathLabel: 'Fictional Scenario · Website + Path 2 Bundle',
    accent: 'alpine',
    beforeLabel: 'Before · 42-Hr Wait',
    afterLabel: 'After · Instant Reply',
    before:
      'Evening web quote forms sat unread until the next day while daytime calls went straight to voicemail on job sites.',
    after:
      'Instant Lead Reply texts back in under 30 seconds while Operations Autopilot handles reminders, messages, and review requests.',
    outcome: 'Booked jobs captured after hours without adding front-desk payroll.',
  },
];

export const OWNER_CHECKLIST_ITEMS: ChecklistTile[] = [
  {
    id: 'private-data',
    number: '01',
    title: 'Private Data First',
    detail: 'Use paid business plans ($20–$200/mo), never free consumer AI for client records.',
    accent: 'alpine',
  },
  {
    id: 'pick-bottlenecks',
    number: '02',
    title: 'Pick 1–2 Bottlenecks',
    detail: 'Solve quotes or lead speed first before trying to automate everything.',
    accent: 'copper',
  },
  {
    id: 'human-guardrails',
    number: '03',
    title: 'Human Guardrails',
    detail: 'AI drafts, sorts, and routes; your team always owns final customer decisions.',
    accent: 'alpine',
  },
  {
    id: 'fast-payback',
    number: '04',
    title: '30–60 Day Payback',
    detail: 'Measure hours saved and lead response speed every single month.',
    accent: 'copper',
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
