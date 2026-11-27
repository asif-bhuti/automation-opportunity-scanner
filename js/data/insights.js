/**
 * Industry insight packs (v4).
 * Verified 2026 geo-gated stats for Property Management (UK, AU, IE, NZ),
 * plus solar, recruitment, marketing, and general research callouts.
 * Zero em dashes, zero exclamation marks, zero Awaab's Law claims on UK private rentals.
 */

import { resolveNumericAnswers } from './questions.js';

export const REGIONS = {
  uk: { id: 'uk', label: 'United Kingdom', currency: 'GBP', locale: 'en-GB', symbol: '£' },
  au: { id: 'au', label: 'Australia', currency: 'AUD', locale: 'en-AU', symbol: 'A$' },
  ie: { id: 'ie', label: 'Ireland', currency: 'EUR', locale: 'en-IE', symbol: '€' },
  nz: { id: 'nz', label: 'New Zealand', currency: 'NZD', locale: 'en-NZ', symbol: 'NZ$' },
  other: { id: 'other', label: 'Other', currency: 'GBP', locale: 'en-GB', symbol: '£' },
};

export function getRegion(id) {
  return REGIONS[id] || REGIONS.uk;
}

function resolve(a) {
  return a && a.monthlyLeadsNumeric === undefined ? resolveNumericAnswers(a) : a || {};
}

function hasSoftware(a, toolId) {
  const list = Array.isArray(a?.propertySoftware) ? a.propertySoftware : [];
  return list.includes(toolId);
}

/**
 * Insight shape:
 *  id, industry, attachTo: 'leak:<cat>' | 'automation:<id>' | 'report',
 *  title, stat, body, severity: 'info' | 'warning' | 'critical',
 *  when(answers, ctx) -> boolean
 */
export const INSIGHTS = [
  // ---------------- PROPERTY MANAGEMENT & LETTING AGENCIES ----------------
  {
    id: 'prop-uk-prs-dec15',
    industry: 'property',
    attachTo: 'report',
    severity: 'critical',
    title: 'UK PRS Database opens 15 December 2026',
    stat: '£7,000 to £40,000',
    body: 'England begins opening the Private Rented Sector Database on 15 December 2026 (West Midlands first, with early registration England-wide). Advertising a let without valid landlord and property registration IDs breaches Section 82, carrying civil fines up to £7,000 and up to £40,000 or criminal prosecution for repeat breaches.',
    when: (a) => a.region === 'uk' || a.region === 'other',
  },
  {
    id: 'prop-uk-damp-hhsrs',
    industry: 'property',
    attachTo: 'automation:prop-repairs-quotes',
    severity: 'critical',
    title: 'UK private-rental damp and mould liability',
    stat: 'HHSRS Cat 1',
    body: 'Private rented damp and mould complaints already carry live enforcement under the Homes (Fitness for Human Habitation) Act 2018, HHSRS Category 1 hazards, and £7,000 local-authority civil fines. Logging every off-portal tenant message with photos and response timestamps protects your office.',
    when: (a) => a.region === 'uk' || a.region === 'other',
  },
  {
    id: 'prop-ie-rtb-7day',
    industry: 'property',
    attachTo: 'report',
    severity: 'critical',
    title: 'Ireland RTB 7-day statutory filing rule',
    stat: '€15k + €15k',
    body: 'Ireland rental reforms live since 14 September 2026 require Notices of Termination and Rent Reviews to be submitted to the RTB within 7 days of service. Improper Conduct sanctions reach €15,000 plus up to €15,000 in matching cost orders.',
    when: (a) => a.region === 'ie',
  },
  {
    id: 'prop-au-nsw-vic-qld',
    industry: 'property',
    attachTo: 'report',
    severity: 'critical',
    title: 'Australian 2026 state compliance penalties',
    stat: 'A$110k / A$55k',
    body: 'Under NSW Property and Stock Agents Amendment Act enforcement, penalties reach A$110,000 for corporations and A$55,000 for individuals alongside mandatory strata committee training. VIC enforces 2-yearly gas and electrical safety checks, while QLD enforces strict 48-hour entry notices and pool safety compliance.',
    when: (a) => a.region === 'au',
  },
  {
    id: 'prop-nz-healthy-homes',
    industry: 'property',
    attachTo: 'report',
    severity: 'critical',
    title: 'New Zealand Healthy Homes mandatory in 2026',
    stat: '100% active',
    body: 'Following the 1 July 2025 deadline, signed Healthy Homes compliance statements and active compliance records are mandatory across all tenancies in 2026, with Tenancy Tribunal exemplary damages for non-compliance.',
    when: (a) => a.region === 'nz',
  },
  {
    id: 'prop-shadow-pms',
    industry: 'property',
    attachTo: 'leak:admin',
    severity: 'warning',
    title: 'The Excel and Outlook shadow PMS reality',
    stat: '226 vs 156',
    body: 'Even agencies running Alto, Reapit, PropertyMe, or Console Cloud still run daily cert chasing, repairs, and owner updates in spreadsheets and Outlook. Across 1,550 validated property operations records, Excel and Outlook outnumber all 14 dedicated PM platforms combined (226 mentions vs 156).',
    when: (a) =>
      a.crm === 'none' ||
      a.crm === 'spreadsheet' ||
      hasSoftware(a, 'spreadsheets-m365') ||
      (typeof a.adminHoursNumeric === 'number' && a.adminHoursNumeric >= 16),
  },
  {
    id: 'prop-chatbot-risk',
    industry: 'property',
    attachTo: 'automation:prop-arrears-monitor',
    severity: 'warning',
    title: 'Why autonomous tenant chatbots backfire',
    stat: 'Draft-first',
    body: 'Unsupervised AI bots have promised late rent extensions while staff served eviction notices, and broken down on distressed tenants. Every arrears reply, legal notice, and spend decision above your agreed limit stays draft-first for human sign-off.',
    when: () => true,
  },
  {
    id: 'prop-compliance-workload',
    industry: 'property',
    attachTo: 'automation:prop-compliance-chase',
    severity: 'warning',
    title: 'Compliance sits in 71% of PM hires',
    stat: '71% of roles',
    body: 'Across UK, AU, IE, and NZ property management roles, 71% require manual compliance chasing (79% in Ireland, 72% in Australia, 71% in the UK). Running scheduled chases and fault-code alerts inside your own accounts removes hours without handing your data to a third-party SaaS.',
    when: () => true,
  },
  {
    id: 'prop-owner-approval-lag',
    industry: 'property',
    attachTo: 'leak:followup',
    severity: 'warning',
    title: 'Stalled landlord quote approvals',
    stat: 'Days lost',
    body: 'Most maintenance delays are not contractor work time. They are quotes sitting unread in landlord inboxes waiting for scope approval while tenants chase your desk for updates.',
    when: () => true,
  },
  {
    id: 'prop-eom-reporting',
    industry: 'property',
    attachTo: 'automation:prop-owner-digest-reviews',
    severity: 'info',
    title: 'Bespoke owner updates and CMA 2024 review rules',
    stat: 'No review gating',
    body: 'Every landlord wants a slightly different monthly summary, and selective review gating is banned under the UK CMA DMCC Act 2024. Assembling verified job photos into draft monthly digests and sending uniform milestone review invites fixes both cleanly.',
    when: () => true,
  },
  {
    id: 'prop-franchise-bolton',
    industry: 'property',
    attachTo: 'report',
    severity: 'info',
    title: 'Franchise-safe branch bolt-on',
    stat: 'Zero HQ touch',
    body: 'Owner-operator franchisees rarely control corporate websites or HQ software toggles. Every workflow runs strictly on your branch mailbox, cloud drive, and scheduled exports without altering franchisor systems.',
    when: (a) => a.businessModel === 'franchisee',
  },
  {
    id: 'prop-fixflo-complement',
    industry: 'property',
    attachTo: 'report',
    severity: 'info',
    title: 'Plugs in beside Fixflo without replacing it',
    stat: 'No rip-out',
    body: 'Fixflo handles tenants who log into the portal well. The unserved gap is off-portal WhatsApp, email, and phone messages plus stalled landlord quote approvals, which bolt onto Fixflo alerts cleanly.',
    when: (a) => hasSoftware(a, 'fixflo'),
  },
  {
    id: 'prop-au-leasing-covered',
    industry: 'property',
    attachTo: 'report',
    severity: 'info',
    title: 'Portal enquiry routing already covered',
    stat: 'Skipped',
    body: 'Because your office already runs InspectRealEstate, Snug, or 2Apply, we suppressed basic tenant enquiry routing from your recommendations and focused on compliance, off-portal repairs, and owner approvals.',
    when: (a) => (a.region === 'au' || a.region === 'nz') && hasSoftware(a, 'ire-snug-2apply'),
  },

  // ---------------- SOLAR ----------------
  {
    id: 'solar-speed-400',
    industry: 'solar',
    attachTo: 'leak:response',
    severity: 'critical',
    title: 'The 5-minute window',
    stat: '-400%',
    body: "Contact rates drop 400% if a solar lead isn't called within 5 minutes. 70% of inbound solar leads go cold without an instant callback.",
    when: (a) =>
      a.responseTime === 'same-day' || a.responseTime === '1-2-days' || a.responseTime === 'slower',
  },
  {
    id: 'solar-quote-abandonment',
    industry: 'solar',
    attachTo: 'automation:abandoned-quote-followup',
    severity: 'critical',
    title: 'Abandoned quote bleed',
    stat: '40%',
    body: "40% of proposals sent go cold. Across the industry that's roughly €20k/month of lost pipeline for a mid-size installer.",
    when: () => true,
  },
  {
    id: 'solar-seai-grant',
    industry: 'solar',
    attachTo: 'automation:seai-grant-automation',
    severity: 'warning',
    title: 'SEAI grant paralysis (IE)',
    stat: '€1.8k to €2.4k',
    body: 'One typo in the MPRN and the SEAI grant sits unpaid for 6 weeks (€1,800 to €2,400 per failure, ~5% of pipeline). NC6 and DG forms compound it.',
    when: (a) => a.region === 'ie',
  },
  {
    id: 'solar-battery-upsell',
    industry: 'solar',
    attachTo: 'automation:battery-upsell-automation',
    severity: 'warning',
    title: 'The forgotten battery',
    stat: '€3k to €5k',
    body: '50% of closed solar deals could attach a battery. Each miss is €3k to €5k of margin that vanishes because nobody asked at quote stage.',
    when: () => true,
  },
  {
    id: 'solar-maintenance-attrition',
    industry: 'solar',
    attachTo: 'automation:maintenance-reminders',
    severity: 'warning',
    title: 'Maintenance attrition',
    stat: '€30k to €60k/yr',
    body: '95% of past installs never generate maintenance revenue. At €150 to €300/install/year, a 200-install base is €30k to €60k/year uncollected recurring revenue.',
    when: (a) =>
      a.employees === '6-15' ||
      a.employees === '16-50' ||
      a.employees === '51+' ||
      (typeof a.monthlyLeadsNumeric === 'number' && a.monthlyLeadsNumeric >= 50),
  },
  {
    id: 'solar-truck-rolls',
    industry: 'solar',
    attachTo: 'automation:survey-qualification',
    severity: 'info',
    title: 'Unqualified truck rolls',
    stat: '€150 x 20%',
    body: '20% of site surveys are wasted visits at ~€150 each. A pre-survey qualification form filters dead roofs before the truck leaves the yard.',
    when: () => true,
  },
  {
    id: 'solar-referral-cac',
    industry: 'solar',
    attachTo: 'automation:referral-campaigns',
    severity: 'info',
    title: 'Referral CAC waste',
    stat: '€1k to €1.5k',
    body: "80% of completed jobs never produce a review or referral. With €1k to €1.5k CAC per new lead, every missed referral is acquisition spend you didn't need.",
    when: () => true,
  },
  {
    id: 'solar-margin-collapse',
    industry: 'solar',
    attachTo: 'report',
    severity: 'critical',
    title: 'Margin collapse warning',
    stat: '30% -> 10%',
    body: 'Scaling past ~20 installs/month, gross margins of 20 to 40% collapse to net 8 to 10% from unbilled admin bloat: 2 to 4 day quoting, 30 min/job of grant paperwork, and leads going cold without a 5-minute callback.',
    when: (a) =>
      (typeof a.monthlyLeadsNumeric === 'number' && a.monthlyLeadsNumeric >= 75) ||
      ((a.employees === '6-15' || a.employees === '16-50' || a.employees === '51+') &&
        typeof a.adminHoursNumeric === 'number' &&
        a.adminHoursNumeric >= 22),
  },
  {
    id: 'solar-franchise-speed',
    industry: 'solar',
    attachTo: 'report',
    severity: 'info',
    title: 'Franchise speed-to-lead',
    stat: '#1',
    body: "Franchisor-provided leads make speed-to-lead your #1 bottleneck. When the franchisor sends a lead and you're on a roof, who calls back and how fast?",
    when: (a) => a.businessModel === 'franchisee',
  },

  // ---------------- RECRUITMENT ----------------
  {
    id: 'rec-speed-candidate',
    industry: 'recruitment',
    attachTo: 'leak:response',
    severity: 'critical',
    title: 'Candidate attention window',
    stat: '10 min',
    body: 'Top candidates are off the market in 10 days, and 78% of placements go to the agency that responds first. An hour of silence is a lost fee.',
    when: (a) =>
      a.responseTime === 'same-day' || a.responseTime === '1-2-days' || a.responseTime === 'slower',
  },
  {
    id: 'rec-dead-database',
    industry: 'recruitment',
    attachTo: 'automation:ats-reactivation',
    severity: 'critical',
    title: 'The £40k database',
    stat: '70%',
    body: "70% of placements come from candidates already in the ATS. A dormant database of 2,000 candidates is typically £40k+/year in fees you're paying job boards to replace.",
    when: () => true,
  },
  {
    id: 'rec-no-show-cost',
    industry: 'recruitment',
    attachTo: 'automation:interview-reminders',
    severity: 'warning',
    title: 'No-show bleed',
    stat: '25%',
    body: 'Interview no-show rates run ~25% without SMS confirmations. Every no-show burns a client panel slot and recruiter diary time, and clients remember who sent the no-show.',
    when: () => true,
  },
  {
    id: 'rec-counter-offer',
    industry: 'recruitment',
    attachTo: 'automation:counter-offer-shield',
    severity: 'warning',
    title: 'Counter-offer kill zone',
    stat: '30 to 50%',
    body: '30 to 50% of placed candidates get counter-offers. Deals die between offer and start date when nobody is nurturing the candidate. A structured pre-start sequence halves fallouts.',
    when: () => true,
  },
  {
    id: 'rec-client-ghosting',
    industry: 'recruitment',
    attachTo: 'leak:followup',
    severity: 'info',
    title: 'Client feedback lag',
    stat: '3 days',
    body: 'Feedback that takes 3+ days kills candidate interest and your credibility. Automated shortlist + feedback chases cut time-to-feedback by half.',
    when: (a) => a.followup === 'none' || a.followup === 'manual',
  },

  // ---------------- MARKETING ----------------
  {
    id: 'mkt-proposal-decay',
    industry: 'marketing',
    attachTo: 'leak:followup',
    severity: 'critical',
    title: 'Proposal half-life',
    stat: '7 days',
    body: 'Proposal win rates collapse after 7 days of silence. Agencies that send tracked proposals with automated day-2/day-5 value nudges win ~35% more of the same pipeline.',
    when: (a) => a.proposals !== 'tracked',
  },
  {
    id: 'mkt-report-tax',
    industry: 'marketing',
    attachTo: 'automation:reporting-automation',
    severity: 'warning',
    title: 'The reporting tax',
    stat: '8h/client',
    body: "Manual reporting burns ~8 hours per client per month. At a £45/hr blended rate and 10 clients, that's £43k/year of senior time spent copy-pasting screenshots.",
    when: () => true,
  },
  {
    id: 'mkt-churn-surprise',
    industry: 'marketing',
    attachTo: 'automation:churn-early-warning',
    severity: 'critical',
    title: 'Churn surprise',
    stat: '60 days',
    body: 'Retainer churn shows up as a surprise cancellation email, yet the signals (reply latency, login drops, scope friction) appear ~60 days earlier. An early-warning trigger saves 1 to 2 accounts/year.',
    when: () => true,
  },
  {
    id: 'mkt-onboarding-ttv',
    industry: 'marketing',
    attachTo: 'automation:client-onboarding',
    severity: 'info',
    title: 'Time-to-first-value',
    stat: '2x',
    body: 'Clients who see first value in week 1 renew at 2x the rate of clients stuck in a 3-week onboarding scavenger hunt. Access checklists and asset collection can run themselves.',
    when: (a) =>
      a.followup === 'manual' ||
      (typeof a.adminHoursNumeric === 'number' && a.adminHoursNumeric >= 16),
  },
  {
    id: 'mkt-scope-creep',
    industry: 'marketing',
    attachTo: 'automation:scope-creep-guard',
    severity: 'warning',
    title: 'Scope creep leak',
    stat: '15 to 25%',
    body: 'Untracked scope creep eats 15 to 25% of retainer margin. Automated change-request capture and utilisation alerts stop "quick favours" from becoming free retainers.',
    when: () => true,
  },

  // ---------------- GENERAL ----------------
  {
    id: 'gen-speed',
    industry: 'general',
    attachTo: 'leak:response',
    severity: 'critical',
    title: 'Speed wins the job',
    stat: '5 min',
    body: 'Businesses that respond within 5 minutes are 8x more likely to convert the lead. After an hour, most buyers have already booked a competitor.',
    when: (a) =>
      a.responseTime === 'same-day' || a.responseTime === '1-2-days' || a.responseTime === 'slower',
  },
  {
    id: 'gen-referral',
    industry: 'general',
    attachTo: 'leak:referrals',
    severity: 'info',
    title: 'The unpaid channel',
    stat: '£0 ad spend',
    body: "Referrals are the cheapest demand you'll ever get, and the least systematised. A timed ask beats goodwill every time.",
    when: () => true,
  },
];

export function getInsightsFor(industryId, answers, ctx = {}) {
  const a = resolve(answers);
  return INSIGHTS.filter((i) => i.industry === industryId).filter((i) => safeWhen(i, a, ctx));
}

export function insightForAutomation(industryId, automationId, answers, ctx = {}) {
  const a = resolve(answers);
  return (
    INSIGHTS.find(
      (i) =>
        i.industry === industryId &&
        i.attachTo === `automation:${automationId}` &&
        safeWhen(i, a, ctx)
    ) || null
  );
}

export function insightsForLeakCategory(industryId, categoryId, answers, ctx = {}) {
  const a = resolve(answers);
  return INSIGHTS.filter(
    (i) =>
      i.industry === industryId &&
      i.attachTo === `leak:${categoryId}` &&
      safeWhen(i, a, ctx)
  );
}

export function reportLevelInsights(industryId, answers, ctx = {}) {
  const a = resolve(answers);
  return INSIGHTS.filter(
    (i) =>
      i.industry === industryId && i.attachTo === 'report' && safeWhen(i, a, ctx)
  );
}

function safeWhen(i, answers, ctx) {
  try {
    return i.when(answers, ctx);
  } catch {
    return false;
  }
}
