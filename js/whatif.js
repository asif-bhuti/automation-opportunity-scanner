/* What-if re-calculation engine (v4).
 * Clones answers, applies gap fixes, re-runs engine, and diffs against the baseline report.
 */

import { generateReport } from './report.js';

export const GAP_FIXES = {
  'no-crm':              { field: 'crm',             fixedValue: 'basic',      label: 'Add structured tracking' },
  'spreadsheet-crm':     { field: 'crm',             fixedValue: 'full',       label: 'Move chasing out of spreadsheets' },
  'basic-crm-only':      { field: 'crm',             fixedValue: 'full',       label: 'Connect full workflow tracking' },
  'manual-followup':     { field: 'followup',        fixedValue: 'sequences',  label: 'Scheduled cert & quote chasing' },
  'partial-followup':    { field: 'followup',        fixedValue: 'sequences',  label: 'Full multi-step follow-up cadence' },
  'no-reviews':          { field: 'reviews',         fixedValue: 'automated',  label: 'Uniform milestone review invites' },
  'slow-response':       { field: 'responseTime',    fixedValue: 'minutes',    label: 'Sub-5-minute enquiry response' },
  'weak-website':        { field: 'website',         fixedValue: 'strong',     label: 'Structured inbound capture' },
  'no-nurture':          { field: 'nurtureChannels', fixedValue: 'automated',  label: 'Scheduled owner & lead updates' },
  'weak-nurture':        { field: 'nurtureChannels', fixedValue: 'automated',  label: 'Drafted monthly digests' },
  'manual-nurture-tool': { field: 'nurtureChannels', fixedValue: 'automated',  label: 'Automated digest drafting' },
  'manual-proposals':    { field: 'proposals',       fixedValue: 'tracked',    label: 'One-tap quote approval links' },
  'no-proposal-system':  { field: 'proposals',       fixedValue: 'templates',  label: 'Structured quote approval flow' },
  'manual-appointments': { field: 'appointments',    fixedValue: 'full',       label: 'Booking with reminders & confirms' },
  'high-admin':          { field: 'adminHours',      fixedValue: '6-15',       label: 'Halve manual chasing hours' },
  'lost-leads':          { field: 'lostLeadsPct',    fixedValue: '10-25',      label: 'Halve stalled enquiries & quotes' },
  'no-reactivation':     { field: 'reactivation',    fixedValue: 'systematic', label: 'Scheduled past-lead check-ins' },
  'no-referrals':        { field: 'referrals',       fixedValue: 'automated',  label: 'Scheduled referral check-ins' },
};

export function runWhatIf(answers, report, gapIds) {
  const fixedAnswers = { ...answers };

  const applied = [];
  const missing = [];
  for (const gapId of gapIds) {
    const fix = GAP_FIXES[gapId];
    if (fix) {
      fixedAnswers[fix.field] = fix.fixedValue;
      applied.push(gapId);
    } else {
      missing.push(gapId);
    }
  }

  const fixedReport = generateReport(fixedAnswers);

  const leakReduction = Math.max(0, report.leak.totalAnnualLeak - fixedReport.leak.totalAnnualLeak);
  const leakReductionPct =
    report.leak.totalAnnualLeak > 0
      ? Math.round((leakReduction / report.leak.totalAnnualLeak) * 100)
      : 0;
  const maturityGain = fixedReport.scoring.maturityScore - report.scoring.maturityScore;
  const hoursRecovered = Math.max(
    0,
    (report.leak.hoursSavedPotential || 0) - (fixedReport.leak.hoursSavedPotential || 0)
  );
  const recoverableGain = Math.max(
    0,
    (report.leak.recoverableAnnual || 0) - (fixedReport.leak.recoverableAnnual || 0)
  );

  return {
    leakReduction,
    leakReductionPct,
    maturityGain,
    hoursRecovered,
    recoverableGain,
    newLeakTotal: fixedReport.leak.totalAnnualLeak,
    newMaturityScore: fixedReport.scoring.maturityScore,
    newBand: fixedReport.scoring.bandLabel,
    newRecoverable: fixedReport.leak.recoverableAnnual,
    currency: report.currency,
    locale: report.locale,
    fixLabels: applied.map((id) => GAP_FIXES[id]?.label || id),
    applied,
    missing,
    fixedAnswers,
  };
}

export function progressiveWhatIf(answers, report, maxStages = 3) {
  const gaps = [...(report.scoring.gaps || [])].sort((a, b) => b.points - a.points);
  const top = gaps.slice(0, maxStages);

  const stages = [];
  for (let i = 1; i <= top.length; i++) {
    const gapIds = top.slice(0, i).map((g) => g.id);
    const label =
      i === 1
        ? `Fix #1: ${GAP_FIXES[gapIds[0]]?.label || gapIds[0]}`
        : `Fix #1 to #${i}`;
    stages.push({
      stage: i,
      label,
      gapIds,
      ...runWhatIf(answers, report, gapIds),
    });
  }
  return stages;
}

export function fullyOptimized(answers, report) {
  const gapIds = (report.scoring.gaps || []).map((g) => g.id);
  if (gapIds.length === 0) return null;
  return runWhatIf(answers, report, gapIds);
}

export const KNOWN_GAP_IDS = Object.keys(GAP_FIXES);
