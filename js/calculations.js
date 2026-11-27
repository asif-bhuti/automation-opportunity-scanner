/**
 * Revenue leak + time-cost calculations (v4).
 * Currency resolved from region answers (GBP, AUD A$, EUR, NZD NZ$).
 * Includes door-based and PM-hour economics for Property Management.
 */

import { getIndustry } from './data/industries.js';
import { getRegion } from './data/insights.js';
import { resolveNumericAnswers } from './data/questions.js';

const WEEKS_PER_YEAR = 48; // working weeks after leave buffer
const CALENDAR_WEEKS = 52;

const REGION_WAGE_MULT = {
  uk: 1.0,
  au: 1.6, // AU PM salaries ~A$80k-A$95k vs UK ~£33k
  ie: 1.15,
  nz: 1.45,
  other: 1.0,
};

/** Resolve display currency from answers. */
export function currencyForAnswers(rawAnswers) {
  const region = getRegion((rawAnswers || {}).region || 'uk');
  return { currency: region.currency, locale: region.locale, region: region.id };
}

function estimateManagedDoors(a, industry) {
  if (typeof a.managedDoorsNumeric === 'number' && a.managedDoorsNumeric > 0) {
    return a.managedDoorsNumeric;
  }
  if (a.industry !== 'property') return 0;
  switch (a.employees) {
    case '1':
      return 45;
    case '2-5':
      return 110;
    case '6-15':
      return 220;
    case '16-50':
      return 420;
    case '51+':
      return 650;
    default:
      return industry.defaultManagedDoors || 175;
  }
}

/**
 * @param {Record<string, unknown>} rawAnswers
 * @returns {object}
 */
export function calculateRevenueLeak(rawAnswers) {
  const a = resolveNumericAnswers(rawAnswers || {});
  const industry = getIndustry(a.industry || 'general');
  const isProperty = industry.id === 'property';
  const cur = currencyForAnswers(a);

  const monthlyLeads = pickNumber(a.monthlyLeadsNumeric, 20);
  const conversionRate = pickNumber(
    a.conversionRateNumeric,
    industry.defaultConversionRate
  );
  const avgDeal = pickNumber(a.avgDealNumeric, industry.defaultDealValue);
  const lostLeadsPct = pickNumber(a.lostLeadsPctNumeric, 0.35);
  const adminHours = pickNumber(a.adminHoursNumeric, 10);
  const wageMult = isProperty ? (REGION_WAGE_MULT[cur.region] || 1.0) : 1.0;
  const hourlyWage = Math.round(industry.hourlyWage * wageMult);
  const managedDoors = estimateManagedDoors(a, industry);

  // Direct leak: stalled enquiries / cold leads x conversion x fee value
  const monthlyLostLeads = monthlyLeads * lostLeadsPct;
  const monthlyRevenueLeak = monthlyLostLeads * conversionRate * avgDeal;
  const annualRevenueLeak = monthlyRevenueLeak * 12;

  // Follow-up & quote-approval leakage
  const followupFactor = followupMultiplier(a.followup);
  const followupLeakMonthly = monthlyLeads * conversionRate * avgDeal * followupFactor * 0.15;
  const annualFollowupLeak = followupLeakMonthly * 12;

  // Response-time leakage
  const responseFactor = responseMultiplier(a.responseTime);
  const responseLeakMonthly = monthlyLeads * conversionRate * avgDeal * responseFactor * 0.12;
  const annualResponseLeak = responseLeakMonthly * 12;

  // Referral & retention leakage
  const referralFactor = referralMultiplier(a.referrals);
  const annualReferralLeak = monthlyLeads * conversionRate * avgDeal * 12 * referralFactor * 0.08;

  // Admin labour cost (for property, scales transparently on weekly PM/coordinator hours;
  // adds a modest door-load factor when portfolios exceed 250 doors and admin is high)
  const doorOverheadHours =
    isProperty && managedDoors >= 250 && (a.crm === 'spreadsheet' || a.crm === 'none')
      ? Math.round((managedDoors / 100) * 1.5)
      : 0;
  const effectiveAdminHours = adminHours + doorOverheadHours;
  const annualAdminCost = effectiveAdminHours * hourlyWage * WEEKS_PER_YEAR;
  const pmHoursPer100Doors =
    isProperty && managedDoors > 0 ? round((effectiveAdminHours / managedDoors) * 100, 1) : 0;

  // Database reactivation potential
  const dbContacts = databaseSize(a.database);
  const reactivationRate = a.reactivation === 'systematic' ? 0 : 0.06;
  const annualReactivationValue =
    dbContacts * reactivationRate * conversionRate * avgDeal;

  const roundedRevenueLeak = roundMoney(annualRevenueLeak);
  const roundedFollowupLeak = roundMoney(annualFollowupLeak);
  const roundedResponseLeak = roundMoney(annualResponseLeak);
  const roundedReferralLeak = roundMoney(annualReferralLeak);
  const roundedAdminCost = roundMoney(annualAdminCost);

  const totalAnnualLeak =
    roundedRevenueLeak +
    roundedFollowupLeak +
    roundedResponseLeak +
    roundedReferralLeak +
    roundedAdminCost;

  const estimatedAnnualRevenue = isProperty && managedDoors > 0
    ? roundMoney(Math.max(managedDoors * avgDeal, monthlyLeads * conversionRate * avgDeal * 12))
    : roundMoney(monthlyLeads * conversionRate * avgDeal * 12);

  const labels = isProperty
    ? {
        'lost-leads': 'Off-portal repairs & unworked enquiries',
        followup: 'Stalled quotes & landlord chasing',
        response: 'Slow portal & valuation replies',
        referrals: 'Untapped landlord retention & referrals',
        admin: 'Cert chasing, re-keying & PM admin',
      }
    : {
        'lost-leads': 'Cold / unworked leads',
        followup: 'Follow-up leakage',
        response: 'Slow response leakage',
        referrals: 'Missing referral channel',
        admin: 'Repetitive admin labour',
      };

  const categories = [
    { id: 'lost-leads', label: labels['lost-leads'], annual: roundMoney(annualRevenueLeak) },
    { id: 'followup', label: labels.followup, annual: roundMoney(annualFollowupLeak) },
    { id: 'response', label: labels.response, annual: roundMoney(annualResponseLeak) },
    { id: 'referrals', label: labels.referrals, annual: roundMoney(annualReferralLeak) },
    { id: 'admin', label: labels.admin, annual: roundMoney(annualAdminCost) },
  ]
    .map((cat) => ({
      ...cat,
      weekly: weeklyFromAnnual(cat.annual),
    }))
    .sort((x, y) => y.annual - x.annual);

  const recoverablePct = estimateRecoverable(a);
  const recoverableAnnual = roundMoney(totalAnnualLeak * recoverablePct);
  const anchors = buildAnchors({
    totalAnnualLeak,
    recoverableAnnual,
    avgDeal,
    estimatedAnnualRevenue,
    hourlyWage,
    isProperty,
    managedDoors,
    effectiveAdminHours,
  });

  return {
    currency: cur.currency,
    locale: cur.locale,
    region: cur.region,
    monthlyLeads,
    conversionRate,
    avgDeal,
    lostLeadsPct,
    adminHours: effectiveAdminHours,
    hourlyWage,
    managedDoors,
    pmHoursPer100Doors,
    estimatedAnnualRevenue,
    monthlyLostLeads: round(monthlyLostLeads, 1),
    monthlyRevenueLeak: roundMoney(monthlyRevenueLeak),
    annualRevenueLeak: roundMoney(annualRevenueLeak),
    annualFollowupLeak: roundMoney(annualFollowupLeak),
    annualResponseLeak: roundMoney(annualResponseLeak),
    annualReferralLeak: roundMoney(annualReferralLeak),
    annualAdminCost: roundMoney(annualAdminCost),
    annualReactivationValue: roundMoney(annualReactivationValue),
    totalAnnualLeak,
    totalWeeklyLeak: weeklyFromAnnual(totalAnnualLeak),
    recoverableWeekly: weeklyFromAnnual(recoverableAnnual),
    recoverablePct,
    recoverableAnnual,
    categories,
    anchors,
    hoursSavedPotential: round(effectiveAdminHours * 0.55 + 4, 1),
  };
}

/**
 * Real-world translations for stake, not just stats.
 * Pick the most concrete 2 to 3 anchors by magnitude.
 */
export function buildAnchors({
  totalAnnualLeak = 0,
  recoverableAnnual = 0,
  avgDeal = 0,
  estimatedAnnualRevenue = 0,
  hourlyWage = 35,
  isProperty = false,
  managedDoors = 0,
  effectiveAdminHours = 0,
} = {}) {
  const total = Math.max(0, totalAnnualLeak || 0);
  const weekly = weeklyFromAnnual(total);
  const lostDeals = avgDeal > 0 ? Math.max(1, Math.round(total / avgDeal)) : 0;
  const hireCost = hourlyWage * WEEKS_PER_YEAR * 40;
  const hires = hireCost > 0 ? Math.max(0.1, round(total / hireCost, 1)) : 0;
  const revenuePct =
    estimatedAnnualRevenue > 0
      ? Math.max(1, Math.round((total / estimatedAnnualRevenue) * 100))
      : 0;

  const pool = [
    {
      id: 'weekly',
      magnitude: weekly,
      label: 'Weekly bleed',
      value: weekly,
      copy: (money) =>
        `${money(total)}/year, which is roughly ${money(weekly)} draining out every week.`,
    },
    {
      id: 'hires',
      magnitude: hires * 1000,
      label: isProperty ? 'PM headcount equivalent' : 'Hire equivalent',
      value: hires,
      copy: () =>
        hires >= 1
          ? `Equivalent to ${Math.round(hires)} full-time ${isProperty ? 'property manager' : 'hire'}${Math.round(hires) === 1 ? '' : 's'} in annual payroll.`
          : `Equivalent to roughly ${hires} of a full-time ${isProperty ? 'coordinator' : 'hire'} in annual cost.`,
    },
    {
      id: 'deals',
      magnitude: lostDeals * (avgDeal || 1),
      label: isProperty ? 'Managed doors equivalent' : 'Lost deals',
      value: lostDeals,
      copy: () =>
        avgDeal > 0
          ? isProperty
            ? `Equivalent to the annual management fees from ${lostDeals} managed ${lostDeals === 1 ? 'door' : 'doors'}${managedDoors ? ` across a ~${managedDoors}-door rent roll` : ''}.`
            : `Equivalent to ${lostDeals} lost ${lostDeals === 1 ? 'deal' : 'deals'} at your average deal value.`
          : 'Deal equivalent unavailable without an average fee value.',
    },
    {
      id: 'revenue-pct',
      magnitude: revenuePct * 1000,
      label: '% of revenue',
      value: revenuePct,
      copy: () =>
        estimatedAnnualRevenue > 0
          ? `Roughly ${revenuePct}% of your estimated annual ${isProperty ? 'management fee base' : 'revenue'}.`
          : 'Revenue share unavailable without enough volume inputs.',
    },
    {
      id: 'recoverable-weekly',
      magnitude: weeklyFromAnnual(recoverableAnnual),
      label: 'Recoverable weekly',
      value: weeklyFromAnnual(recoverableAnnual),
      copy: (money) =>
        `${money(recoverableAnnual)}/year recoverable, around ${money(weeklyFromAnnual(recoverableAnnual))} every week once the top handoffs are wired.`,
    },
  ].filter((a) => a.value > 0);

  if (isProperty && managedDoors > 0 && effectiveAdminHours > 0) {
    const hrsPer100 = round((effectiveAdminHours / managedDoors) * 100, 1);
    pool.push({
      id: 'pm-hours-doors',
      magnitude: hrsPer100 * 5000,
      label: 'PM admin load',
      value: hrsPer100,
      copy: () =>
        `${effectiveAdminHours} hrs/week of manual chasing equals ~${hrsPer100} admin hours per 100 managed doors each week.`,
    });
  }

  const weeklyAnchor = pool.find((a) => a.id === 'weekly');
  const others = pool
    .filter((a) => a.id !== 'weekly')
    .sort((a, b) => b.magnitude - a.magnitude)
    .slice(0, 2);

  return [weeklyAnchor, ...others].filter(Boolean);
}

export function weeklyFromAnnual(n) {
  return roundMoney((n || 0) / CALENDAR_WEEKS);
}

function pickNumber(value, fallback) {
  return typeof value === 'number' && !Number.isNaN(value) ? value : fallback;
}

function followupMultiplier(followup) {
  switch (followup) {
    case 'none':
      return 1;
    case 'manual':
      return 0.75;
    case 'partial':
      return 0.4;
    case 'sequences':
      return 0.1;
    default:
      return 0.5;
  }
}

function responseMultiplier(rt) {
  switch (rt) {
    case 'minutes':
      return 0.05;
    case 'hour':
      return 0.2;
    case 'same-day':
      return 0.55;
    case '1-2-days':
      return 0.85;
    case 'slower':
      return 1;
    default:
      return 0.5;
  }
}

function referralMultiplier(ref) {
  switch (ref) {
    case 'none':
      return 1;
    case 'ask':
      return 0.7;
    case 'incentive':
      return 0.35;
    case 'automated':
      return 0.05;
    default:
      return 0.5;
  }
}

function databaseSize(db) {
  switch (db) {
    case 'small':
      return 250;
    case 'medium':
      return 2000;
    case 'large':
      return 8000;
    default:
      return 0;
  }
}

function estimateRecoverable(a) {
  let base = 0.4;
  if (a.followup === 'none' || a.followup === 'manual') base += 0.08;
  if (a.crm === 'none' || a.crm === 'spreadsheet') base += 0.05;
  if (a.responseTime === 'slower' || a.responseTime === '1-2-days') base += 0.04;
  return Math.min(0.55, round(base, 2));
}

function round(n, d = 0) {
  const m = 10 ** d;
  return Math.round(n * m) / m;
}

function roundMoney(n) {
  return Math.round(n);
}

/**
 * Format money for display in the prospect's currency.
 * Uses explicit A$ for AUD and NZ$ for NZD so dollar amounts are unambiguous.
 * @param {number} n
 * @param {string} currency  ISO 4217: 'GBP' | 'AUD' | 'EUR' | 'NZD'
 * @param {string} [locale]
 */
export function formatMoney(n, currency = 'GBP', locale) {
  const value = Math.round(n || 0);
  const absFormatted = (loc) => new Intl.NumberFormat(loc, { maximumFractionDigits: 0 }).format(Math.abs(value));
  const sign = value < 0 ? '-' : '';

  if (currency === 'AUD') {
    return `${sign}A$${absFormatted(locale || 'en-AU')}`;
  }
  if (currency === 'NZD') {
    return `${sign}NZ$${absFormatted(locale || 'en-NZ')}`;
  }

  const loc = locale || (currency === 'EUR' ? 'en-IE' : 'en-GB');
  try {
    return new Intl.NumberFormat(loc, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return `${sign}${absFormatted('en-GB')} ${currency}`;
  }
}
