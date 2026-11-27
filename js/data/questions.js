/**
 * Shared assessment question bank (v4).
 * Property Management & Letting Agencies first; UK, AU (AUD), IE (EUR), NZ (NZD), Other.
 * Currency labels localize dynamically by region; property-specific wording adapts cleanly.
 */

const REGION_SYMBOLS = {
  uk: '£',
  au: 'A$',
  ie: '€',
  nz: 'NZ$',
  other: '£',
};

export function currencySymbolForRegion(regionId) {
  return REGION_SYMBOLS[regionId] || '£';
}

export const QUESTIONS = [
  {
    id: 'industry',
    key: 'industry',
    step: 1,
    type: 'single',
    required: true,
    label: 'What industry are you in?',
    help: 'We tune workflows, regional rules, and leakage math to your vertical.',
    options: [
      { value: 'property', label: 'Property Management & Letting Agencies' },
      { value: 'recruitment', label: 'Recruitment & Staffing' },
      { value: 'marketing', label: 'Marketing Agency' },
      { value: 'solar', label: 'Solar / Renewables' },
      { value: 'general', label: 'Other service business' },
    ],
  },
  {
    id: 'region',
    key: 'region',
    step: 1,
    type: 'single',
    required: true,
    label: 'Where is the business based?',
    help: 'Localises currency, statutory deadlines, and market context to your region.',
    options: [
      { value: 'uk', label: 'United Kingdom (GBP)' },
      { value: 'au', label: 'Australia (AUD)' },
      { value: 'ie', label: 'Ireland (EUR)' },
      { value: 'nz', label: 'New Zealand (NZD)' },
      { value: 'other', label: 'Other (GBP)' },
    ],
  },
  {
    id: 'employees',
    key: 'employees',
    step: 1,
    type: 'single',
    required: true,
    label: 'How many people are on the team?',
    options: [
      { value: '1', label: 'Just me', size: 'solo' },
      { value: '2-5', label: '2 to 5', size: 'micro' },
      { value: '6-15', label: '6 to 15', size: 'small' },
      { value: '16-50', label: '16 to 50', size: 'mid' },
      { value: '51+', label: '51+', size: 'large' },
    ],
  },
  {
    id: 'managedDoors',
    key: 'managedDoors',
    step: 2,
    type: 'single',
    required: false,
    industries: ['property'],
    label: 'How many managed doors are on your rent roll?',
    help: 'Used to estimate PM hours lost per 100 doors on compliance chasing, repairs, and owner updates.',
    options: [
      { value: 'under-50', label: 'Under 50 doors', numeric: 35 },
      { value: '50-100', label: '50 to 100 doors', numeric: 75 },
      { value: '101-250', label: '101 to 250 doors', numeric: 175 },
      { value: '251-500', label: '251 to 500 doors', numeric: 350 },
      { value: '500+', label: '500+ doors', numeric: 650 },
    ],
  },
  {
    id: 'monthlyLeads',
    key: 'monthlyLeads',
    step: 2,
    type: 'single',
    required: true,
    label: 'Roughly how many new leads do you get per month?',
    byIndustry: {
      property: {
        label: 'Roughly how many new landlord valuations or rental enquiries arrive per month?',
      },
    },
    options: [
      { value: '0-10', label: 'Under 10', numeric: 5 },
      { value: '11-30', label: '11 to 30', numeric: 20 },
      { value: '31-75', label: '31 to 75', numeric: 50 },
      { value: '76-150', label: '76 to 150', numeric: 110 },
      { value: '151+', label: '151+', numeric: 200 },
    ],
  },
  {
    id: 'leadSource',
    key: 'leadSource',
    step: 2,
    type: 'single',
    required: true,
    label: 'Primary lead source?',
    byIndustry: {
      property: {
        label: 'Where do most landlord and tenant enquiries come from?',
        optionLabels: {
          partners: 'Portals (Rightmove, Zoopla, Daft, REA, Domain)',
          referrals: 'Landlord referrals',
          inbound: 'Website & branch phone',
        },
      },
    },
    options: [
      { value: 'inbound', label: 'Website / inbound' },
      { value: 'paid', label: 'Paid ads' },
      { value: 'outbound', label: 'Outbound / cold' },
      { value: 'referrals', label: 'Referrals' },
      { value: 'partners', label: 'Partners / job boards' },
      { value: 'mixed', label: 'Mix of the above' },
    ],
  },
  {
    id: 'businessModel',
    key: 'businessModel',
    step: 2,
    type: 'single',
    required: false,
    label: 'Franchisee or independent?',
    help: 'Franchise models change what systems you control and where workflows plug in.',
    industries: ['property', 'solar'],
    byIndustry: {
      property: {
        label: 'Independent agency or owner-operator franchisee?',
        help: 'Franchise branches need non-destructive bolt-ons inside branch email and drives without touching HQ systems.',
        optionLabels: {
          independent: 'Independent agency',
          franchisee: 'Owner-operator franchisee (branch level)',
          hybrid: 'Multi-branch / hybrid group',
        },
      },
    },
    options: [
      { value: 'independent', label: 'Independent operator' },
      { value: 'franchisee', label: 'Franchisee (franchisor brand / systems)' },
      { value: 'hybrid', label: 'Mix of own brand and partner / franchise work' },
    ],
  },
  {
    id: 'propertySoftware',
    key: 'propertySoftware',
    step: 3,
    type: 'multi',
    required: false,
    industries: ['property'],
    label: 'Which letting software and tools does your office run today?',
    help: 'Select all that apply. We never suggest replacing your core software and skip tools you already cover.',
    options: [
      { value: 'alto', label: 'Alto' },
      { value: 'reapit', label: 'Reapit' },
      { value: 'fixflo', label: 'Fixflo' },
      { value: 'propertyme', label: 'PropertyMe' },
      { value: 'console-cloud', label: 'Console Cloud' },
      { value: 'property-tree', label: 'Property Tree' },
      { value: 'ire-snug-2apply', label: 'InspectRealEstate / Snug / 2Apply' },
      { value: 'tapi-kolmeo', label: 'Tapi / Kolmeo' },
      { value: 'goodlord', label: 'Goodlord' },
      { value: 'spreadsheets-m365', label: 'Spreadsheets + Outlook / M365' },
    ],
  },
  {
    id: 'crm',
    key: 'crm',
    step: 3,
    type: 'single',
    required: true,
    label: 'What do you use as a CRM?',
    byIndustry: {
      property: {
        label: 'Where does daily chasing for certs, repairs, and follow-ups actually happen?',
        optionLabels: {
          none: 'Email, WhatsApp & memory',
          spreadsheet: 'Spreadsheets + Outlook / Gmail',
          basic: 'Basic CRM or shared tracker',
          full: 'Integrated workflows inside PMS / CRM',
          ats: 'Core PMS only (still re-keying exceptions)',
        },
      },
    },
    options: [
      { value: 'none', label: 'No CRM (email & memory)' },
      { value: 'spreadsheet', label: 'Spreadsheets' },
      { value: 'basic', label: 'Basic CRM (HubSpot free, etc.)' },
      { value: 'full', label: 'Full CRM with pipelines' },
      { value: 'ats', label: 'ATS / industry platform' },
    ],
  },
  {
    id: 'website',
    key: 'website',
    step: 3,
    type: 'single',
    required: true,
    label: 'How strong is your website as a lead funnel?',
    byIndustry: {
      property: {
        label: 'How well does your website capture landlord valuation requests?',
      },
    },
    options: [
      { value: 'none', label: 'No real website' },
      { value: 'brochure', label: 'Brochure site, one contact form' },
      { value: 'forms', label: 'Forms, but no follow-up system' },
      { value: 'funnel', label: 'Interactive / multi-step capture' },
      { value: 'strong', label: 'Full funnel with follow-up' },
    ],
  },
  {
    id: 'responseTime',
    key: 'responseTime',
    step: 4,
    type: 'single',
    required: true,
    label: 'Typical first response time to a new lead?',
    byIndustry: {
      property: {
        label: 'Typical first response time to a new landlord valuation or portal enquiry?',
      },
    },
    options: [
      { value: 'minutes', label: 'Under 5 minutes' },
      { value: 'hour', label: 'Within an hour' },
      { value: 'same-day', label: 'Same business day' },
      { value: '1-2-days', label: '1 to 2 days' },
      { value: 'slower', label: 'Often slower / inconsistent' },
    ],
  },
  {
    id: 'followup',
    key: 'followup',
    step: 4,
    type: 'single',
    required: true,
    label: 'How do you handle follow-up?',
    byIndustry: {
      property: {
        label: 'How do you chase expiring safety certs, silent landlords, and open enquiries?',
      },
    },
    options: [
      { value: 'none', label: 'Mostly one touch, then hope' },
      { value: 'manual', label: 'Manual reminders / sticky notes' },
      { value: 'partial', label: 'Some templates, still manual' },
      { value: 'sequences', label: 'Automated multi-touch sequences' },
    ],
  },
  {
    id: 'nurtureChannels',
    key: 'nurtureChannels',
    step: 5,
    type: 'single',
    required: true,
    label: 'How do you nurture leads between touches?',
    byIndustry: {
      property: {
        label: 'How do you handle month-end owner updates and routine landlord communication?',
        optionLabels: {
          no: 'Standard PMS accounting PDF only',
          'ad-hoc': 'Manual emails when an owner chases',
          tool: 'Templates assembled by hand each month',
          automated: 'Drafted monthly digests ready for team review',
        },
      },
    },
    options: [
      { value: 'no', label: "We don't really" },
      { value: 'ad-hoc', label: 'Ad-hoc emails or texts, no system' },
      { value: 'tool', label: 'A tool, but campaigns are manual' },
      { value: 'automated', label: 'Automated sequences (email and/or SMS/WhatsApp)' },
    ],
  },
  {
    id: 'reviews',
    key: 'reviews',
    step: 5,
    type: 'single',
    required: true,
    label: 'Review requests?',
    byIndustry: {
      property: {
        label: 'How do you ask landlords and tenants for Google reviews?',
      },
    },
    options: [
      { value: 'never', label: 'Almost never' },
      { value: 'ad-hoc', label: 'When we remember' },
      { value: 'manual-process', label: 'Defined process, still manual' },
      { value: 'automated', label: 'Triggered uniformly at milestones' },
    ],
  },
  {
    id: 'proposals',
    key: 'proposals',
    step: 6,
    type: 'single',
    required: true,
    label: 'How do proposals / quotes work?',
    byIndustry: {
      property: {
        label: 'How do contractor maintenance quotes and landlord spend approvals move?',
        optionLabels: {
          none: 'Phone calls and verbal sign-off',
          'manual-docs': 'Forwarded emails and PDFs chased by hand',
          templates: 'Portal or templates, still manually chased',
          tracked: 'One-tap landlord approval links with timed nudges',
        },
      },
    },
    options: [
      { value: 'none', label: 'Verbal only / none' },
      { value: 'manual-docs', label: 'Manual docs each time' },
      { value: 'templates', label: 'Templates, manual send + chase' },
      { value: 'tracked', label: 'Tracked + automated follow-up' },
    ],
  },
  {
    id: 'appointments',
    key: 'appointments',
    step: 6,
    type: 'single',
    required: true,
    label: 'Bookings / appointments / interviews?',
    byIndustry: {
      property: {
        label: 'How are viewings, routine inspections, and contractor access windows booked?',
      },
    },
    options: [
      { value: 'none', label: 'Rarely scheduled' },
      { value: 'manual', label: 'Back-and-forth email / phone' },
      { value: 'link', label: 'Booking link, no reminders' },
      { value: 'full', label: 'Booking + reminders + no-show handling' },
    ],
  },
  {
    id: 'adminHours',
    key: 'adminHours',
    step: 7,
    type: 'single',
    required: true,
    label: 'Hours per week the team spends on repetitive admin?',
    byIndustry: {
      property: {
        label: 'Hours per week your team spends chasing certs, repairs, quotes, and re-keying admin?',
      },
    },
    options: [
      { value: '0-5', label: 'Under 5', numeric: 3 },
      { value: '6-15', label: '6 to 15', numeric: 10 },
      { value: '16-30', label: '16 to 30', numeric: 22 },
      { value: '31-50', label: '31 to 50', numeric: 40 },
      { value: '51+', label: '51+', numeric: 60 },
    ],
  },
  {
    id: 'conversionRate',
    key: 'conversionRate',
    step: 7,
    type: 'single',
    required: true,
    label: 'Lead to customer / placement conversion rate?',
    byIndustry: {
      property: {
        label: 'Landlord valuation or enquiry-to-instruction conversion rate?',
      },
    },
    options: [
      { value: 'under-5', label: 'Under 5%', numeric: 0.04 },
      { value: '5-10', label: '5 to 10%', numeric: 0.075 },
      { value: '11-20', label: '11 to 20%', numeric: 0.15 },
      { value: '21-35', label: '21 to 35%', numeric: 0.28 },
      { value: '36+', label: '36%+', numeric: 0.4 },
      { value: 'unsure', label: 'Not sure', numeric: null },
    ],
  },
  {
    id: 'avgDeal',
    key: 'avgDeal',
    step: 7,
    type: 'single',
    required: true,
    label: 'Average deal / placement / job value?',
    localizeCurrency: true,
    byIndustry: {
      property: {
        label: 'Average annual management fee per landlord instruction?',
        help: 'Typical single managed door runs roughly 1,500 to 2,500 per year in management fees.',
      },
    },
    options: [
      { value: 'under-500', label: 'Under {sym}500', numeric: 350 },
      { value: '500-2k', label: '{sym}500 to {sym}2,000', numeric: 1200 },
      { value: '2k-5k', label: '{sym}2,000 to {sym}5,000', numeric: 3500 },
      { value: '5k-15k', label: '{sym}5,000 to {sym}15,000', numeric: 9000 },
      { value: '15k-50k', label: '{sym}15,000 to {sym}50,000', numeric: 30000 },
      { value: '50k+', label: '{sym}50,000+', numeric: 75000 },
    ],
  },
  {
    id: 'lostLeadsPct',
    key: 'lostLeadsPct',
    step: 8,
    type: 'single',
    required: true,
    label: 'What % of leads go cold with no real follow-up?',
    byIndustry: {
      property: {
        label: 'What share of landlord enquiries or repair quotes stall without timely follow-up?',
      },
    },
    options: [
      { value: 'under-10', label: 'Under 10%', numeric: 0.08 },
      { value: '10-25', label: '10 to 25%', numeric: 0.18 },
      { value: '26-40', label: '26 to 40%', numeric: 0.33 },
      { value: '41-60', label: '41 to 60%', numeric: 0.5 },
      { value: '60+', label: 'Over 60%', numeric: 0.7 },
      { value: 'unsure', label: 'Not sure', numeric: 0.35 },
    ],
  },
  {
    id: 'database',
    key: 'database',
    step: 8,
    type: 'single',
    required: true,
    label: 'Do you have a dormant lead / candidate / client database?',
    byIndustry: {
      property: {
        label: 'How many past appraisals, landlords, or contacts sit in your records?',
      },
    },
    options: [
      { value: 'none', label: 'No usable list' },
      { value: 'small', label: 'Yes, under 500 contacts' },
      { value: 'medium', label: '500 to 5,000' },
      { value: 'large', label: '5,000+' },
    ],
  },
  {
    id: 'reactivation',
    key: 'reactivation',
    step: 8,
    type: 'single',
    required: true,
    label: 'Do you run reactivation on old leads?',
    byIndustry: {
      property: {
        label: 'Do you follow up systematically with opted-in past landlord appraisals?',
      },
    },
    options: [
      { value: 'never', label: 'Never' },
      { value: 'rare', label: 'Rarely / one-off messages' },
      { value: 'periodic', label: 'A few times a year' },
      { value: 'systematic', label: 'Always-on system' },
    ],
  },
  {
    id: 'bottleneck',
    key: 'bottleneck',
    step: 8,
    type: 'single',
    required: true,
    label: 'Biggest bottleneck right now?',
    byIndustry: {
      property: {
        label: 'Which handoff drains the most hours right now?',
        optionLabels: {
          ops: 'Cert chasing, off-portal repairs & spreadsheet admin',
          followup: 'Waiting on landlord quote approvals & updates',
          speed: 'Portal enquiry & branch phone flood',
          conversion: 'Move-in doc chasing & stalled tenancies',
          retention: 'Month-end owner digests & landlord churn',
          leads: 'Winning new landlord instructions',
        },
      },
    },
    options: [
      { value: 'ops', label: 'Ops / admin overload' },
      { value: 'followup', label: 'Inconsistent follow-up' },
      { value: 'speed', label: 'Slow response / missed enquiries' },
      { value: 'conversion', label: "Leads don't convert" },
      { value: 'retention', label: 'Retention / referrals weak' },
      { value: 'leads', label: 'Not enough quality leads' },
    ],
  },
  {
    id: 'wandFix',
    key: 'wandFix',
    step: 8,
    type: 'single',
    required: true,
    label: 'If you could fix ONE of these in the next 30 days, which would it be?',
    help: 'What hurts and what you would fix first are often different. This steers the top recommendation.',
    byIndustry: {
      property: {
        label: 'If you could fix ONE handoff in the next 30 days, which would it be?',
        optionLabels: {
          ops: 'Cert chasing, off-portal repairs & spreadsheet admin',
          followup: 'Waiting on landlord quote approvals & updates',
          speed: 'Portal enquiry & branch phone flood',
          conversion: 'Move-in doc chasing & stalled tenancies',
          retention: 'Month-end owner digests & landlord churn',
          leads: 'Winning new landlord instructions',
        },
      },
    },
    options: [
      { value: 'ops', label: 'Ops / admin overload' },
      { value: 'followup', label: 'Inconsistent follow-up' },
      { value: 'speed', label: 'Slow response / missed enquiries' },
      { value: 'conversion', label: "Leads don't convert" },
      { value: 'retention', label: 'Retention / referrals weak' },
      { value: 'leads', label: 'Not enough quality leads' },
    ],
  },
  {
    id: 'referrals',
    key: 'referrals',
    step: 8,
    type: 'single',
    required: true,
    label: 'Referral system?',
    byIndustry: {
      property: {
        label: 'How do landlord referrals happen today?',
      },
    },
    options: [
      { value: 'none', label: 'None (pure luck)' },
      { value: 'ask', label: 'We ask sometimes' },
      { value: 'incentive', label: 'Defined ask, still manual' },
      { value: 'automated', label: 'Scheduled referral check-ins' },
    ],
  },
];

export const STEP_META = [
  { step: 1, title: 'Business basics', description: 'Vertical, region, and team size' },
  { step: 2, title: 'Portfolio & enquiry flow', description: 'Volume, sources, and operating model' },
  { step: 3, title: 'Software & tracking', description: 'Existing tools, daily tracking, and web capture' },
  { step: 4, title: 'Speed & chasing', description: 'First response and follow-up discipline' },
  { step: 5, title: 'Updates & reviews', description: 'Owner or lead updates and review requests' },
  { step: 6, title: 'Quotes & bookings', description: 'Approvals, quotes, and scheduling' },
  { step: 7, title: 'Economics', description: 'Weekly admin hours, conversion, and fee value' },
  { step: 8, title: 'Leakage & priorities', description: 'Stalled work, records, and what to fix first' },
];

export function getQuestionsForStep(step) {
  return QUESTIONS.filter((q) => q.step === step);
}

export function getQuestionByKey(key) {
  return QUESTIONS.find((q) => q.key === key) || null;
}

export function totalSteps() {
  return STEP_META.length;
}

/**
 * Return a presentation copy of a question localized for current industry & region.
 * Replaces {sym} placeholders with the active region's currency symbol (£, A$, €, NZ$).
 */
export function formatQuestionForAnswers(question, answers = {}) {
  const ind = answers.industry || 'general';
  const sym = currencySymbolForRegion(answers.region || 'uk');
  const override = question.byIndustry && question.byIndustry[ind];

  const label = (override && override.label) || question.label;
  const help = (override && override.help) || question.help;
  const optLabels = (override && override.optionLabels) || {};

  const options = (question.options || []).map((opt) => {
    const rawLabel = optLabels[opt.value] || opt.label;
    return {
      ...opt,
      label: rawLabel.replace(/\{sym\}/g, sym),
    };
  });

  return {
    ...question,
    label: label.replace(/\{sym\}/g, sym),
    help: help ? help.replace(/\{sym\}/g, sym) : help,
    options,
  };
}

/**
 * Resolve numeric helper values from option selections.
 * Also maps legacy email/sms answers onto nurtureChannels for old sessions.
 */
export function resolveNumericAnswers(answers) {
  const out = { ...answers };

  if (!out.nurtureChannels && (out.email || out.sms)) {
    out.nurtureChannels = deriveNurtureChannels(out.email, out.sms);
  }

  if (out.avgDeal === '15k+') {
    out.avgDeal = '15k-50k';
  }

  // Normalize propertySoftware to array if passed as comma-separated string
  if (typeof out.propertySoftware === 'string') {
    out.propertySoftware = out.propertySoftware
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  for (const q of QUESTIONS) {
    const val = out[q.key];
    if (val == null) continue;
    const opt = (q.options || []).find((o) => o.value === val);
    if (opt && Object.prototype.hasOwnProperty.call(opt, 'numeric')) {
      out[`${q.key}Numeric`] = opt.numeric;
    }
    if (opt && opt.size) out.businessSize = opt.size;
  }
  return out;
}

/** Map historical email/sms pair onto the merged nurture scale. */
export function deriveNurtureChannels(email, sms) {
  if (email === 'advanced' || sms === 'automated') return 'automated';
  if (email === 'tool' || sms === 'business') return 'tool';
  if (email === 'ad-hoc' || sms === 'manual') return 'ad-hoc';
  if (email === 'no' && (sms === 'no' || !sms)) return 'no';
  if (!email && !sms) return undefined;
  return 'ad-hoc';
}
