/* Pipeline-stall visualizer (v4).
 * Maps answers to a 5-stage pipeline per industry, including the Property Management
 * spine (Enquiry -> Compliance -> Move-In -> Repairs/Quotes -> Owner Digest).
 */

import { formatMoney } from './calculations.js';

export const PIPELINES = {
  property: [
    { id: 'enquiry',      label: 'Enquiry',        throughput: 1.0 },
    { id: 'compliance',   label: 'Compliance',     throughput: null },
    { id: 'move-in',      label: 'Move-In',        throughput: null },
    { id: 'repairs',      label: 'Repairs/Quotes', throughput: null },
    { id: 'owner-digest', label: 'Owner Digest',   throughput: 1.0 },
  ],
  solar: [
    { id: 'lead-in',  label: 'Lead In',        throughput: 1.0 },
    { id: 'qualify',  label: 'Qualify',        throughput: null },
    { id: 'quote',    label: 'Quote',          throughput: null },
    { id: 'install',  label: 'Install',        throughput: null },
    { id: 'lifecycle', label: 'Lifecycle',     throughput: 1.0 },
  ],
  recruitment: [
    { id: 'intake',   label: 'Intake',         throughput: 1.0 },
    { id: 'screen',   label: 'Screen',         throughput: null },
    { id: 'submit',   label: 'Submit',         throughput: null },
    { id: 'place',    label: 'Place',          throughput: null },
    { id: 'lifecycle', label: 'Lifecycle',     throughput: 1.0 },
  ],
  marketing: [
    { id: 'intake',   label: 'Intake',         throughput: 1.0 },
    { id: 'strategy', label: 'Strategy',       throughput: null },
    { id: 'produce',  label: 'Produce',        throughput: null },
    { id: 'report',   label: 'Report',         throughput: null },
    { id: 'renew',    label: 'Renew/Referral', throughput: 1.0 },
  ],
  general: [
    { id: 'lead-in',  label: 'Lead In',        throughput: 1.0 },
    { id: 'qualify',  label: 'Qualify',        throughput: null },
    { id: 'propose',  label: 'Propose',        throughput: null },
    { id: 'deliver',  label: 'Deliver',        throughput: null },
    { id: 'follow-up', label: 'Follow-up',     throughput: 1.0 },
  ],
};

const RESPONSE_MAP = { minutes: 0.95, hour: 0.85, 'same-day': 0.55, '1-2-days': 0.30, slower: 0.15 };
const PROPOSAL_MAP = { tracked: 0.95, templates: 0.72, 'manual-docs': 0.52, none: 0.30 };
const FOLLOWUP_MAP = { sequences: 0.95, partial: 0.78, manual: 0.45, none: 0.22 };
const CRM_MAP = { full: 0.92, ats: 0.72, basic: 0.65, spreadsheet: 0.42, none: 0.25 };
const REFERRAL_MAP = { automated: 0.95, incentive: 0.80, ask: 0.50, none: 0.25 };

/**
 * Compute per-stage throughput (0.05 to 1.0) from answers.
 */
export function computeStageThroughput(rawAnswers, industryId) {
  const answers = rawAnswers || {};
  const stages = PIPELINES[industryId] || PIPELINES.general;
  const throughput = {};
  const highAdmin = typeof answers.adminHoursNumeric === 'number' && answers.adminHoursNumeric >= 22;

  for (const stage of stages) {
    if (stage.throughput !== null) {
      throughput[stage.id] = stage.throughput;
      continue;
    }

    let rate = 1.0;

    if (stage.id === 'compliance') {
      const crmRate = CRM_MAP[answers.crm] ?? 0.55;
      const chaseRate = FOLLOWUP_MAP[answers.followup] ?? 0.55;
      rate *= (crmRate * 0.55 + chaseRate * 0.45);
    }

    if (stage.id === 'move-in') {
      const respRate = RESPONSE_MAP[answers.responseTime] ?? 0.55;
      const apptRate = answers.appointments === 'full' ? 0.92 : answers.appointments === 'link' ? 0.72 : 0.48;
      rate *= (respRate * 0.6 + apptRate * 0.4);
    }

    if (stage.id === 'repairs') {
      const quoteRate = PROPOSAL_MAP[answers.proposals] ?? 0.55;
      const chaseRate = FOLLOWUP_MAP[answers.followup] ?? 0.55;
      rate *= (quoteRate * 0.65 + chaseRate * 0.35);
    }

    if (['qualify', 'screen', 'strategy'].includes(stage.id)) {
      rate *= RESPONSE_MAP[answers.responseTime] ?? 0.5;
    }

    if (['quote', 'propose', 'submit', 'produce'].includes(stage.id)) {
      rate *= PROPOSAL_MAP[answers.proposals] ?? 0.5;
    }

    if (['install', 'place', 'deliver', 'report'].includes(stage.id)) {
      rate *= FOLLOWUP_MAP[answers.followup] ?? 0.5;
    }

    if (['lifecycle', 'follow-up', 'renew', 'owner-digest'].includes(stage.id)) {
      if (stage.throughput === null) {
        rate *= REFERRAL_MAP[answers.referrals] ?? 0.5;
      }
    }

    if (highAdmin) rate *= 0.85;

    throughput[stage.id] = Math.max(0.05, Math.min(1.0, rate));
  }

  return {
    stages,
    throughput,
    bottleneck: findBottleneck(throughput, stages),
  };
}

export function findBottleneck(throughput, stages) {
  const internal = stages.filter((s) => s.throughput === null);
  if (internal.length === 0) return { stage: stages[0], rate: 1.0 };
  let worst = internal[0];
  let worstRate = 1.0;
  for (const stage of internal) {
    const r = throughput[stage.id];
    if (r < worstRate) {
      worstRate = r;
      worst = stage;
    }
  }
  return { stage: worst, rate: worstRate };
}

export function bottleneckCallout(report, pipelineResult) {
  const { stage, rate } = pipelineResult.bottleneck;
  const isProperty = report.industry?.id === 'property';
  const monthlyLeads = report.leak.monthlyLeads || 0;
  const avgDeal = report.leak.avgDeal || 0;
  const leakedPerMonth = Math.round(monthlyLeads * (1 - rate));
  const valuePerMonth = Math.round(leakedPerMonth * avgDeal);
  const money = (n) => formatMoney(n, report.currency, report.locale);

  const unitLabel = isProperty ? 'enquiries or handoffs' : 'leads';
  const callout =
    `Your pipeline stalls at ${stage.label}. ` +
    `Roughly ${leakedPerMonth} ${unitLabel} pile up here every month, ` +
    `leaving ${money(valuePerMonth * 12)}/yr sitting in this queue. ` +
    `Fix this stage first.`;

  return {
    stageLabel: stage.label,
    stageId: stage.id,
    leakedPerMonth,
    valuePerMonth,
    annualValueWaiting: valuePerMonth * 12,
    callout,
  };
}

export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function renderPipelineStatic(pipelineResult, callout) {
  const { stages, throughput, bottleneck } = pipelineResult;
  const bnIdx = stages.findIndex((s) => s.id === bottleneck.stage.id);

  const wrap = document.createElement('div');
  wrap.className = 'pipeline';
  wrap.setAttribute('role', 'img');
  wrap.setAttribute('aria-label', `Workflow bottleneck diagram: bottleneck at ${callout.stageLabel}`);

  const grid = document.createElement('div');
  grid.className = 'pipeline-grid';

  stages.forEach((stage, idx) => {
    const rate = throughput[stage.id];
    const isBottleneck = stage.id === bottleneck.stage.id;
    const isDownstream = idx > bnIdx && stage.throughput === null;
    const isTerminal = stage.throughput === 1.0;

    const cell = document.createElement('div');
    cell.className = `pipeline-cell${isBottleneck ? ' is-bottleneck' : ''}${isDownstream ? ' is-starving' : ''}${isTerminal ? ' is-terminal' : ''}`;

    const barWrap = document.createElement('div');
    barWrap.className = 'pipeline-bar-wrap';

    const bar = document.createElement('div');
    bar.className = `pipeline-bar${isBottleneck ? ' bar-bottleneck' : isTerminal ? ' bar-terminal' : ''}`;
    bar.style.height = `${Math.max(8, Math.round(rate * 100))}%`;
    barWrap.append(bar);
    cell.append(barWrap);

    const meta = document.createElement('div');
    meta.className = 'pipeline-cell-meta';

    const pct = document.createElement('span');
    pct.className = 'pipeline-cell-pct';
    pct.textContent = `${Math.round(rate * 100)}%`;
    meta.append(pct);

    const label = document.createElement('span');
    label.className = 'pipeline-cell-label';
    label.textContent = stage.label;
    meta.append(label);

    if (isBottleneck) {
      const flag = document.createElement('span');
      flag.className = 'pipeline-cell-flag';
      flag.textContent = 'Bottleneck';
      meta.append(flag);
    }

    cell.append(meta);
    grid.append(cell);
  });

  wrap.append(grid);

  const diag = document.createElement('p');
  diag.className = 'pipeline-callout';
  diag.textContent = callout.callout;
  wrap.append(diag);

  return wrap;
}

export function mountPipeline(answers, industryId, report) {
  if (typeof document === 'undefined') return null;
  const pipelineResult = computeStageThroughput(answers, industryId);
  const callout = bottleneckCallout(report, pipelineResult);
  return renderPipelineStatic(pipelineResult, callout);
}
