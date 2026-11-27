/**
 * Full diagnostic report (v4): ties scoring, leak, recommendations, workflow,
 * roadmap, regional insight packs, copy-paste templates, and narrative callouts.
 */

import { scoreAnswers } from './scoring.js';
import { calculateRevenueLeak, formatMoney } from './calculations.js';
import { recommendAutomations, buildRoadmap } from './engine.js';
import { buildWorkflow } from './workflow.js';
import { getIndustry } from './data/industries.js';
import {
  getInsightsFor,
  insightForAutomation,
  insightsForLeakCategory,
  reportLevelInsights,
} from './data/insights.js';
import { resolveNumericAnswers } from './data/questions.js';
import { pickFreeFix, getFreeFixesForIndustry } from './data/free-fixes.js';

const LEAD_SOURCE_NARRATIVE = {
  referrals:
    'Your growth leans on referrals, which makes a consistent post-milestone ask your lowest-cost untapped channel.',
  paid:
    'You are paying for every lead. Slow response on a paid lead burns cash twice: once for the click, once for the lost instruction.',
  outbound:
    'Outbound leads cost senior hours. Every enquiry that goes cold is prospecting time you do not get back.',
  inbound:
    'Inbound enquiries arrive with active intent. Letting them sit in a shared inbox is the costliest leak on the desk.',
  partners:
    'With enquiries arriving from portals and partners, consistent follow-up is the first thing that slips during busy weeks.',
  mixed:
    'With enquiries coming from multiple channels, handoffs break first between inbox, phone, and spreadsheets.',
};

const WAND_LABELS = {
  leads: 'not enough quality leads',
  speed: 'slow response / missed enquiries',
  followup: 'inconsistent follow-up and stalled approvals',
  conversion: 'stalled conversions and onboarding',
  ops: 'cert chasing, repairs, and admin overload',
  retention: 'owner reporting, retention, and referrals',
};

export function generateReport(rawAnswers) {
  const answers = resolveNumericAnswers(rawAnswers || {});
  const industry = getIndustry(answers.industry || 'general');
  const scoring = scoreAnswers(answers);
  const leak = calculateRevenueLeak(answers);
  const recommendations = recommendAutomations(answers, scoring, leak, 7);
  const roadmap = buildRoadmap(recommendations);
  const workflow = buildWorkflow(answers.industry || 'general', answers, recommendations);

  const ctx = { scoring, leak, recommendations };

  const insights = getInsightsFor(industry.id, answers, ctx);
  const reportAlerts = reportLevelInsights(industry.id, answers, ctx);

  const enrichedRecommendations = recommendations.map((rec) => ({
    ...rec,
    insight: insightForAutomation(industry.id, rec.id, answers, ctx),
  }));

  const leakCategories = leak.categories.map((cat) => ({
    ...cat,
    insights: insightsForLeakCategory(industry.id, cat.id, answers, ctx),
  }));

  const topLeak = leakCategories[0] || null;
  const freeFix = pickFreeFix(industry.id, topLeak?.id);
  const freeFixes = getFreeFixesForIndustry(industry.id);

  const topNames = recommendations.slice(0, 5).map((r) => r.name);
  const headline = buildHeadline(scoring, leak, recommendations.length, industry.id);
  const narratives = buildNarratives(answers, leak, topLeak);

  return {
    generatedAt: new Date().toISOString(),
    industry,
    answers,
    scoring,
    leak: { ...leak, categories: leakCategories },
    recommendations: enrichedRecommendations,
    roadmap,
    workflow,
    headline,
    insights,
    reportAlerts,
    freeFix,
    freeFixes,
    narratives,
    topLeak,
    currency: leak.currency,
    locale: leak.locale,
    summary: {
      maturityScore: scoring.maturityScore,
      maturityBand: scoring.bandLabel,
      opportunityScore: scoring.opportunityScore,
      revenueLeakAnnual: leak.totalAnnualLeak,
      revenueLeakWeekly: leak.totalWeeklyLeak,
      recoverableAnnual: leak.recoverableAnnual,
      recoverableWeekly: leak.recoverableWeekly,
      hoursSavedPotential: leak.hoursSavedPotential,
      managedDoors: leak.managedDoors || 0,
      topAutomations: topNames,
      automationCount: recommendations.length,
      topLeakLabel: topLeak?.label || '',
      topLeakAnnual: topLeak?.annual || 0,
      wandFix: answers.wandFix || '',
      wandFixLabel: WAND_LABELS[answers.wandFix] || '',
    },
  };
}

function buildHeadline(scoring, leak, count, industryId) {
  const maturity = scoring.maturityScore;
  const noun = industryId === 'property' ? 'priority operational workflows' : 'high-impact automation opportunities';
  return {
    maturityLine: `Operations Maturity: ${maturity}/100 (${scoring.bandLabel})`,
    leakLine: `Estimated recoverable leakage: ${formatMoney(
      leak.recoverableAnnual,
      leak.currency,
      leak.locale
    )}/year`,
    opportunityLine: `We found ${count} ${noun} built to sit inside your existing accounts`,
  };
}

function buildNarratives(answers, leak, topLeak) {
  const out = [];

  const sourceLine = LEAD_SOURCE_NARRATIVE[answers.leadSource];
  if (sourceLine) {
    out.push({
      id: 'lead-source',
      severity: 'info',
      title: 'Enquiry source check',
      body: sourceLine,
    });
  }

  if (answers.conversionRate === 'unsure') {
    out.push({
      id: 'conversion-unsure',
      severity: 'warning',
      title: 'Conversion rate is a blind spot',
      body: 'You were not sure of your conversion rate. That is common, and it is the first figure a clean tracking layer makes visible.',
    });
  }

  if (answers.wandFix) {
    const label = WAND_LABELS[answers.wandFix] || answers.wandFix;
    out.push({
      id: 'wand-fix',
      severity: 'info',
      title: 'First handoff to fix',
      body: `You picked ${label} as the first 30-day priority. Starting with one concrete workflow beats a six-month overhaul.`,
    });
  }

  if (topLeak) {
    out.push({
      id: 'top-leak-stake',
      severity: 'critical',
      title: 'Biggest modelled leak',
      body: `${topLeak.label} is your largest modelled operational drain right now.`,
    });
  }

  return {
    callouts: out,
    anchors: leak.anchors || [],
  };
}

export { LEAD_SOURCE_NARRATIVE, WAND_LABELS };
