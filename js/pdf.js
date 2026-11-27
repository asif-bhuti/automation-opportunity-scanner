/**
 * Client-side branded PDF report (jsPDF).
 * Strategic Modernism Coral palette: Travertine paper, Charcoal ink,
 * Espresso header band, and Pressed Coral accent rule + X mark.
 * Loads jsPDF from CDN on first use (zero build step).
 */

import { formatMoney } from './calculations.js';

const JSPDF_CDN = 'https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js';
const CAL_URL = 'https://cal.com/dexevel/15min';

/** Locked Strategic Modernism Coral RGB palette (zero pure white, zero teal). */
export const PDF_PALETTE = {
  board: [31, 25, 23],         // #1F1917 Espresso board
  bone: [247, 243, 238],       // #F7F3EE Warm bone type on dark
  boneMuted: [194, 184, 176],  // #C2B8B0 Muted bone on dark
  coral: [186, 74, 52],        // #BA4A34 Pressed Coral
  paper: [248, 244, 241],      // #F8F4F1 Travertine paper
  paper2: [241, 236, 232],     // #F1ECE8 Warm stone strip
  ink: [29, 22, 20],           // #1D1614 Charcoal ink
  ink2: [49, 39, 36],          // #312724 Secondary ink
  muted: [97, 89, 85],         // #615955 Muted ink
  rule: [220, 210, 202],       // #DCD2CA Hairline rule
  core: [42, 99, 69],          // #2A6345 Deep forest green for positive recovery
};

let jsPdfLoader = null;

function loadJsPdf() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('jsPDF requires a browser'));
  }
  if (window.jspdf?.jsPDF) return Promise.resolve(window.jspdf.jsPDF);
  if (jsPdfLoader) return jsPdfLoader;

  jsPdfLoader = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-ilm-jspdf]');
    if (existing && window.jspdf?.jsPDF) {
      resolve(window.jspdf.jsPDF);
      return;
    }
    const script = document.createElement('script');
    script.src = JSPDF_CDN;
    script.async = true;
    script.dataset.ilmJspdf = '1';
    script.onload = () => {
      if (window.jspdf?.jsPDF) resolve(window.jspdf.jsPDF);
      else reject(new Error('jsPDF loaded but jsPDF export missing'));
    };
    script.onerror = () => reject(new Error('Failed to load jsPDF from CDN'));
    document.head.appendChild(script);
  });

  return jsPdfLoader;
}

function cleanPdfText(str) {
  return String(str || '')
    .replace(/\u2014/g, ' - ')
    .replace(/\u2013/g, '-')
    .replace(/\u2192/g, '->')
    .replace(/\u00d7/g, 'x');
}

/**
 * Build and download the branded PDF.
 * @param {object} report
 * @param {{ companyName?: string, contactName?: string, email?: string }} meta
 * @returns {Promise<{ filename: string }>}
 */
export async function downloadReportPdf(report, meta = {}) {
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: 'pt', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 48;
  const contentW = pageW - margin * 2;
  let y = margin;

  const paintPageBg = () => {
    doc.setFillColor(...PDF_PALETTE.paper);
    doc.rect(0, 0, pageW, pageH, 'F');
  };

  paintPageBg();

  const money = (n) => formatMoney(n, report.currency, report.locale);
  const company = (meta.companyName || '').trim() || 'Your agency';
  const contact = (meta.contactName || '').trim();
  const industryLabel = report.industry?.name || report.industry?.shortName || 'Service business';
  const dateStr = new Date(report.generatedAt || Date.now()).toLocaleDateString('en-GB', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const ensureSpace = (need = 40) => {
    if (y + need > pageH - 68) {
      doc.addPage();
      paintPageBg();
      y = margin;
    }
  };

  // Espresso Board Header Band
  doc.setFillColor(...PDF_PALETTE.board);
  doc.rect(0, 0, pageW, 78, 'F');
  // Pressed Coral hairline accent along header bottom
  doc.setFillColor(...PDF_PALETTE.coral);
  doc.rect(0, 78, pageW, 3, 'F');

  // Wordmark: de [Coral X] evel
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(17);
  doc.setTextColor(...PDF_PALETTE.bone);
  doc.text('de', margin, 34);
  const deW = doc.getTextWidth('de');
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...PDF_PALETTE.coral);
  doc.text('X', margin + deW + 0.5, 34);
  const xW = doc.getTextWidth('X');
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...PDF_PALETTE.bone);
  doc.text('evel', margin + deW + xW + 1, 34);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...PDF_PALETTE.bone);
  doc.text('Operations Leak Report', margin, 54);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...PDF_PALETTE.boneMuted);
  doc.text(cleanPdfText(`${industryLabel}  |  ${dateStr}`), pageW - margin, 54, { align: 'right' });
  y = 106;

  // Company block
  doc.setTextColor(...PDF_PALETTE.ink);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(cleanPdfText(company), margin, y);
  y += 16;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...PDF_PALETTE.muted);
  const sub = [contact, meta.email].filter(Boolean).join('  |  ');
  if (sub) {
    doc.text(cleanPdfText(sub), margin, y);
    y += 14;
  }
  y += 10;

  // Summary strip
  ensureSpace(105);
  drawSectionRule(doc, margin, y, contentW, 'SUMMARY');
  y += 22;

  const s = report.summary || {};
  const leak = report.leak || {};
  const summaryRows = [
    ['Operations maturity', `${s.maturityScore ?? report.scoring?.maturityScore ?? '-'}/100 (${s.maturityBand || report.scoring?.bandLabel || ''})`],
    ['Estimated annual leakage', money(leak.totalAnnualLeak || 0)],
    ['Weekly bleed', money(leak.totalWeeklyLeak || Math.round((leak.totalAnnualLeak || 0) / 52))],
    ['Recoverable (90-day focus)', money(leak.recoverableAnnual || 0)],
    ['Hours per week potential', `${s.hoursSavedPotential ?? leak.hoursSavedPotential ?? '-'}h`],
  ];

  doc.setFontSize(10);
  for (const [label, value] of summaryRows) {
    ensureSpace(16);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...PDF_PALETTE.muted);
    doc.text(cleanPdfText(label), margin, y, { maxWidth: contentW * 0.5 });
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...PDF_PALETTE.ink);
    doc.text(cleanPdfText(value), pageW - margin, y, { align: 'right', maxWidth: contentW * 0.46 });
    y += 16;
  }
  y += 10;

  // Anchors
  const anchors = report.narratives?.anchors || leak.anchors || [];
  if (anchors.length) {
    ensureSpace(48);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    doc.setTextColor(...PDF_PALETTE.ink2);
    for (const a of anchors.slice(0, 3)) {
      const line = typeof a.copy === 'function' ? a.copy(money) : a.copy || a.label;
      const lines = doc.splitTextToSize(cleanPdfText(`- ${line}`), contentW);
      ensureSpace(lines.length * 12 + 4);
      doc.text(lines, margin, y);
      y += lines.length * 12 + 2;
    }
    y += 8;
  }

  // Regional / report alerts
  const alerts = report.reportAlerts || [];
  if (alerts.length) {
    ensureSpace(44);
    drawSectionRule(doc, margin, y, contentW, 'REGIONAL & OPERATIONAL CONTEXT');
    y += 20;
    for (const alert of alerts.slice(0, 3)) {
      const heading = cleanPdfText(`${alert.stat ? `${alert.stat} - ` : ''}${alert.title || ''}`);
      const bodyLines = doc.splitTextToSize(cleanPdfText(alert.body || ''), contentW);
      ensureSpace(16 + bodyLines.length * 11 + 8);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(...PDF_PALETTE.coral);
      doc.text(heading, margin, y);
      y += 12;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.8);
      doc.setTextColor(...PDF_PALETTE.ink2);
      doc.text(bodyLines, margin, y);
      y += bodyLines.length * 11 + 8;
    }
  }

  // Leak line items
  ensureSpace(40);
  drawSectionRule(doc, margin, y, contentW, 'LEAKAGE BREAKDOWN');
  y += 20;

  const cats = leak.categories || [];
  const statX = margin + contentW * 0.5;
  const statW = contentW * 0.5 - 8;
  for (const cat of cats) {
    const stat = cat.insights && cat.insights[0]?.stat;
    const statLines = stat ? doc.splitTextToSize(cleanPdfText(stat), statW) : [];
    const rowH = 22 + Math.max(12, statLines.length * 10 + 4);
    ensureSpace(rowH);
    doc.setDrawColor(...PDF_PALETTE.rule);
    doc.setLineWidth(0.5);
    doc.line(margin, y - 10, pageW - margin, y - 10);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(...PDF_PALETTE.ink);
    doc.text(cleanPdfText(cat.label || cat.id), margin, y, { maxWidth: contentW * 0.62 });
    doc.setFont('helvetica', 'bold');
    doc.text(cleanPdfText(money(cat.annual || 0)), pageW - margin, y, { align: 'right' });
    y += 12;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...PDF_PALETTE.muted);
    doc.text(
      cleanPdfText(`${money(cat.weekly || Math.round((cat.annual || 0) / 52))}/week`),
      margin,
      y
    );
    if (statLines.length) {
      doc.setTextColor(...PDF_PALETTE.coral);
      doc.text(statLines, statX, y);
      y += statLines.length * 10 + 4;
    } else {
      y += 12;
    }
    y += 6;
  }

  // Bottom line highlight strip
  ensureSpace(38);
  doc.setFillColor(...PDF_PALETTE.paper2);
  doc.rect(margin, y - 4, contentW, 28, 'F');
  doc.setDrawColor(...PDF_PALETTE.coral);
  doc.setLineWidth(2);
  doc.line(margin, y - 4, margin, y + 24);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...PDF_PALETTE.ink);
  doc.text('RECOVERABLE (90-day focus)', margin + 10, y + 14);
  doc.setTextColor(...PDF_PALETTE.core);
  doc.text(cleanPdfText(money(leak.recoverableAnnual || 0)), pageW - margin - 8, y + 14, { align: 'right' });
  y += 42;

  // Opportunities
  ensureSpace(40);
  drawSectionRule(doc, margin, y, contentW, 'PRIORITY WORKFLOWS');
  y += 20;
  const recs = (report.recommendations || []).slice(0, 7);
  const prioX = margin + contentW * 0.66;
  const valX = pageW - margin;
  for (const rec of recs) {
    ensureSpace(22);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...PDF_PALETTE.ink);
    doc.text(cleanPdfText(`#${rec.rank}  ${rec.name}`), margin, y, { maxWidth: contentW * 0.62 });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...PDF_PALETTE.muted);
    doc.text(cleanPdfText(rec.priority || ''), prioX, y, { maxWidth: contentW * 0.17 });
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...PDF_PALETTE.core);
    doc.text(cleanPdfText(money(rec.estimatedAnnualValue || 0)), valX, y, { align: 'right' });
    y += 17;
  }
  y += 10;

  // Free fix template
  if (report.freeFix) {
    ensureSpace(64);
    drawSectionRule(doc, margin, y, contentW, 'YOUR FIRST COPY-PASTE TEMPLATE (FREE)');
    y += 18;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...PDF_PALETTE.ink);
    doc.text(cleanPdfText(report.freeFix.title), margin, y);
    y += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...PDF_PALETTE.muted);
    const intro = doc.splitTextToSize(cleanPdfText(report.freeFix.intro || ''), contentW);
    doc.text(intro, margin, y);
    y += intro.length * 11 + 6;
    for (const msg of (report.freeFix.messages || []).slice(0, 3)) {
      const body = doc.splitTextToSize(cleanPdfText(msg.body || ''), contentW);
      ensureSpace(16 + body.length * 10 + 8);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(...PDF_PALETTE.coral);
      doc.text(cleanPdfText(`${msg.label}  |  ${msg.channel}`), margin, y);
      y += 12;
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...PDF_PALETTE.ink2);
      doc.text(body, margin, y);
      y += body.length * 10 + 8;
    }
  }

  // Roadmap
  ensureSpace(44);
  drawSectionRule(doc, margin, y, contentW, '90-DAY IMPLEMENTATION PLAN');
  y += 18;
  const road = report.roadmap || {};
  const phases = [
    ['Days 0-30', road.days0to30],
    ['Days 31-60', road.days31to60],
    ['Days 61-90', road.days61to90],
  ];
  for (const [title, items] of phases) {
    ensureSpace(28);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...PDF_PALETTE.coral);
    doc.text(title, margin, y);
    y += 13;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...PDF_PALETTE.ink2);
    if (!items || items.length === 0) {
      doc.text('- Measure baseline and prepare the next workflow', margin + 8, y);
      y += 12;
    } else {
      for (const item of items) {
        ensureSpace(14);
        doc.text(cleanPdfText(`- ${item.name}`), margin + 8, y);
        y += 12;
      }
    }
    y += 6;
  }

  // Closing CTA line
  ensureSpace(54);
  y += 8;
  doc.setDrawColor(...PDF_PALETTE.coral);
  doc.setLineWidth(1.2);
  doc.line(margin, y, pageW - margin, y);
  y += 18;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...PDF_PALETTE.ink);
  doc.text('Book a 15-minute walkthrough to pressure-test these numbers', margin, y);
  y += 14;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...PDF_PALETTE.coral);
  doc.text(CAL_URL, margin, y);

  drawFooter(doc, pageW, pageH, margin);

  const safeCompany = company.replace(/[^\w\-]+/g, '_').slice(0, 40);
  const filename = `deXevel_Operations_Report_${safeCompany}.pdf`;
  doc.save(filename);
  return { filename };
}

function drawSectionRule(doc, x, y, w, title) {
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...PDF_PALETTE.ink);
  doc.text(title, x, y);
  doc.setDrawColor(...PDF_PALETTE.coral);
  doc.setLineWidth(0.9);
  doc.line(x, y + 4, x + w, y + 4);
}

function drawFooter(doc, pageW, pageH, margin) {
  const pages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setDrawColor(...PDF_PALETTE.rule);
    doc.setLineWidth(0.5);
    doc.line(margin, pageH - 40, pageW - margin, pageH - 40);
    doc.setFontSize(8);
    doc.setTextColor(...PDF_PALETTE.muted);
    doc.setFont('helvetica', 'normal');
    doc.text(
      'Generated free at dexevel.co  |  Book a 15-minute walkthrough at cal.com/dexevel/15min',
      margin,
      pageH - 26,
      { maxWidth: pageW - margin * 2 - 80 }
    );
    doc.text(`Page ${i} of ${pages}`, pageW - margin, pageH - 26, { align: 'right' });
  }
}

export { loadJsPdf, CAL_URL };
