/* Internal email draft generator ("Forward to your director / partner").
 * Generates a first-person summary with zero hype, zero em dashes, and honest walkthrough CTA.
 */

import { formatMoney } from './calculations.js';

export function generateInternalEmail(report, answers = {}) {
  const { leak, scoring, summary, recommendations } = report;
  const currency = report.currency || 'GBP';
  const locale = report.locale || 'en-GB';
  const money = (n) => formatMoney(n || 0, currency, locale);
  const isProperty = report.industry?.id === 'property';

  const topRec = recommendations?.[0] || null;
  const topLeakLabel = summary?.topLeakLabel || leak?.categories?.[0]?.label || 'revenue leakage';
  const topLeakAnnual = summary?.topLeakAnnual || leak?.categories?.[0]?.annual || 0;

  const subject = `Found ${money(leak.totalAnnualLeak)}/yr in revenue leakage (worth 15 min to review)`;

  const recLine = topRec
    ? `${topRec.name}: ${topRec.estimatedAnnualValue ? money(topRec.estimatedAnnualValue) + '/yr est. value' : 'high impact'}, ${topRec.hoursSavedPerWeek || 0} hrs/wk back, ${topRec.difficultyLabel || 'moderate'} effort.`
    : 'The report ranks the top fixes by ROI.';

  const contextNote = isProperty
    ? 'Runs inside our existing accounts without replacing our property software, with our team signing off sensitive steps.'
    : 'Directional model based on our own numbers, worth a quick check.';

  const body = `Hi [Name],

I ran an automation diagnostic on our ${isProperty ? 'office' : 'business'} this morning. The numbers are worth a quick conversation.

Key findings:
- Revenue leakage: ${money(leak.totalAnnualLeak)}/yr (${money(leak.totalAnnualLeak / 52)}/wk)
- Biggest gap: ${topLeakLabel} (${money(topLeakAnnual)}/yr)
- Automation maturity: ${scoring.maturityScore}/100 (${scoring.bandLabel})
- Recoverable: ${money(leak.recoverableAnnual)}/yr

The #1 fix: ${recLine}
${contextNote}

I've booked a 15-minute walkthrough to pressure-test these numbers. Here's the link if you want to join: https://cal.com/dexevel/15min

The full report is attached. Happy to walk through it.

[Your name]`;

  return { subject, body };
}

export async function copyToClipboard(text) {
  if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return fallbackCopy(text);
    }
  }
  return fallbackCopy(text);
}

function fallbackCopy(text) {
  if (typeof document === 'undefined') return false;
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function renderEmailDraftBlock(report, answers = {}) {
  if (typeof document === 'undefined') return null;
  const { subject, body } = generateInternalEmail(report, answers);
  const fullText = `Subject: ${subject}\n\n${body}`;

  const section = document.createElement('section');
  section.className = 'card section-sm email-draft slide-up';
  section.id = 'email-draft';

  const head = document.createElement('button');
  head.type = 'button';
  head.className = 'email-draft-toggle';
  head.setAttribute('aria-expanded', 'false');
  head.setAttribute('aria-controls', 'email-draft-body');

  const title = document.createElement('h3');
  title.textContent = 'Forward to your director or partner';
  const sub = document.createElement('p');
  sub.className = 'muted';
  sub.textContent = 'Sharing this internally? Open the editable summary below and copy it into your own email.';
  head.append(title, sub);
  section.append(head);

  const bodyWrap = document.createElement('div');
  bodyWrap.className = 'email-draft-body';
  bodyWrap.id = 'email-draft-body';
  bodyWrap.hidden = true;

  const ta = document.createElement('textarea');
  ta.className = 'email-draft-textarea';
  ta.rows = 16;
  ta.setAttribute('aria-label', 'Internal email draft (editable)');
  ta.value = fullText;
  bodyWrap.append(ta);

  const actions = document.createElement('div');
  actions.className = 'email-draft-actions';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn btn--ink';
  copyBtn.textContent = 'Copy to clipboard';

  const status = document.createElement('span');
  status.className = 'email-draft-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  status.hidden = true;

  copyBtn.addEventListener('click', async () => {
    const ok = await copyToClipboard(ta.value);
    status.hidden = false;
    status.textContent = ok ? 'Copied. Paste into your email client.' : 'Copy failed. Select the text manually.';
    if (ok) {
      copyBtn.textContent = 'Copied';
      setTimeout(() => { copyBtn.textContent = 'Copy to clipboard'; }, 2000);
    }
  });

  actions.append(copyBtn, status);
  bodyWrap.append(actions);
  section.append(bodyWrap);

  head.addEventListener('click', () => {
    const open = bodyWrap.hidden;
    bodyWrap.hidden = !open;
    head.setAttribute('aria-expanded', String(open));
  });

  return section;
}
