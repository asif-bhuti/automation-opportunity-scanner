import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { listIndustries, getIndustry } from '../js/data/industries.js';
import { QUESTIONS, getQuestionByKey, formatQuestionForAnswers } from '../js/data/questions.js';
import { getFreeFixesForIndustry, pickFreeFix } from '../js/data/free-fixes.js';
import { getInsightsFor, reportLevelInsights, REGIONS } from '../js/data/insights.js';
import { calculateRevenueLeak, formatMoney } from '../js/calculations.js';
import { scoreAnswers } from '../js/scoring.js';
import { recommendAutomations } from '../js/engine.js';
import { buildWorkflow } from '../js/workflow.js';
import { computeStageThroughput, PIPELINES, bottleneckCallout } from '../js/pipeline-stall.js';
import { parseUrlParams, canAutoGenerate, industryDefaults } from '../js/urlparams.js';
import { generateReport } from '../js/report.js';
import { generateInternalEmail } from '../js/email-draft.js';
import { validateField, validateStep, applicableQuestions } from '../js/validation.js';
import { PDF_PALETTE } from '../js/pdf.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const propertyUkWeak = {
  industry: 'property',
  region: 'uk',
  employees: '6-15',
  managedDoors: '101-250',
  monthlyLeads: '31-75',
  leadSource: 'partners',
  businessModel: 'independent',
  propertySoftware: ['alto', 'fixflo', 'spreadsheets-m365'],
  crm: 'spreadsheet',
  website: 'brochure',
  responseTime: 'same-day',
  followup: 'manual',
  nurtureChannels: 'ad-hoc',
  reviews: 'ad-hoc',
  proposals: 'manual-docs',
  appointments: 'manual',
  adminHours: '31-50',
  conversionRate: '21-35',
  avgDeal: '500-2k',
  lostLeadsPct: '26-40',
  database: 'medium',
  reactivation: 'rare',
  bottleneck: 'ops',
  wandFix: 'ops',
  referrals: 'ask',
};

describe('property management vertical: defaults & localization', () => {
  it('places Property Management first in industries and Step 1 options', () => {
    const industries = listIndustries();
    assert.equal(industries[0].id, 'property');
    const indQ = getQuestionByKey('industry');
    assert.equal(indQ.options[0].value, 'property');
    assert.equal(getIndustry('property').id, 'property');
  });

  it('orders regions UK, AU, IE, NZ, Other and supports AUD A$', () => {
    const regQ = getQuestionByKey('region');
    assert.deepEqual(
      regQ.options.map((o) => o.value),
      ['uk', 'au', 'ie', 'nz', 'other']
    );
    assert.equal(REGIONS.au.currency, 'AUD');
    assert.equal(REGIONS.au.symbol, 'A$');
    assert.equal(formatMoney(12500, 'AUD', 'en-AU'), 'A$12,500');
    assert.equal(formatMoney(12500, 'NZD', 'en-NZ'), 'NZ$12,500');
  });

  it('localizes avgDeal labels dynamically per region', () => {
    const avgQ = getQuestionByKey('avgDeal');
    const ukQ = formatQuestionForAnswers(avgQ, { industry: 'property', region: 'uk' });
    const auQ = formatQuestionForAnswers(avgQ, { industry: 'property', region: 'au' });
    const ieQ = formatQuestionForAnswers(avgQ, { industry: 'property', region: 'ie' });
    const nzQ = formatQuestionForAnswers(avgQ, { industry: 'property', region: 'nz' });

    assert.match(ukQ.options[1].label, /£500/);
    assert.match(auQ.options[1].label, /A\$500/);
    assert.match(ieQ.options[1].label, /€500/);
    assert.match(nzQ.options[1].label, /NZ\$500/);
  });

  it('exposes businessModel, managedDoors, and multi-select propertySoftware for property', () => {
    const propKeys = applicableQuestions({ industry: 'property' }).map((q) => q.key);
    assert.ok(propKeys.includes('businessModel'));
    assert.ok(propKeys.includes('managedDoors'));
    assert.ok(propKeys.includes('propertySoftware'));

    const swQ = getQuestionByKey('propertySoftware');
    const values = swQ.options.map((o) => o.value);
    for (const expected of [
      'alto',
      'reapit',
      'fixflo',
      'propertyme',
      'console-cloud',
      'property-tree',
      'spreadsheets-m365',
    ]) {
      assert.ok(values.includes(expected), `missing software option: ${expected}`);
    }

    assert.equal(validateField('propertySoftware', ['alto', 'fixflo']).valid, true);
    assert.equal(validateField('propertySoftware', ['nonexistent']).valid, false);
    assert.equal(validateStep(1, { industry: 'property', region: 'au', employees: '6-15' }).valid, true);
  });
});

describe('property management: calculations & 5-stage pipeline', () => {
  it('computes AUD door-based and PM-hour economics for AU property agency', () => {
    const auSample = { ...propertyUkWeak, region: 'au', managedDoors: '251-500' };
    const leak = calculateRevenueLeak(auSample);
    assert.equal(leak.currency, 'AUD');
    assert.equal(leak.managedDoors, 350);
    assert.ok(leak.pmHoursPer100Doors > 0);
    const sum = leak.categories.reduce((acc, c) => acc + c.annual, 0);
    assert.equal(sum, leak.totalAnnualLeak);
    assert.ok(leak.categories.some((c) => /cert chasing/i.test(c.label)));
  });

  it('defines the 5-stage property workflow and pipeline-stall model', () => {
    assert.equal(PIPELINES.property.length, 5);
    assert.deepEqual(
      PIPELINES.property.map((s) => s.label),
      ['Enquiry', 'Compliance', 'Move-In', 'Repairs/Quotes', 'Owner Digest']
    );

    const wf = buildWorkflow('property', propertyUkWeak, [{ id: 'prop-compliance-chase' }]);
    const nodeIds = wf.nodes.map((n) => n.id);
    for (const id of ['enquiry', 'compliance', 'move-in', 'repairs', 'owner-digest']) {
      assert.ok(nodeIds.includes(id), `missing property workflow node: ${id}`);
    }

    const report = generateReport(propertyUkWeak);
    const pipe = computeStageThroughput(propertyUkWeak, 'property');
    const callout = bottleneckCallout(report, pipe);
    assert.match(callout.callout, /pipeline stalls at/);
    assert.match(callout.callout, /\/yr/);
  });
});

describe('property management: geo-gated 2026 insights & compliance accuracy', () => {
  it('surfaces UK Dec 15 PRS + Homes Act / HHSRS damp without claiming Awaab Law on PRS', () => {
    const allUk = getInsightsFor('property', propertyUkWeak);
    const ids = allUk.map((i) => i.id);
    assert.ok(ids.includes('prop-uk-prs-dec15'));
    assert.ok(ids.includes('prop-uk-damp-hhsrs'));
    assert.ok(!ids.includes('prop-ie-rtb-7day'));
    assert.ok(!ids.includes('prop-au-nsw-vic-qld'));
    assert.ok(!ids.includes('prop-nz-healthy-homes'));

    const combined = allUk.map((i) => `${i.title} ${i.body}`).join(' ');
    assert.match(combined, /15 December 2026/);
    assert.match(combined, /£7,000/);
    assert.match(combined, /£40,000/);
    assert.match(combined, /HHSRS Category 1/);
    assert.doesNotMatch(combined, /Awaab/i, 'must never claim Awaab Law active on UK PRS');
  });

  it('surfaces IE RTB 7-day rule only for Ireland', () => {
    const ieAlerts = reportLevelInsights('property', { ...propertyUkWeak, region: 'ie' });
    const rtb = ieAlerts.find((i) => i.id === 'prop-ie-rtb-7day');
    assert.ok(rtb);
    assert.match(rtb.body, /14 September 2026/);
    assert.match(rtb.body, /7 days/);
    assert.match(rtb.body, /€15,000/);
  });

  it('surfaces AU NSW A$110k/A$55k + VIC/QLD rules only for Australia', () => {
    const auAlerts = reportLevelInsights('property', { ...propertyUkWeak, region: 'au' });
    const au = auAlerts.find((i) => i.id === 'prop-au-nsw-vic-qld');
    assert.ok(au);
    assert.match(au.body, /A\$110,000/);
    assert.match(au.body, /A\$55,000/);
    assert.match(au.body, /VIC/);
    assert.match(au.body, /QLD/);
  });

  it('surfaces NZ 2026 Healthy Homes only for New Zealand', () => {
    const nzAlerts = reportLevelInsights('property', { ...propertyUkWeak, region: 'nz' });
    const nz = nzAlerts.find((i) => i.id === 'prop-nz-healthy-homes');
    assert.ok(nz);
    assert.match(nz.body, /Healthy Homes/);
    assert.match(nz.body, /2026/);
  });

  it('surfaces franchise bolt-on note for franchisees and Fixflo complement for Fixflo users', () => {
    const alerts = reportLevelInsights('property', {
      ...propertyUkWeak,
      businessModel: 'franchisee',
      propertySoftware: ['alto', 'fixflo'],
    });
    assert.ok(alerts.some((a) => a.id === 'prop-franchise-bolton'));
    assert.ok(alerts.some((a) => a.id === 'prop-fixflo-complement'));
  });
});

describe('property management: stack kill-rules & plain-English workflows', () => {
  it('suppresses Tenant Enquiry Router when AU agency uses InspectRealEstate/Snug/2Apply', () => {
    const auWithIre = {
      ...propertyUkWeak,
      region: 'au',
      propertySoftware: ['propertyme', 'ire-snug-2apply'],
    };
    const scoring = scoreAnswers(auWithIre);
    const leak = calculateRevenueLeak(auWithIre);
    const recs = recommendAutomations(auWithIre, scoring, leak, 10);
    assert.ok(!recs.some((r) => r.id === 'prop-enquiry-router'), 'should suppress enquiry router for AU IRE/Snug/2Apply');
  });

  it('keeps Tenant Enquiry Router for UK manual portal agencies', () => {
    const scoring = scoreAnswers(propertyUkWeak);
    const leak = calculateRevenueLeak(propertyUkWeak);
    const recs = recommendAutomations(propertyUkWeak, scoring, leak, 10);
    assert.ok(recs.some((r) => r.id === 'prop-enquiry-router'));
  });

  it('suppresses Move-In Gate when agency runs Goodlord', () => {
    const withGoodlord = {
      ...propertyUkWeak,
      propertySoftware: ['alto', 'goodlord'],
    };
    const scoring = scoreAnswers(withGoodlord);
    const leak = calculateRevenueLeak(withGoodlord);
    const recs = recommendAutomations(withGoodlord, scoring, leak, 10);
    assert.ok(!recs.some((r) => r.id === 'prop-movein-gate'), 'should suppress move-in gate for Goodlord users');
  });

  it('narrows maintenance workflow for Tapi / Kolmeo users and complements Fixflo', () => {
    const withTapi = { ...propertyUkWeak, region: 'au', propertySoftware: ['propertyme', 'tapi-kolmeo'] };
    const tapiRecs = recommendAutomations(withTapi, scoreAnswers(withTapi), calculateRevenueLeak(withTapi), 10);
    const repairRec = tapiRecs.find((r) => r.id === 'prop-repairs-quotes');
    assert.ok(repairRec);
    assert.match(repairRec.name, /One-Tap Landlord Quote Approval/i);

    const fixfloRecs = recommendAutomations(propertyUkWeak, scoreAnswers(propertyUkWeak), calculateRevenueLeak(propertyUkWeak), 10);
    const fixfloRepair = fixfloRecs.find((r) => r.id === 'prop-repairs-quotes');
    assert.ok(fixfloRepair);
    assert.match(fixfloRepair.summary, /never replaces it/i);
  });

  it('provides all 5 copy-paste property management templates', () => {
    const fixes = getFreeFixesForIndustry('property');
    assert.equal(fixes.length, 5);
    for (const cat of ['admin', 'lost-leads', 'followup', 'referrals', 'response']) {
      const picked = pickFreeFix('property', cat);
      assert.equal(picked.industry, 'property');
      assert.equal(picked.leakCategory, cat);
      assert.ok(picked.messages.length >= 3);
    }
  });
});

describe('property management: URL pre-fill & clean copy hygiene', () => {
  it('supports ?industry=property&region=uk&auto=1 and AU pre-fill URLs', () => {
    const uk = parseUrlParams('?industry=property&region=uk&auto=1');
    assert.equal(uk.answers.industry, 'property');
    assert.equal(uk.answers.region, 'uk');
    assert.equal(uk.autoGenerate, true);
    assert.equal(canAutoGenerate(uk.answers), true);

    const au = parseUrlParams(
      '?industry=property&region=AU&managedDoors=300&businessModel=franchisee&propertySoftware=propertyme,ire-snug-2apply&auto=1'
    );
    assert.equal(au.answers.region, 'au');
    assert.equal(au.answers.managedDoors, '251-500');
    assert.equal(au.answers.businessModel, 'franchisee');
    assert.deepEqual(au.answers.propertySoftware, ['propertyme', 'ire-snug-2apply']);

    const defaults = industryDefaults('property');
    assert.equal(defaults.industry, 'property');
    assert.ok(defaults.managedDoors);
  });

  it('keeps property report, email draft, HTML, CSS, and PDF free of jargon, em dashes, hype, teal, and pure white', () => {
    const report = generateReport(propertyUkWeak);
    const email = generateInternalEmail(report, propertyUkWeak);

    const allText = [
      report.headline.maturityLine,
      report.headline.leakLine,
      report.headline.opportunityLine,
      ...report.recommendations.map((r) => `${r.name} ${r.summary} ${r.priority} ${r.difficultyLabel}`),
      ...report.insights.map((i) => `${i.title} ${i.stat} ${i.body}`),
      ...report.freeFixes.flatMap((f) => [f.title, f.intro, f.closing, ...f.messages.map((m) => `${m.label} ${m.body}`)]),
      email.subject,
      email.body,
    ].join('\n');

    assert.doesNotMatch(allText, /\u2014/, 'zero em dashes in rendered property report');
    assert.doesNotMatch(allText, /!/, 'zero exclamation marks in rendered property report');
    assert.doesNotMatch(allText, /worth £1000/i, 'zero fake £1000 hype');
    assert.doesNotMatch(allText, /\b(Aristotle|PropOps|M[1-9]|HITL|Gold Asset|Oakwood)\b/i, 'zero internal jargon');
    assert.doesNotMatch(
      allText,
      /\b(delve|elevate|streamline|synergy|unlock|seamless|leverage|empower|game-?changer|supercharge|revolutioni[sz]e|cutting-?edge|robust|transform\w*)\b/i,
      'zero banned buzzwords'
    );
    assert.doesNotMatch(allText, /\b(Dhaka|Bangladesh|North South|NSU)\b/i, 'zero location leaks');

    for (const rel of ['tokens.css', 'app.css', 'index.html', 'js/pdf.js', 'js/icons.js']) {
      const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      assert.doesNotMatch(content, /#00cab1|#0fdb7e|#56c0db/i, `retired teal found in ${rel}`);
      assert.doesNotMatch(content, /#fff(fff)?\b|rgb\(\s*255\s*,\s*255\s*,\s*255\s*\)/i, `pure white found in ${rel}`);
    }

    assert.deepEqual(PDF_PALETTE.coral, [186, 74, 52]);
    assert.deepEqual(PDF_PALETTE.board, [31, 25, 23]);
  });
});
