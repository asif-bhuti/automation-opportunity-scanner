/* Pre-filled reports via URL parameters (v4).
 * Supports ?industry=property&region=uk&auto=1 (as well as au/ie/nz and legacy solar/rec/mkt links).
 * Pure, deterministic, £0.
 */

import { getIndustry } from './data/industries.js';

function band(n, thresholds) {
  let result = thresholds[0]?.[1] || '';
  for (const [min, val] of thresholds) {
    if (n >= min) result = val;
    else break;
  }
  return result;
}

const EMPLOYEES_BANDS = [[1, '1'], [2, '2-5'], [6, '6-15'], [16, '16-50'], [51, '51+']];
const DOORS_BANDS = [[0, 'under-50'], [50, '50-100'], [101, '101-250'], [251, '251-500'], [501, '500+']];
const LEADS_BANDS = [[0, '0-10'], [11, '11-30'], [31, '31-75'], [76, '76-150'], [151, '151+']];
const ADMIN_BANDS = [[0, '0-5'], [6, '6-15'], [16, '16-30'], [31, '31-50'], [51, '51+']];
const DEAL_BANDS = [
  [0, 'under-500'], [500, '500-2k'], [2000, '2k-5k'],
  [5000, '5k-15k'], [15000, '15k-50k'], [50000, '50k+'],
];
const DATABASE_BANDS = [[0, 'none'], [1, 'small'], [500, 'medium'], [5000, 'large']];

const VALID_PROPERTY_SOFTWARE = new Set([
  'alto',
  'reapit',
  'fixflo',
  'propertyme',
  'console-cloud',
  'property-tree',
  'ire-snug-2apply',
  'tapi-kolmeo',
  'goodlord',
  'spreadsheets-m365',
]);

const VOCAB = {
  region: {
    UK: 'uk', uk: 'uk',
    AU: 'au', au: 'au',
    IE: 'ie', ie: 'ie',
    NZ: 'nz', nz: 'nz',
    OTHER: 'other', other: 'other',
  },
  crm: {
    none: 'none', spreadsheet: 'spreadsheet', hubspot: 'basic', pipedrive: 'full',
    salesforce: 'full', basic: 'basic', full: 'full', ats: 'ats', pms: 'ats', other: 'full',
  },
  responseTime: {
    minutes: 'minutes', hour: 'hour', hours: 'same-day', 'same-day': 'same-day',
    day: '1-2-days', '1-2-days': '1-2-days', days: 'slower', slower: 'slower', none: 'slower',
  },
  followup: { none: 'none', manual: 'manual', tool: 'partial', sequences: 'sequences', partial: 'partial' },
  nurtureChannels: { no: 'no', 'ad-hoc': 'ad-hoc', tool: 'tool', automated: 'automated' },
  reviews: {
    none: 'never', manual: 'ad-hoc', tool: 'manual-process', automated: 'automated',
    never: 'never', 'ad-hoc': 'ad-hoc', 'manual-process': 'manual-process',
  },
  proposals: {
    manual: 'manual-docs', templates: 'templates', tool: 'templates', automated: 'tracked',
    none: 'none', 'manual-docs': 'manual-docs', tracked: 'tracked',
  },
  appointments: { manual: 'manual', tool: 'link', automated: 'full', none: 'none', link: 'link', full: 'full' },
  reactivation: {
    no: 'never', manual: 'rare', tool: 'periodic', automated: 'systematic',
    never: 'never', rare: 'rare', periodic: 'periodic', systematic: 'systematic',
  },
  referrals: {
    none: 'none', manual: 'ask', tool: 'incentive', automated: 'automated',
    ask: 'ask', incentive: 'incentive',
  },
  bottleneck: {
    response: 'speed', followup: 'followup', proposals: 'conversion',
    admin: 'ops', leads: 'leads', referrals: 'retention',
    compliance: 'ops', repairs: 'ops', quotes: 'followup',
    speed: 'speed', conversion: 'conversion', ops: 'ops', retention: 'retention',
  },
  leadSource: {
    paid: 'paid', inbound: 'inbound', referral: 'referrals', cold: 'outbound',
    social: 'mixed', portals: 'partners',
    outbound: 'outbound', referrals: 'referrals', partners: 'partners', mixed: 'mixed',
  },
  businessModel: {
    residential: 'independent', commercial: 'franchisee', mixed: 'hybrid',
    franchisee: 'franchisee', independent: 'independent', hybrid: 'hybrid',
  },
};

const CONVERSION_RATE_MAP = {
  5: 'under-5', 10: '5-10', 15: '11-20', 20: '11-20', 25: '21-35', 30: '21-35',
  '5': 'under-5', '10': '5-10', '15': '11-20', '20': '11-20', '25': '21-35', '30': '21-35',
  unsure: 'unsure',
};

const LOST_LEADS_MAP = {
  10: '10-25', 20: '10-25', 33: '26-40', 50: '41-60', 75: '60+',
  '10': '10-25', '20': '10-25', '33': '26-40', '50': '41-60', '75': '60+',
  unsure: 'unsure',
};

const INDUSTRY_ALIASES = {
  property: 'property',
  lettings: 'property',
  'property-management': 'property',
  solar: 'solar',
  recruitment: 'recruitment',
  marketing: 'marketing',
  general: 'general',
  other: 'general',
};

const PARAM_MAP = {
  industry:        { key: 'industry',        type: 'industry' },
  region:          { key: 'region',          type: 'vocab', vocab: 'region' },
  employees:       { key: 'employees',       type: 'band', bands: EMPLOYEES_BANDS, min: 1, max: 500 },
  managedDoors:    { key: 'managedDoors',    type: 'band', bands: DOORS_BANDS, min: 1, max: 5000, industries: ['property'] },
  monthlyLeads:    { key: 'monthlyLeads',    type: 'band', bands: LEADS_BANDS, min: 0, max: 1000 },
  leadSource:      { key: 'leadSource',      type: 'vocab', vocab: 'leadSource' },
  businessModel:   { key: 'businessModel',   type: 'vocab', vocab: 'businessModel', industries: ['solar', 'property'] },
  propertySoftware:{ key: 'propertySoftware',type: 'softwareList', industries: ['property'] },
  crm:             { key: 'crm',             type: 'vocab', vocab: 'crm' },
  website:         { key: 'website',         type: 'vocab', vocab: { none: 'none', basic: 'brochure', brochure: 'brochure', cms: 'forms', forms: 'forms', landing: 'funnel', funnel: 'funnel', full: 'strong', strong: 'strong' } },
  responseTime:    { key: 'responseTime',    type: 'vocab', vocab: 'responseTime' },
  followup:        { key: 'followup',        type: 'vocab', vocab: 'followup' },
  nurtureChannels: { key: 'nurtureChannels', type: 'vocab', vocab: 'nurtureChannels' },
  reviews:         { key: 'reviews',         type: 'vocab', vocab: 'reviews' },
  proposals:       { key: 'proposals',       type: 'vocab', vocab: 'proposals' },
  appointments:    { key: 'appointments',    type: 'vocab', vocab: 'appointments' },
  adminHours:      { key: 'adminHours',      type: 'band', bands: ADMIN_BANDS, min: 0, max: 80 },
  conversionRate:  { key: 'conversionRate',  type: 'convRate' },
  avgDeal:         { key: 'avgDeal',         type: 'band', bands: DEAL_BANDS, min: 500, max: 500000 },
  lostLeadsPct:    { key: 'lostLeadsPct',    type: 'lostLeads' },
  database:        { key: 'database',        type: 'band', bands: DATABASE_BANDS, min: 0, max: 100000 },
  reactivation:    { key: 'reactivation',    type: 'vocab', vocab: 'reactivation' },
  bottleneck:      { key: 'bottleneck',      type: 'vocab', vocab: 'bottleneck' },
  wandFix:         { key: 'wandFix',         type: 'vocab', vocab: 'bottleneck' },
  referrals:       { key: 'referrals',       type: 'vocab', vocab: 'referrals' },
  auto:            { key: 'auto',            type: 'flag' },
};

const AUTO_MIN_KEYS = ['industry', 'monthlyLeads', 'avgDeal'];

export function parseUrlParams(url) {
  const search = url.includes('?') ? url.split('?')[1] : url;
  const params = new URLSearchParams(search);
  const answers = {};
  let autoGenerate = false;

  for (const [param, spec] of Object.entries(PARAM_MAP)) {
    const raw = params.get(param);
    if (raw === null || raw === '') continue;

    if (spec.industries && !spec.industries.includes(answers.industry)) continue;

    if (spec.type === 'flag') {
      if (param === 'auto') autoGenerate = raw === '1' || raw === 'true';
      continue;
    }

    if (spec.type === 'industry') {
      const mapped = INDUSTRY_ALIASES[raw.toLowerCase()];
      if (!mapped) continue;
      answers[spec.key] = mapped;
      continue;
    }

    if (spec.type === 'softwareList') {
      const items = raw
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter((s) => VALID_PROPERTY_SOFTWARE.has(s));
      if (items.length > 0) answers[spec.key] = [...new Set(items)];
      continue;
    }

    if (spec.type === 'vocab') {
      const vocabTable = typeof spec.vocab === 'string' ? VOCAB[spec.vocab] : spec.vocab;
      const val = vocabTable?.[raw];
      if (!val) continue;
      answers[spec.key] = val;
      continue;
    }

    if (spec.type === 'band') {
      const n = parseInt(raw, 10);
      if (Number.isNaN(n)) continue;
      if (spec.min !== undefined && (n < spec.min || n > spec.max)) continue;
      answers[spec.key] = band(n, spec.bands);
      continue;
    }

    if (spec.type === 'convRate') {
      const val = CONVERSION_RATE_MAP[raw];
      if (!val) continue;
      answers[spec.key] = val;
      continue;
    }

    if (spec.type === 'lostLeads') {
      const val = LOST_LEADS_MAP[raw];
      if (!val) continue;
      answers[spec.key] = val;
      continue;
    }
  }

  return {
    answers,
    autoGenerate,
    hasParams: Object.keys(answers).length > 0,
  };
}

/**
 * Check if enough answers exist to auto-generate a report.
 * Property Management supports quick ?industry=property&region=uk&auto=1 links;
 * other verticals preserve the industry + monthlyLeads + avgDeal rule.
 */
export function canAutoGenerate(answers) {
  if (!answers) return false;
  if (answers.industry === 'property' && answers.region) return true;
  return AUTO_MIN_KEYS.every((k) => answers[k] != null && answers[k] !== '');
}

/** Default answers per industry, derived from industries.js config. */
export function industryDefaults(industryId) {
  const ind = getIndustry(industryId);
  const base = {
    industry: ind.id,
    region: 'uk',
    employees: '6-15',
    monthlyLeads: '11-30',
    leadSource: ind.id === 'property' ? 'partners' : 'mixed',
    crm: 'spreadsheet',
    website: 'brochure',
    responseTime: 'same-day',
    followup: 'manual',
    nurtureChannels: 'ad-hoc',
    reviews: 'ad-hoc',
    proposals: ind.id === 'property' ? 'manual-docs' : 'templates',
    appointments: ind.id === 'property' ? 'manual' : 'link',
    adminHours: '16-30',
    conversionRate: ind.id === 'property' ? '21-35' : '11-20',
    avgDeal: dealBand(ind.defaultDealValue),
    lostLeadsPct: '26-40',
    database: 'medium',
    reactivation: 'rare',
    bottleneck: ind.id === 'property' ? 'ops' : 'followup',
    wandFix: ind.id === 'property' ? 'ops' : 'followup',
    referrals: 'ask',
  };

  if (ind.id === 'property') {
    base.managedDoors = '101-250';
    base.businessModel = 'independent';
    base.propertySoftware = ['spreadsheets-m365'];
  }

  return base;
}

function dealBand(value) {
  return band(value, DEAL_BANDS);
}

export { PARAM_MAP, AUTO_MIN_KEYS, VOCAB };
