/* UI rendering module (v4).
 * Strategic Modernism Coral surfaces, dynamic currency/industry question rendering,
 * multi-select software stack checkboxes, interactive Free-Fix template drawer,
 * honest walkthrough CTA (no fake £1000 hype), zero em dashes or exclamation marks.
 */

import { formatMoney } from './calculations.js';
import { formatQuestionForAnswers } from './data/questions.js';
import { automationIconGradient, categoryIcon, iconSvg } from './icons.js';
import { downloadReportPdf, CAL_URL } from './pdf.js';
import { validateLeadGate, submitLeadCapture } from './lead-capture.js';
import { mountPipeline } from './pipeline-stall.js';
import { progressiveWhatIf, fullyOptimized } from './whatif.js';
import { renderEmailDraftBlock, copyToClipboard } from './email-draft.js';

export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (value == null || value === false) continue;
    if (key === 'className') node.className = value;
    else if (key === 'text') node.textContent = value;
    else if (key === 'html') node.innerHTML = value;
    else if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (key === 'dataset' && typeof value === 'object') {
      Object.assign(node.dataset, value);
    } else if (key === 'style' && typeof value === 'object') {
      Object.assign(node.style, value);
    } else {
      node.setAttribute(key, value === true ? '' : String(value));
    }
  }
  const list = Array.isArray(children) ? children : [children];
  for (const child of list) {
    if (child == null || child === false) continue;
    node.append(child.nodeType ? child : document.createTextNode(String(child)));
  }
  return node;
}

export function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
  return node;
}

export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function scrollToAssessment(root, behavior = 'smooth') {
  if (!root || typeof root.scrollIntoView !== 'function') return;
  root.scrollIntoView({ behavior, block: 'start' });
}

export function renderProgress({ current, total, label }) {
  const pct = Math.round((current / total) * 100);
  const wrap = el('div', { className: 'progress', role: 'group', 'aria-label': 'Assessment progress' });
  const head = el('div', { className: 'progress-head' }, [
    el('span', { text: label || `Step ${current} of ${total}` }),
    el('span', { text: `${pct}%` }),
  ]);
  const track = el('div', {
    className: 'progress-track',
    role: 'progressbar',
    'aria-valuemin': '0',
    'aria-valuemax': '100',
    'aria-valuenow': String(pct),
  });
  const bar = el('div', { className: 'progress-bar', style: { width: `${pct}%` } });
  track.append(bar);
  wrap.append(head, track);
  requestAnimationFrame(() => { bar.style.width = `${pct}%`; });
  return wrap;
}

export function renderQuestion(rawQuestion, value, onChange, error, answers = {}) {
  const question = formatQuestionForAnswers(rawQuestion, answers);
  const isMulti = question.type === 'multi';
  const selectedSet = new Set(Array.isArray(value) ? value : value ? [value] : []);

  const block = el('div', {
    className: 'question-block slide-up',
    dataset: { key: question.key },
  });

  block.append(el('label', { className: 'question-label', id: `q-label-${question.key}`, text: question.label }));
  if (question.help) block.append(el('p', { className: 'question-help', text: question.help }));

  const grid = el('div', {
    className: 'option-grid',
    role: isMulti ? 'group' : 'radiogroup',
    'aria-labelledby': `q-label-${question.key}`,
  });

  for (const opt of question.options || []) {
    const id = `${question.key}-${opt.value}`;
    const option = el('div', { className: 'option' });
    const input = el('input', {
      type: isMulti ? 'checkbox' : 'radio',
      name: question.key,
      id,
      value: opt.value,
      checked: selectedSet.has(opt.value),
    });

    input.addEventListener('change', () => {
      if (isMulti) {
        if (input.checked) selectedSet.add(opt.value);
        else selectedSet.delete(opt.value);
        onChange(question.key, [...selectedSet]);
      } else {
        onChange(question.key, opt.value);
      }
    });

    const label = el('label', { className: 'option-label', for: id }, [
      el('span', { className: 'option-check', 'aria-hidden': 'true' }),
      el('span', { text: opt.label }),
    ]);
    option.append(input, label);
    grid.append(option);
  }
  block.append(grid);

  if (error) block.append(el('div', { className: 'field-error', role: 'alert', text: error }));
  return block;
}

export function renderGauge(score, bandLabel) {
  const wrap = el('div', { className: 'gauge-wrap' });
  const gauge = el('div', {
    className: 'gauge',
    role: 'img',
    'aria-label': `Operations maturity ${score} out of 100, ${bandLabel}`,
  });
  const inner = el('div', { className: 'gauge-inner' }, [
    el('div', { className: 'gauge-value', dataset: { gaugeValue: '1' }, text: String(score) }),
    el('div', { className: 'gauge-label', text: 'out of 100' }),
  ]);
  gauge.append(inner);
  wrap.append(gauge, el('div', { className: 'badge badge-coral', text: bandLabel }));

  const reduced = prefersReducedMotion();
  const duration = reduced ? 0 : 750;
  requestAnimationFrame(() => {
    if (reduced) {
      gauge.style.setProperty('--score', String(score));
      inner.querySelector('[data-gauge-value]').textContent = String(score);
      return;
    }
    const start = performance.now();
    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const v = Math.round(score * eased);
      gauge.style.setProperty('--score', String(v));
      inner.querySelector('[data-gauge-value]').textContent = String(v);
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });
  return wrap;
}

const SEVERITY_ICONS = { critical: 'alert', warning: 'shield', info: 'eye' };

function renderAlert(insight) {
  const severity = insight.severity || 'info';
  const sevLabel = { critical: 'Critical alert', warning: 'Warning', info: 'Insight' }[severity];
  const hasStat = Boolean(insight.stat);
  return el(
    'div',
    { className: `alert-banner is-${severity}`, role: 'note', 'aria-label': `${sevLabel}: ${insight.title || ''}` },
    [
      el('div', { className: 'alert-banner__header' }, [
        el('span', { className: 'alert-icon', 'aria-hidden': 'true', html: iconSvg(SEVERITY_ICONS[severity] || 'eye') }),
        hasStat
          ? el('div', { className: 'alert-banner__stat-row' }, [
              el('span', { className: 'alert-stat', text: insight.stat }),
              el('strong', { className: 'alert-headline', text: insight.title || '' }),
            ])
          : el('strong', { className: 'alert-headline', text: insight.title || '' }),
      ]),
      el('div', { className: 'alert-body' }, [el('p', { text: insight.body || '' })]),
    ]
  );
}

function stat(value, label) {
  return el('div', { className: 'stat' }, [
    el('div', { className: 'stat-value', text: value }),
    el('div', { className: 'stat-label', text: label }),
  ]);
}

function opportunityCard(item, money) {
  const card = el('article', { className: 'opp-card' });

  card.append(
    el('div', { className: 'opp-card-header' }, [
      el('div', { className: 'opp-title-row' }, [
        el('span', { className: 'opp-icon', html: automationIconGradient(item.id) }),
        el('span', { className: 'opp-rank', text: `#${item.rank}` }),
      ]),
      el('span', { className: item.rank === 1 ? 'badge badge-coral' : 'badge badge-primary', text: item.priority }),
    ])
  );

  card.append(
    el('h4', { className: 'opp-card-title', text: item.name }),
    el('p', { className: 'opp-card-summary', text: item.summary })
  );

  if (item.insight) {
    card.append(
      el('div', { className: `opp-insight is-${item.insight.severity}` }, [
        el('span', { className: 'opp-insight-kicker', text: 'REGIONAL & MARKET CONTEXT' }),
        el('div', { className: 'opp-insight-row' }, [
          el('span', { className: 'opp-insight-stat', text: item.insight.stat }),
          el('span', { className: 'opp-insight-body', text: item.insight.body }),
        ]),
      ])
    );
  }

  card.append(
    el('div', { className: 'opp-meta' }, [
      metaBadge('Category', item.category, 'badge-muted', 'What this workflow improves', categoryIcon(item.category)),
      metaBadge('Effort', item.difficultyLabel, 'badge-accent', 'Estimated build effort'),
      metaBadge('Timeline', item.timelineLabel, 'badge-warning', 'Estimated delivery timeline'),
    ])
  );

  card.append(
    el('div', { className: 'opp-metrics' }, [
      metric('Est. annual value', money(item.estimatedAnnualValue)),
      metric('Hours saved / wk', `${item.hoursSavedPerWeek}h`),
      metric('ROI multiple', `${item.roiMultiple}x`),
      metric('Focus area', (item.modules && item.modules[0]) || 'Custom workflow'),
    ])
  );

  return card;
}

function metaBadge(label, value, className, description, iconHtml) {
  return el(
    'span',
    { className: `badge ${className}`, title: description, 'aria-label': `${label}: ${value}` },
    [
      iconHtml ? el('span', { className: 'badge-icon', html: iconHtml }) : null,
      el('span', { className: 'badge-label', text: label }),
      el('span', { className: 'badge-value', text: value }),
    ]
  );
}

function metric(label, value) {
  return el('div', {}, [
    el('div', { className: 'metric-label', text: label }),
    el('div', { className: 'metric-value', text: value }),
  ]);
}

function roadmapCol(title, items, money) {
  const phase = items && items[0];
  const col = el('article', { className: 'roadmap-col' });
  col.append(
    el('div', { className: 'roadmap-col-head' }, [
      el('span', { className: 'roadmap-phase', text: phase?.phase || title }),
      el('h4', { text: title }),
      el('p', { className: 'roadmap-objective', text: phase?.objective || 'Measure baseline and prepare the next step' }),
    ])
  );
  const ul = el('ul', { className: 'roadmap-items' });
  if (!items || items.length === 0) {
    ul.append(el('li', { className: 'roadmap-empty', text: 'Use this window to review baseline hours and prepare the next build.' }));
  } else {
    for (const item of items) {
      ul.append(
        el('li', { className: 'roadmap-item' }, [
          el('span', { className: 'roadmap-item-index', text: '->' }),
          el('span', { className: 'roadmap-item-content' }, [
            el('strong', { text: item.name }),
            el('span', { className: 'dim', text: `${item.timelineDays}d build · ${money(item.estimatedAnnualValue)}/yr est.` }),
          ]),
        ])
      );
    }
  }
  col.append(ul);
  return col;
}

function renderFreeFixBlock(report) {
  const primaryFix = report.freeFix;
  if (!primaryFix) return null;

  const allFixes =
    report.industry?.id === 'property' && Array.isArray(report.freeFixes) && report.freeFixes.length > 1
      ? report.freeFixes
      : [primaryFix];

  const section = el('section', { className: 'card section-sm free-fix slide-up', id: 'free-templates' });
  section.append(
    el('span', { className: 'eyebrow', text: 'Free copy-paste templates' }),
    el('h3', { text: allFixes.length > 1 ? 'Five templates your office can use today' : primaryFix.title })
  );

  const contentHost = el('div', { className: 'free-fix-host' });

  function renderSelected(fix) {
    clear(contentHost);
    if (allFixes.length > 1) {
      contentHost.append(el('h4', { text: fix.title, style: { fontSize: '1.15rem', marginBottom: '6px' } }));
    }
    contentHost.append(el('p', { className: 'muted', text: fix.intro }));

    const list = el('div', { className: 'fix-messages' });
    for (const msg of fix.messages || []) {
      const box = el('div', { className: 'fix-message' });
      box.append(
        el('div', { className: 'fix-message-meta' }, [
          el('span', { className: 'fix-message-label', text: msg.label }),
          el('span', { className: 'fix-message-channel', text: msg.channel }),
        ]),
        el('div', { className: 'fix-message-body', text: msg.body })
      );

      const copyStatus = el('span', { className: 'email-draft-status', role: 'status', 'aria-live': 'polite' });
      const copyBtn = el('button', {
        type: 'button',
        className: 'btn btn--card btn--sm',
        text: 'Copy template',
        onClick: async () => {
          const ok = await copyToClipboard(msg.body);
          copyStatus.textContent = ok ? 'Copied' : 'Select text to copy';
          setTimeout(() => { copyStatus.textContent = ''; }, 2000);
        },
      });
      box.append(el('div', { className: 'fix-copy-row' }, [copyBtn, copyStatus]));
      list.append(box);
    }

    contentHost.append(list);
    if (fix.closing) {
      contentHost.append(el('p', { className: 'free-fix-closing', text: fix.closing }));
    }
  }

  if (allFixes.length > 1) {
    const tablist = el('div', { className: 'free-fix-tabs', role: 'tablist', 'aria-label': 'Property management templates' });
    const tabBtns = [];
    const shortTitles = {
      'prop-fix-cert-chase': '1. Cert chase',
      'prop-fix-repair-intake': '2. Off-portal repairs',
      'prop-fix-owner-quote': '3. Owner quote chase',
      'prop-fix-owner-digest': '4. Month-end digest',
      'prop-fix-viewing-prequal': '5. Viewing pre-qual',
    };

    let activeFix = primaryFix;
    for (const fix of allFixes) {
      const isSelected = fix.leakCategory === activeFix.leakCategory;
      const btn = el('button', {
        type: 'button',
        role: 'tab',
        className: 'free-fix-tab',
        'aria-selected': String(isSelected),
        text: shortTitles[fix.id] || fix.title,
        onClick: () => {
          activeFix = fix;
          tabBtns.forEach((b, idx) => b.setAttribute('aria-selected', String(allFixes[idx] === fix)));
          renderSelected(fix);
        },
      });
      tabBtns.push(btn);
      tablist.append(btn);
    }
    section.append(tablist);
  }

  renderSelected(primaryFix);
  section.append(contentHost);
  return section;
}

function renderWhatIfBlock(report, answers) {
  const money = (n) => formatMoney(Math.round(n), report.currency, report.locale);
  const stages = progressiveWhatIf(answers, report, 3);
  const full = fullyOptimized(answers, report);
  if (!stages.length && !full) return null;

  const section = el('section', { className: 'card section-sm whatif slide-up', id: 'whatif' });
  section.append(
    el('span', { className: 'eyebrow', text: 'What-if model' }),
    el('h3', { className: 'whatif-head', text: 'What happens when you fix your top gap?' }),
    el('p', { className: 'whatif-sub', text: 'Re-run the model with your top gaps resolved to see the estimated impact.' })
  );

  const stagesWrap = el('div', { className: 'whatif-stages' });

  for (const stage of stages) {
    const stageEl = el('div', { className: 'whatif-stage' });
    stageEl.append(
      el('div', { className: 'whatif-stage-head' }, [
        el('span', { className: 'whatif-stage-label', text: stage.label }),
      ]),
      el('div', { className: 'whatif-stage-body' }, [
        el('div', { className: 'whatif-compare' }, [
          el('div', { className: 'whatif-col now' }, [
            el('span', { className: 'whatif-col-label', text: 'Now' }),
            el('span', { className: 'whatif-col-value', text: `${money(report.leak.totalAnnualLeak)}/yr` }),
            el('span', { className: 'whatif-col-sub dim', text: `${report.scoring.maturityScore}/100` }),
          ]),
          el('div', { className: 'whatif-arrow', text: '->' }),
          el('div', { className: 'whatif-col fixed' }, [
            el('span', { className: 'whatif-col-label', text: 'Fixed' }),
            el('span', { className: 'whatif-col-value', text: `${money(stage.newLeakTotal)}/yr` }),
            el('span', { className: 'whatif-col-sub dim', text: `${stage.newMaturityScore}/100 ${stage.newBand}` }),
          ]),
        ]),
        el('div', { className: 'whatif-delta' }, [
          el('span', { className: 'whatif-delta-value', text: `${money(stage.leakReduction)}/yr recovered` }),
          el('span', { className: 'whatif-delta-sep', text: '·' }),
          el('span', { className: 'whatif-delta-value', text: `+${stage.maturityGain} pts` }),
          stage.hoursRecovered > 0 ? el('span', { className: 'whatif-delta-sep', text: '·' }) : null,
          stage.hoursRecovered > 0 ? el('span', { className: 'whatif-delta-value', text: `${Math.round(stage.hoursRecovered)}h/wk back` }) : null,
        ]),
        el('p', { className: 'whatif-fix-labels', text: stage.fixLabels.join(' · ') }),
      ])
    );
    stagesWrap.append(stageEl);
  }
  section.append(stagesWrap);

  if (full) {
    const actions = el('div', { className: 'whatif-actions' });
    const fullBtn = el('button', {
      type: 'button',
      className: 'btn btn--card',
      text: 'See all gaps fixed',
      onClick: () => showFullyOptimized(section, full, report, money),
    });
    actions.append(fullBtn);
    section.append(actions);
  }

  return section;
}

function showFullyOptimized(section, full, report, money) {
  const existing = section.querySelector('.whatif-full-result');
  if (existing) existing.remove();
  const stageEl = el('div', { className: 'whatif-stage whatif-full-result', style: { marginTop: '12px' } });
  stageEl.append(
    el('div', { className: 'whatif-stage-head' }, [
      el('span', { className: 'whatif-stage-label', text: 'All modelled gaps resolved' }),
    ]),
    el('div', { className: 'whatif-stage-body' }, [
      el('div', { className: 'whatif-compare' }, [
        el('div', { className: 'whatif-col now' }, [
          el('span', { className: 'whatif-col-label', text: 'Now' }),
          el('span', { className: 'whatif-col-value', text: `${money(report.leak.totalAnnualLeak)}/yr` }),
          el('span', { className: 'whatif-col-sub dim', text: `${report.scoring.maturityScore}/100` }),
        ]),
        el('div', { className: 'whatif-arrow', text: '->' }),
        el('div', { className: 'whatif-col fixed' }, [
          el('span', { className: 'whatif-col-label', text: 'Resolved' }),
          el('span', { className: 'whatif-col-value', text: `${money(full.newLeakTotal)}/yr` }),
          el('span', { className: 'whatif-col-sub dim', text: `${full.newMaturityScore}/100 ${full.newBand}` }),
        ]),
      ]),
      el('div', { className: 'whatif-delta' }, [
        el('span', { className: 'whatif-delta-value', text: `${money(full.leakReduction)}/yr recovered` }),
        el('span', { className: 'whatif-delta-sep', text: '·' }),
        el('span', { className: 'whatif-delta-value', text: `+${full.maturityGain} pts` }),
      ]),
    ])
  );
  section.append(stageEl);
}

function renderPdfGate(report) {
  const section = el('section', { className: 'card section-sm pdf-gate slide-up', id: 'pdf-report' });
  const status = el('div', { className: 'pdf-gate-status muted', role: 'status', 'aria-live': 'polite' });

  section.append(
    el('span', { className: 'eyebrow', text: 'Printable report' }),
    el('h3', { text: 'Download this report as a branded PDF' }),
    el('p', { className: 'muted', text: 'Everything on screen is yours free with no signup. Enter your details below if you want a printable PDF copy.' })
  );

  const form = el('form', { className: 'pdf-gate-form', novalidate: 'novalidate' });
  const nameInput = fieldInput('name', 'Name', 'text', 'Your name');
  const companyInput = fieldInput('company', 'Agency or company', 'text', 'Agency name');
  const emailInput = fieldInput('email', 'Email', 'email', 'you@agency.com');
  form.append(nameInput.wrap, companyInput.wrap, emailInput.wrap);
  const submitBtn = el('button', { type: 'submit', className: 'btn btn--ink btn--lg', text: 'Download PDF report' });
  form.append(submitBtn, status);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const raw = {
      name: nameInput.input.value,
      company: companyInput.input.value,
      email: emailInput.input.value,
    };
    const { valid, errors, values } = validateLeadGate(raw);
    nameInput.setError(errors.name || '');
    companyInput.setError(errors.company || '');
    emailInput.setError(errors.email || '');
    if (!valid) {
      status.textContent = 'Enter your name, company, and email to generate the PDF.';
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Preparing PDF...';
    status.textContent = 'Building your printable report...';

    const capturePromise = submitLeadCapture(report, values).catch((err) => ({ ok: false, error: err?.message }));
    try {
      await downloadReportPdf(report, {
        companyName: values.company,
        contactName: values.name,
        email: values.email,
      });
      const capture = await capturePromise;
      if (capture.ok) {
        status.textContent = 'PDF downloaded. Your summary has also been sent so we have context if you book a walkthrough.';
      } else {
        status.textContent = 'PDF downloaded to your device.';
      }
    } catch (err) {
      status.textContent = err?.message || 'Could not generate the PDF. Check your connection and try again.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Download PDF report';
    }
  });
  section.append(form);
  return section;
}

function fieldInput(name, label, type, placeholder) {
  const id = `pdf-gate-${name}`;
  const err = el('div', { className: 'field-error', hidden: true });
  const input = el('input', {
    className: 'text-input',
    type,
    name,
    id,
    placeholder,
    autocomplete: name === 'email' ? 'email' : name === 'name' ? 'name' : 'organization',
    required: true,
  });
  const wrap = el('div', { className: 'field' }, [
    el('label', { className: 'field-label', for: id, text: label }),
    input,
    err,
  ]);
  return {
    wrap,
    input,
    setError(msg) {
      if (msg) {
        err.hidden = false;
        err.textContent = msg;
        input.setAttribute('aria-invalid', 'true');
      } else {
        err.hidden = true;
        err.textContent = '';
        input.removeAttribute('aria-invalid');
      }
    },
  };
}

export function renderReport(report, { bookingUrl, answers, prefilled, onEditAnswers } = {}) {
  const bookUrl = bookingUrl || CAL_URL;
  const root = el('div', { className: 'results fade-in', id: 'results' });
  const {
    scoring,
    leak,
    recommendations,
    roadmap,
    headline,
    industry,
    summary,
    reportAlerts = [],
    narratives = { callouts: [], anchors: [] },
    topLeak,
  } = report;
  const money = (n) => formatMoney(n, report.currency, report.locale);

  if (prefilled) {
    const banner = el('div', { className: 'prefill-banner', role: 'status' }, [
      el('span', { text: 'Pre-filled from your link. Edit any answer to refine these estimates.' }),
      el('button', {
        type: 'button',
        className: 'btn btn--card btn--sm',
        text: 'Edit answers',
        onClick: () => {
          if (typeof onEditAnswers === 'function') onEditAnswers();
        },
      }),
    ]);
    root.append(banner);
  }

  // Hero summary card
  const hero = el('section', { className: 'card result-hero' });
  hero.append(
    el('div', { className: 'result-hero__top' }, [
      renderGauge(scoring.maturityScore, scoring.bandLabel),
      el('div', { className: 'result-hero__intro' }, [
        el('span', { className: 'eyebrow', text: `${industry.shortName} diagnostic` }),
        el('h2', { text: 'Your Operations Leak Report' }),
        el('p', { className: 'lead', text: headline.opportunityLine }),
      ]),
    ]),
    el('div', { className: 'stat-grid' }, [
      stat(money(leak.totalAnnualLeak), `Est. annual leak · ${money(leak.totalWeeklyLeak || 0)}/wk`),
      stat(money(leak.recoverableAnnual), `Recoverable · ${money(leak.recoverableWeekly || 0)}/wk`),
      stat(`${Math.round(summary.hoursSavedPotential)}h`, 'Hours / week potential'),
      stat(String(summary.automationCount), 'Priority workflows'),
    ])
  );
  root.append(hero);

  // Anchors
  const anchors = narratives.anchors || leak.anchors || [];
  if (anchors.length) {
    const anchorCard = el('section', { className: 'card section-sm anchor-strip slide-up' });
    anchorCard.append(
      el('span', { className: 'eyebrow', text: 'What these numbers equal' }),
      el(
        'div',
        { className: 'anchor-list' },
        anchors.slice(0, 3).map((a) => {
          const text = typeof a.copy === 'function' ? a.copy(money) : a.copy || a.label;
          return el('div', { className: 'anchor-item' }, [
            el('span', { className: 'anchor-label', text: a.label }),
            el('p', { text }),
          ]);
        })
      )
    );
    root.append(anchorCard);
  }

  // Regional alerts & diagnostic callouts
  const callouts = narratives.callouts || [];
  if (callouts.length || reportAlerts.length) {
    const alerts = el('div', { className: 'alert-stack' });
    for (const a of reportAlerts) alerts.append(renderAlert(a));
    for (const c of callouts) alerts.append(renderAlert({ severity: c.severity || 'info', title: c.title, body: c.body }));
    root.append(alerts);
  }

  // Pipeline bottleneck
  if (answers) {
    const pipeline = mountPipeline(answers, industry.id, report);
    if (pipeline) {
      const pipelineSection = el('section', { className: 'section-sm slide-up', id: 'pipeline' });
      pipelineSection.append(
        el('div', { className: 'section-head' }, [
          el('span', { className: 'eyebrow', text: 'Workflow bottleneck' }),
          el('h3', { text: 'Where work stalls in your office' }),
        ]),
        pipeline
      );
      root.append(pipelineSection);
    }
  }

  // Leak breakdown
  const leakCard = el('section', { className: 'card section-sm slide-up' });
  leakCard.append(
    el('h3', { text: 'Operations leak breakdown' }),
    el('p', { className: 'muted', text: 'Directional model built from your answers to rank where fixing one handoff pays back first.' })
  );
  const barList = el('div', { className: 'bar-list' });
  const max = Math.max(...leak.categories.map((c) => c.annual), 1);
  for (const cat of leak.categories) {
    const weekly = cat.weekly || Math.round((cat.annual || 0) / 52);
    const row = el('div', { className: 'bar-row' });
    row.append(
      el('div', { className: 'bar-meta' }, [
        el('span', { text: cat.label }),
        el('strong', { text: `${money(cat.annual)}/yr · ${money(weekly)}/wk` }),
      ])
    );
    const track = el('div', { className: 'bar-track' });
    const fill = el('div', { className: 'bar-fill' });
    track.append(fill);
    row.append(track);
    if (cat.insights && cat.insights.length > 0) {
      const ins = cat.insights[0];
      row.append(
        el('div', { className: `leak-insight is-${ins.severity}` }, [
          el('span', { className: 'leak-insight-stat', text: ins.stat }),
          el('span', { className: 'leak-insight-body', text: ins.body }),
        ])
      );
    }
    barList.append(row);
    const pct = Math.round((cat.annual / max) * 100);
    requestAnimationFrame(() => { fill.style.width = `${pct}%`; });
  }
  leakCard.append(barList);
  root.append(leakCard);

  // Opportunities
  const opp = el('section', { className: 'section-sm opp-section' });
  opp.append(
    el('div', { className: 'section-head' }, [
      el('span', { className: 'eyebrow', text: 'Priority workflows' }),
      el('h3', { text: 'What to wire first' }),
      el('p', { className: 'muted', text: 'Ranked by your gaps, software stack, regional rules, and estimated yearly payback. Built inside your own accounts with your team signing off.' }),
    ])
  );
  const list = el('div', { className: 'opp-list' });
  for (const item of recommendations) list.append(opportunityCard(item, money));
  opp.append(list);
  root.append(opp);

  // Copy-paste templates (on screen)
  const freeFixEl = renderFreeFixBlock(report);
  if (freeFixEl) root.append(freeFixEl);

  // Roadmap
  const road = el('section', { className: 'section-sm' });
  road.append(
    el('div', { className: 'section-head' }, [
      el('span', { className: 'eyebrow', text: 'Rollout sequence' }),
      el('h3', { text: '90-day implementation plan' }),
    ])
  );
  const grid = el('div', { className: 'roadmap' });
  grid.append(
    roadmapCol('Days 0-30', roadmap.days0to30, money),
    roadmapCol('Days 31-60', roadmap.days31to60, money),
    roadmapCol('Days 61-90', roadmap.days61to90, money)
  );
  road.append(grid);
  root.append(road);

  // What-if block
  if (answers) {
    const whatif = renderWhatIfBlock(report, answers);
    if (whatif) root.append(whatif);
  }

  // Email draft block
  if (answers) {
    const emailBlock = renderEmailDraftBlock(report, answers);
    if (emailBlock) root.append(emailBlock);
  }

  // PDF soft gate
  root.append(renderPdfGate(report));

  // Climax CTA (honest walkthrough positioning, zero fake value hype)
  const topLeakLabel = summary.topLeakLabel || topLeak?.label || 'your top handoff';
  const topLeakFig = money(summary.topLeakAnnual || topLeak?.annual || 0);
  const cta = el('section', { className: 'card section-sm cta-panel slide-up', id: 'book' }, [
    el('span', { className: 'eyebrow', text: 'Next step' }),
    el('h2', { text: 'Walk through your biggest handoff in 15 minutes.' }),
    el('p', {
      className: 'lead',
      text: `${topLeakLabel} accounts for roughly ${topLeakFig}/yr in your model. Book a 15-minute walkthrough to pressure-test the numbers and see how one workflow plugs in beside your existing software.`,
    }),
    el('p', {
      className: 'cta__value',
      text: 'Built inside your own accounts. You keep the keys. Draft-first by design, with your team signing off sensitive messages and spend.',
    }),
    el('div', { className: 'cta-panel__actions' }, [
      el('a', {
        className: 'btn btn--primary btn--lg',
        href: bookUrl,
        target: '_blank',
        rel: 'noopener noreferrer',
        text: 'Book a 15-minute walkthrough',
      }),
      el('button', {
        className: 'btn btn--ghost btn--lg',
        type: 'button',
        text: 'Retake scan',
        onClick: () => window.dispatchEvent(new CustomEvent('ilm:restart')),
      }),
    ]),
  ]);
  root.append(cta);

  return root;
}

export function renderScanState() {
  return el('div', { className: 'card scan-state fade-in', role: 'status', 'aria-live': 'polite' }, [
    el('div', { className: 'scan-pulse', 'aria-hidden': 'true' }),
    el('h3', { text: 'Calculating your operations report...' }),
    el('p', { className: 'muted', text: 'Scoring gaps, applying regional rules, and ranking priority workflows.' }),
  ]);
}
