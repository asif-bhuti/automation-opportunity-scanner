/**
 * Decision engine (v4): maps answers + score to ranked automation opportunities.
 * Enforces Property Management stack kill-rules (AU/NZ InspectRealEstate/Snug/2Apply,
 * Tapi/Kolmeo maintenance triage narrowing, Goodlord move-in suppression, Fixflo bolt-on).
 */

import { AUTOMATIONS } from './data/automations.js';
import { getIndustry } from './data/industries.js';
import { resolveNumericAnswers } from './data/questions.js';

function softwareSet(a) {
  const list = Array.isArray(a?.propertySoftware) ? a.propertySoftware : [];
  return new Set(list);
}

/**
 * Build boolean trigger flags from answers.
 * @param {Record<string, unknown>} a
 */
export function buildTriggers(a) {
  const admin = a.adminHoursNumeric;
  const leads = a.monthlyLeadsNumeric;
  const nurture = a.nurtureChannels;
  const sw = softwareSet(a);
  const isAuOrNz = a.region === 'au' || a.region === 'nz';

  return {
    noCrm: a.crm === 'none',
    spreadsheetCrm: a.crm === 'spreadsheet' || sw.has('spreadsheets-m365'),
    manualFollowup: a.followup === 'none' || a.followup === 'manual',
    slowResponse:
      a.responseTime === 'same-day' ||
      a.responseTime === '1-2-days' ||
      a.responseTime === 'slower',
    noReviews: a.reviews === 'never' || a.reviews === 'ad-hoc',
    weakWebsite: a.website === 'none' || a.website === 'brochure' || a.website === 'forms',
    highLeadVolume: typeof leads === 'number' && leads >= 50,
    noSms: nurture === 'no',
    usesEmail: nurture === 'tool' || nurture === 'automated' || nurture === 'ad-hoc',
    weakNurture: nurture === 'no' || nurture === 'ad-hoc',
    manualProposals:
      a.proposals === 'manual-docs' ||
      a.proposals === 'templates' ||
      a.proposals === 'none',
    noProposalFollowup: a.proposals !== 'tracked',
    hasAppointments: a.appointments && a.appointments !== 'none',
    manualAdmin: a.appointments === 'manual' || a.followup === 'manual',
    highAdminHours: typeof admin === 'number' && admin >= 22,
    hasDatabase: a.database === 'small' || a.database === 'medium' || a.database === 'large',
    noReactivation: a.reactivation === 'never' || a.reactivation === 'rare',
    noReferrals: a.referrals === 'none' || a.referrals === 'ask',
    // Property stack signals
    isProperty: a.industry === 'property',
    isAuOrNz,
    hasFixflo: sw.has('fixflo'),
    hasGoodlord: sw.has('goodlord'),
    hasIreSnug2Apply: sw.has('ire-snug-2apply'),
    hasTapiKolmeo: sw.has('tapi-kolmeo'),
    hasShadowPms: sw.has('spreadsheets-m365') || a.crm === 'spreadsheet' || a.crm === 'none',
  };
}

/**
 * Determine whether a Property Management workflow should be suppressed due to incumbent software kill-rules.
 */
function suppressedByStack(autoId, answers, triggers) {
  if (answers.industry !== 'property') return false;
  // AU/NZ shops running InspectRealEstate, Snug, 2Apply, or Kolmeo already cover portal viewing routing
  if (autoId === 'prop-enquiry-router' && triggers.isAuOrNz && (triggers.hasIreSnug2Apply || triggers.hasTapiKolmeo)) {
    return true;
  }
  // UK Goodlord shops already cover referencing, Right to Rent, and AST e-sign
  if (autoId === 'prop-movein-gate' && triggers.hasGoodlord) {
    return true;
  }
  return false;
}

/**
 * Tailor workflow presentation for incumbent software boundaries (Fixflo / Tapi / Kolmeo).
 */
function tailorForStack(auto, answers, triggers) {
  if (answers.industry !== 'property') return auto;

  if (auto.id === 'prop-repairs-quotes' && triggers.hasTapiKolmeo) {
    return {
      ...auto,
      name: 'One-Tap Landlord Quote Approval Accelerator',
      summary:
        'Skips basic maintenance portal triage (already covered by Tapi or Kolmeo) and bolts on one-tap landlord quote approval cards with 24h and 48h chasing plus mid-repair owner updates inside your own accounts.',
      modules: ['Landlord Quote Approvals'],
    };
  }

  if (auto.id === 'prop-repairs-quotes' && triggers.hasFixflo) {
    return {
      ...auto,
      summary:
        'Sits beside Fixflo (never replaces it): captures off-portal WhatsApp, email, and phone repair reports into your tracker, flags damp or urgent hazards immediately, and chases stalled landlord quote approvals with one-tap approval cards inside your own accounts.',
    };
  }

  return auto;
}

/**
 * @param {Record<string, unknown>} rawAnswers
 * @param {{ opportunityScore?: number, maturityScore?: number }} scoring
 * @param {{ totalAnnualLeak?: number, recoverableAnnual?: number, avgDeal?: number, monthlyLeads?: number, conversionRate?: number, hoursSavedPotential?: number }} leak
 * @param {number} [limit=7]
 */
export function recommendAutomations(rawAnswers, scoring = {}, leak = {}, limit = 7) {
  const answers = resolveNumericAnswers(rawAnswers || {});
  const industryId = answers.industry || 'general';
  const industry = getIndustry(industryId);
  const triggers = buildTriggers(answers);

  const candidates = [];

  for (const rawAuto of Object.values(AUTOMATIONS)) {
    if (!industryAllows(rawAuto, industryId)) continue;
    if (suppressedByStack(rawAuto.id, answers, triggers)) continue;

    const auto = tailorForStack(rawAuto, answers, triggers);

    const matchedTriggers = Object.entries(auto.triggers || {})
      .filter(([, needed]) => needed)
      .filter(([flag]) => triggers[flag]);

    const isIndustryDefault = (industry.modules || []).includes(auto.id);
    if (matchedTriggers.length === 0 && !isIndustryDefault) continue;

    const triggerBoost = matchedTriggers.length * 8;
    const industryBoost = isIndustryDefault ? 6 : 0;
    const bottleneckBoost = bottleneckBoostFor(auto, answers.bottleneck);
    const wandBoost = bottleneckBoostFor(auto, answers.wandFix) * 1.2;
    const geoBoost = geoPriorityBoost(auto.id, answers);
    const priorityScore =
      auto.priorityWeight + triggerBoost + industryBoost + bottleneckBoost + wandBoost + geoBoost;

    const estimatedAnnualValue = estimateValue(auto, leak, answers);
    const hoursSaved = auto.hoursSavedPerWeek;
    const roiMultiple =
      estimatedAnnualValue > 0
        ? estimatedAnnualValue / estimateImplementationCost(auto)
        : 0;

    candidates.push({
      ...auto,
      matchedTriggers: matchedTriggers.map(([k]) => k),
      priorityScore,
      estimatedAnnualValue,
      hoursSavedPerWeek: hoursSaved,
      roiMultiple: Math.round(roiMultiple * 10) / 10,
      difficultyLabel: difficultyLabel(auto.difficulty),
      timelineLabel: `${auto.timelineDays} days`,
    });
  }

  candidates.sort((a, b) => b.priorityScore - a.priorityScore);

  const seen = new Set();
  const top = [];
  for (const c of candidates) {
    if (seen.has(c.id)) continue;
    seen.add(c.id);
    top.push(c);
    if (top.length >= limit) break;
  }

  return top.map((item, index) => ({
    ...item,
    rank: index + 1,
    priority:
      index === 0 ? 'P0 - Do first' : index < 3 ? 'P1 - This quarter' : 'P2 - 90-day roadmap',
  }));
}

function industryAllows(auto, industryId) {
  const list = auto.industries || ['*'];
  // Property Management uses its dedicated plain-English letting workflow library exclusively
  if (industryId === 'property') return list.includes('property');
  return list.includes('*') || list.includes(industryId);
}

function geoPriorityBoost(autoId, answers) {
  if (answers.industry !== 'property') return 0;
  if (autoId === 'prop-compliance-chase' && (answers.region === 'uk' || answers.region === 'ie')) {
    return 8;
  }
  if (autoId === 'prop-repairs-quotes' && (answers.region === 'au' || answers.region === 'nz')) {
    return 6;
  }
  return 0;
}

function bottleneckBoostFor(auto, bottleneck) {
  if (!bottleneck) return 0;
  const map = {
    leads: [
      'prop-missed-call-recovery',
      'prop-enquiry-router',
      'lead-capture',
      'outbound',
      'ats-reactivation',
      'abandoned-quote-followup',
    ],
    speed: [
      'prop-enquiry-router',
      'prop-missed-call-recovery',
      'missed-call-recovery',
      'followup-automation',
      'quote-reminders',
    ],
    followup: [
      'prop-repairs-quotes',
      'prop-compliance-chase',
      'prop-arrears-monitor',
      'followup-automation',
      'proposal-followup',
      'client-followup',
      'candidate-nurture',
      'counter-offer-shield',
      'battery-upsell-automation',
    ],
    conversion: [
      'prop-movein-gate',
      'prop-enquiry-router',
      'proposal-followup',
      'quote-reminders',
      'crm-pipeline',
      'lead-capture',
      'survey-qualification',
      'battery-upsell-automation',
    ],
    ops: [
      'prop-compliance-chase',
      'prop-repairs-quotes',
      'prop-movein-gate',
      'reporting-automation',
      'client-onboarding',
      'crm-pipeline',
      'interview-reminders',
      'seai-grant-automation',
      'contract-compliance-pack',
      'scope-creep-guard',
    ],
    retention: [
      'prop-owner-digest-reviews',
      'prop-arrears-monitor',
      'review-automation',
      'referral-requests',
      'upsell-sequences',
      'referral-campaigns',
      'churn-early-warning',
      'maintenance-reminders',
    ],
  };
  const ids = map[bottleneck] || [];
  return ids.includes(auto.id) ? 10 : 0;
}

function estimateValue(auto, leak, answers) {
  const recoverable = leak.recoverableAnnual || leak.totalAnnualLeak || 0;
  const fromLift =
    (leak.monthlyLeads || answers.monthlyLeadsNumeric || 20) *
    (leak.conversionRate || answers.conversionRateNumeric || 0.15) *
    (leak.avgDeal || answers.avgDealNumeric || 1500) *
    12 *
    (auto.revenueLiftPct || 0);

  const wage = leak.hourlyWage || getIndustry(answers.industry || 'general').hourlyWage;
  const fromHours = (auto.hoursSavedPerWeek || 0) * wage * 48;

  const share = Math.min(0.35, 0.12 + (auto.priorityWeight || 50) / 500);
  const fromLeak = recoverable * share;

  return Math.round(Math.max(fromLift + fromHours * 0.5, fromLeak));
}

function estimateImplementationCost(auto) {
  const base = { low: 1500, medium: 3000, high: 6000 };
  return base[auto.difficulty] || 2500;
}

function difficultyLabel(d) {
  switch (d) {
    case 'low':
      return 'Low (days, not weeks)';
    case 'medium':
      return 'Medium (2 to 4 weeks)';
    case 'high':
      return 'High (specialist build)';
    default:
      return d || 'Medium';
  }
}

/**
 * 90-day roadmap buckets from ranked automations.
 */
export function buildRoadmap(recommendations) {
  const list = recommendations || [];
  return {
    days0to30: list
      .filter((_, i) => i < 2)
      .map((item) =>
        roadmapItem(
          item,
          'Foundation',
          'Wire the highest-drain handoff inside your own accounts first',
          'Days 0-30'
        )
      ),
    days31to60: list
      .filter((_, i) => i >= 2 && i < 4)
      .map((item) =>
        roadmapItem(
          item,
          'Momentum',
          'Connect the next workflow and remove manual re-keying',
          'Days 31-60'
        )
      ),
    days61to90: list
      .filter((_, i) => i >= 4 && i < 7)
      .map((item) =>
        roadmapItem(
          item,
          'Compound',
          'Measure reclaimed hours and expand what pays back fastest',
          'Days 61-90'
        )
      ),
  };
}

function roadmapItem(a, phase, objective, timelineLabel) {
  return {
    id: a.id,
    name: a.name,
    phase,
    objective,
    timelineLabel,
    timelineDays: a.timelineDays,
    difficulty: a.difficulty,
    estimatedAnnualValue: a.estimatedAnnualValue,
  };
}
