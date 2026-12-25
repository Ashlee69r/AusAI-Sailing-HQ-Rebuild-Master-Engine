import { jsPDF } from 'jspdf';
import type { ServiceTier } from '../types';
import type { ExecutiveRoadmapPackage } from './executiveExport';

export interface PdfBuildResult {
  bytes: Uint8Array;
  filename: string;
  sizeKb: string;
  pageCount: number;
}

export interface PdfDownloadSummary {
  filename: string;
  sizeKb: string;
  pageCount: number;
}

export interface ProposalPdfInput {
  service: ServiceTier;
  clientName: string;
  clientCompany: string;
  clientLocation: string;
  customNotes?: string;
  aiTailoredText?: string | null;
  generatedAt?: string;
}

type RgbTuple = [number, number, number];

const COLORS: Record<string, RgbTuple> = {
  obsidian: [9, 9, 11],
  slateDark: [24, 24, 27],
  slateBody: [39, 39, 42],
  slateMuted: [82, 82, 91],
  slateLight: [161, 161, 170],
  border: [228, 228, 231],
  surface: [244, 244, 245],
  surfaceAlt: [250, 250, 250],
  emerald: [5, 150, 105],
  emeraldBright: [16, 185, 129],
  emeraldTint: [236, 253, 245],
  cyan: [8, 145, 178],
  amber: [217, 119, 6],
  danger: [220, 38, 38],
  white: [255, 255, 255],
};

/**
 * Normalizes rich Unicode characters into clean WinAnsi-compatible text so
 * built-in jsPDF Helvetica/Courier fonts render crisply without broken glyphs.
 */
export function normalizePdfText(input: string): string {
  return String(input ?? '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[\u2018\u2019\u2032]/g, "'")
    .replace(/[\u201C\u201D\u2033]/g, '"')
    .replace(/\s*\u2014\s*/g, ' -- ')
    .replace(/\u2013/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u2022/g, '-')
    .replace(/\u00B7/g, '|')
    .replace(/\u2192/g, '->')
    .replace(/\u2190/g, '<-')
    .replace(/\u2264/g, '<=')
    .replace(/\u2265/g, '>=')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x09\x0A\x20-\x7E\xA0-\xFF]/g, '');
}

export function getExecutivePdfFilename(
  exportedAtIso: string = new Date().toISOString()
): string {
  const datePart = exportedAtIso.substring(0, 10).replace(/[^0-9-]/g, '') || 'snapshot';
  return `AusAI_Executive_Report_${datePart}.pdf`;
}

export function getProposalPdfFilename(
  clientCompany: string,
  dateIso: string = new Date().toISOString()
): string {
  const slug = normalizePdfText(clientCompany || 'Client')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
  const datePart = dateIso.substring(0, 10).replace(/[^0-9-]/g, '') || 'draft';
  return `AusAI_Proposal_${slug || 'Client'}_${datePart}.pdf`;
}

interface KpiCardItem {
  label: string;
  value: string;
  detail: string;
  accent?: RgbTuple;
}

class PdfLayoutWriter {
  readonly doc: jsPDF;
  readonly pageWidth = 210;
  readonly pageHeight = 297;
  readonly marginX = 15;
  readonly contentWidth = 180;
  readonly topMargin = 16;
  readonly footerLimitY = 278;
  y = 0;

  constructor(title: string, subject: string) {
    this.doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });
    this.doc.setProperties({
      title: normalizePdfText(title),
      subject: normalizePdfText(subject),
      author: 'AusAI Technical Operations (ausai.tech)',
      creator: 'AusAI & Sailing HQ Rebuild Master Engine',
    });
  }

  ensureSpace(requiredMm: number): void {
    if (this.y + requiredMm > this.footerLimitY) {
      this.doc.addPage();
      this.y = this.topMargin;
    }
  }

  drawMasthead(opts: {
    kicker: string;
    title: string;
    subtitle: string;
    rightLines: string[];
  }): void {
    const headerHeight = 32;
    this.doc.setFillColor(...COLORS.obsidian);
    this.doc.rect(0, 0, this.pageWidth, headerHeight, 'F');

    this.doc.setFillColor(...COLORS.emeraldBright);
    this.doc.rect(0, headerHeight, this.pageWidth, 1.4, 'F');

    this.doc.setFont('courier', 'bold');
    this.doc.setFontSize(8);
    this.doc.setTextColor(...COLORS.emeraldBright);
    this.doc.text(normalizePdfText(opts.kicker).toUpperCase(), this.marginX, 10.5);

    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(15);
    this.doc.setTextColor(...COLORS.white);
    const titleLines: string[] = this.doc.splitTextToSize(normalizePdfText(opts.title), 130);
    this.doc.text(titleLines[0] ?? '', this.marginX, 18.5);

    this.doc.setFont('helvetica', 'normal');
    this.doc.setFontSize(8.5);
    this.doc.setTextColor(212, 212, 216);
    this.doc.text(normalizePdfText(opts.subtitle), this.marginX, 25.5);

    this.doc.setFont('courier', 'normal');
    this.doc.setFontSize(7.5);
    this.doc.setTextColor(161, 161, 170);
    opts.rightLines.forEach((line, idx) => {
      this.doc.text(
        normalizePdfText(line),
        this.pageWidth - this.marginX,
        11 + idx * 4.6,
        { align: 'right' }
      );
    });

    this.y = headerHeight + 8;
  }

  drawSectionHeading(sectionTag: string, title: string): void {
    this.ensureSpace(18);
    this.doc.setFont('courier', 'bold');
    this.doc.setFontSize(7.5);
    this.doc.setTextColor(...COLORS.emerald);
    this.doc.text(normalizePdfText(sectionTag).toUpperCase(), this.marginX, this.y);
    this.y += 4.5;

    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(12);
    this.doc.setTextColor(...COLORS.obsidian);
    this.doc.text(normalizePdfText(title), this.marginX, this.y);
    this.y += 2;

    this.doc.setDrawColor(...COLORS.border);
    this.doc.setLineWidth(0.35);
    this.doc.line(this.marginX, this.y, this.pageWidth - this.marginX, this.y);
    this.y += 5;
  }

  drawSubheading(title: string): void {
    this.ensureSpace(12);
    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(9.5);
    this.doc.setTextColor(...COLORS.slateDark);
    this.doc.text(normalizePdfText(title), this.marginX, this.y);
    this.y += 4.5;
  }

  drawCallout(
    text: string,
    opts?: {
      label?: string;
      accent?: RgbTuple;
      fill?: RgbTuple;
      italic?: boolean;
    }
  ): void {
    const accent = opts?.accent ?? COLORS.emerald;
    const fill = opts?.fill ?? COLORS.emeraldTint;
    const innerWidth = this.contentWidth - 10;

    this.doc.setFont('helvetica', opts?.italic ? 'italic' : 'normal');
    this.doc.setFontSize(9);
    const lines: string[] = this.doc.splitTextToSize(normalizePdfText(text), innerWidth);
    const labelHeight = opts?.label ? 4.5 : 0;
    const boxHeight = Math.max(12, labelHeight + lines.length * 4.3 + 6);

    this.ensureSpace(boxHeight + 3);
    this.doc.setFillColor(...fill);
    this.doc.rect(this.marginX, this.y, this.contentWidth, boxHeight, 'F');
    this.doc.setFillColor(...accent);
    this.doc.rect(this.marginX, this.y, 1.8, boxHeight, 'F');

    let textY = this.y + 4.8;
    if (opts?.label) {
      this.doc.setFont('courier', 'bold');
      this.doc.setFontSize(7.5);
      this.doc.setTextColor(...accent);
      this.doc.text(normalizePdfText(opts.label).toUpperCase(), this.marginX + 5, textY);
      textY += 4.5;
    }

    this.doc.setFont('helvetica', opts?.italic ? 'italic' : 'normal');
    this.doc.setFontSize(9);
    this.doc.setTextColor(...COLORS.slateDark);
    lines.forEach((line) => {
      this.doc.text(line, this.marginX + 5, textY);
      textY += 4.3;
    });

    this.y += boxHeight + 4;
  }

  drawParagraph(
    text: string,
    opts?: {
      fontSize?: number;
      color?: RgbTuple;
      bold?: boolean;
      font?: 'helvetica' | 'courier';
      spacingAfter?: number;
    }
  ): void {
    const fontSize = opts?.fontSize ?? 8.8;
    const lineHeight = fontSize * 0.48;
    const font = opts?.font ?? 'helvetica';
    const style = opts?.bold ? 'bold' : 'normal';
    const color = opts?.color ?? COLORS.slateBody;

    this.doc.setFont(font, style);
    this.doc.setFontSize(fontSize);
    this.doc.setTextColor(...color);

    const lines: string[] = this.doc.splitTextToSize(normalizePdfText(text), this.contentWidth);
    for (const line of lines) {
      this.ensureSpace(lineHeight + 1);
      this.doc.text(line, this.marginX, this.y);
      this.y += lineHeight;
    }
    this.y += opts?.spacingAfter ?? 2.8;
  }

  drawBulletList(
    items: Array<{ lead?: string; text: string; badge?: string }>,
    opts?: { fontSize?: number; bulletChar?: string }
  ): void {
    const fontSize = opts?.fontSize ?? 8.5;
    const lineHeight = fontSize * 0.48;
    const bulletChar = opts?.bulletChar ?? '-';
    const indent = 5;
    const wrapWidth = this.contentWidth - indent;

    for (const item of items) {
      const prefix = item.badge ? `[${item.badge}] ` : '';
      const combined = item.lead ? `${prefix}${item.lead}: ${item.text}` : `${prefix}${item.text}`;

      this.doc.setFont('helvetica', 'normal');
      this.doc.setFontSize(fontSize);
      const lines: string[] = this.doc.splitTextToSize(normalizePdfText(combined), wrapWidth);
      const neededHeight = Math.min(lines.length * lineHeight + 1.5, 22);
      this.ensureSpace(neededHeight);

      this.doc.setFont('courier', 'bold');
      this.doc.setTextColor(...COLORS.emerald);
      this.doc.text(bulletChar, this.marginX + 1, this.y);

      this.doc.setFont('helvetica', 'normal');
      this.doc.setTextColor(...COLORS.slateBody);
      lines.forEach((line, idx) => {
        if (idx > 0) this.ensureSpace(lineHeight + 1);
        this.doc.text(line, this.marginX + indent, this.y);
        this.y += lineHeight;
      });
      this.y += 1.2;
    }
    this.y += 1.5;
  }

  drawKpiGrid(cards: KpiCardItem[]): void {
    const gap = 4;
    const cardWidth = (this.contentWidth - gap) / 2;
    const cardHeight = 20;

    for (let i = 0; i < cards.length; i += 2) {
      this.ensureSpace(cardHeight + 3);
      const row = cards.slice(i, i + 2);

      row.forEach((card, colIdx) => {
        const x = this.marginX + colIdx * (cardWidth + gap);
        const accent = card.accent ?? COLORS.emerald;

        this.doc.setFillColor(...COLORS.surfaceAlt);
        this.doc.setDrawColor(...COLORS.border);
        this.doc.setLineWidth(0.25);
        this.doc.rect(x, this.y, cardWidth, cardHeight, 'FD');

        this.doc.setFillColor(...accent);
        this.doc.rect(x, this.y, 1.3, cardHeight, 'F');

        this.doc.setFont('courier', 'bold');
        this.doc.setFontSize(7);
        this.doc.setTextColor(...COLORS.slateMuted);
        this.doc.text(normalizePdfText(card.label).toUpperCase(), x + 4, this.y + 4.8);

        this.doc.setFont('helvetica', 'bold');
        this.doc.setFontSize(10.2);
        this.doc.setTextColor(...COLORS.obsidian);
        const valText = this.doc.splitTextToSize(normalizePdfText(card.value), cardWidth - 7)[0] ?? '';
        this.doc.text(valText, x + 4, this.y + 10.6);

        this.doc.setFont('helvetica', 'normal');
        this.doc.setFontSize(7.2);
        this.doc.setTextColor(...COLORS.slateMuted);
        const detailLines: string[] = this.doc.splitTextToSize(
          normalizePdfText(card.detail),
          cardWidth - 7
        );
        this.doc.text(detailLines.slice(0, 2), x + 4, this.y + 14.8);
      });

      this.y += cardHeight + 3;
    }
    this.y += 1.5;
  }

  drawTable(headers: string[], rows: string[][], colWidths: number[]): void {
    const paddingX = 2.2;
    const paddingY = 2.0;
    const headerHeight = 7;
    const lineHeight = 3.5;

    const drawHeaderRow = () => {
      this.doc.setFillColor(...COLORS.slateDark);
      this.doc.rect(this.marginX, this.y, this.contentWidth, headerHeight, 'F');
      this.doc.setFont('courier', 'bold');
      this.doc.setFontSize(7.2);
      this.doc.setTextColor(...COLORS.white);

      let cursorX = this.marginX;
      headers.forEach((h, idx) => {
        const w = colWidths[idx];
        const headerText = this.doc.splitTextToSize(normalizePdfText(h), w - paddingX * 2)[0] ?? '';
        this.doc.text(headerText, cursorX + paddingX, this.y + 4.6);
        cursorX += w;
      });
      this.y += headerHeight;
    };

    this.ensureSpace(headerHeight + 10);
    drawHeaderRow();

    rows.forEach((row, rowIdx) => {
      this.doc.setFont('helvetica', 'normal');
      this.doc.setFontSize(7.5);

      const wrappedCells = row.map((cell, idx) =>
        this.doc.splitTextToSize(normalizePdfText(cell), colWidths[idx] - paddingX * 2) as string[]
      );
      const maxLines = Math.max(1, ...wrappedCells.map((lines) => lines.length));
      const rowHeight = maxLines * lineHeight + paddingY * 2;

      if (this.y + rowHeight > this.footerLimitY) {
        this.doc.addPage();
        this.y = this.topMargin;
        drawHeaderRow();
        this.doc.setFont('helvetica', 'normal');
        this.doc.setFontSize(7.5);
      }

      if (rowIdx % 2 === 1) {
        this.doc.setFillColor(...COLORS.surfaceAlt);
        this.doc.rect(this.marginX, this.y, this.contentWidth, rowHeight, 'F');
      }

      this.doc.setDrawColor(...COLORS.border);
      this.doc.setLineWidth(0.2);
      this.doc.line(this.marginX, this.y + rowHeight, this.pageWidth - this.marginX, this.y + rowHeight);

      this.doc.setTextColor(...COLORS.slateBody);
      let cursorX = this.marginX;
      wrappedCells.forEach((lines, idx) => {
        lines.forEach((line, lIdx) => {
          this.doc.text(line, cursorX + paddingX, this.y + paddingY + 2.8 + lIdx * lineHeight);
        });
        cursorX += colWidths[idx];
      });

      this.y += rowHeight;
    });

    this.y += 4.5;
  }

  finalizeFooters(leftLabel: string): void {
    const pageCount = this.doc.getNumberOfPages();
    for (let page = 1; page <= pageCount; page += 1) {
      this.doc.setPage(page);
      this.doc.setDrawColor(...COLORS.border);
      this.doc.setLineWidth(0.25);
      this.doc.line(this.marginX, 284, this.pageWidth - this.marginX, 284);

      this.doc.setFont('courier', 'normal');
      this.doc.setFontSize(7.2);
      this.doc.setTextColor(...COLORS.slateLight);
      this.doc.text(normalizePdfText(leftLabel), this.marginX, 289);
      this.doc.text(
        `Page ${page} of ${pageCount}`,
        this.pageWidth - this.marginX,
        289,
        { align: 'right' }
      );
    }
  }
}

export function buildExecutiveReportPdf(pkg: ExecutiveRoadmapPackage): jsPDF {
  const dateLabel = pkg.exportedAt.substring(0, 10);
  const writer = new PdfLayoutWriter(
    `${pkg.application} -- Executive Report (${dateLabel})`,
    'Executive Dashboard Summary, Live Operational Pulse & Execution Roadmap'
  );

  writer.drawMasthead({
    kicker: 'AusAI Operational & Rebuild Dossier',
    title: 'Executive Overview & Roadmap Report',
    subtitle: `${pkg.location} | ${pkg.website}`,
    rightLines: [
      `Exported: ${dateLabel}`,
      `Schema v${pkg.schemaVersion}`,
      'Client-Side Sovereign PDF',
    ],
  });

  if (pkg.executiveSummary) {
    const exec = pkg.executiveSummary;
    writer.drawSectionHeading('Section 01', 'Executive Summary & Operating Architecture');
    writer.drawCallout(`"${exec.coreMotto}"`, {
      label: 'Strategic Rebuild Thesis',
      italic: true,
    });
    writer.drawParagraph(exec.rebuildThesis);
    writer.drawParagraph(`Primary Objective: ${exec.primaryObjective}`, {
      bold: true,
      color: COLORS.slateDark,
      spacingAfter: 4,
    });

    writer.drawSubheading('3-Phase Operating Milestones');
    writer.drawTable(
      ['Phase', 'Timeframe', 'Milestone & Execution Focus', 'Target / Constraint'],
      exec.operatingPhases.map((p) => [
        p.phase,
        p.timeframe,
        `${p.title}: ${p.summary}`,
        `${p.target} | ${p.constraint}`,
      ]),
      [22, 26, 92, 40]
    );

    writer.drawSubheading('Non-Negotiable Rebuild Directives');
    writer.drawBulletList(
      exec.nonNegotiableDirectives.map((d) => ({
        badge: `#${d.number}`,
        lead: d.title,
        text: d.detail,
      }))
    );

    writer.drawSubheading('$0 Verified Core Technology Baseline');
    writer.drawTable(
      ['Category', 'Tool / Stack', 'Cost', 'Operational Role'],
      exec.freeTechStack.map((s) => [s.category, s.tool, s.cost, s.role]),
      [34, 48, 22, 76]
    );
  }

  if (pkg.liveOperationalPulse) {
    const pulse = pkg.liveOperationalPulse;
    const fin = pulse.financialProjection;
    const timelineLabel =
      fin.result.monthsToBoatTarget === 0
        ? 'Target Funded'
        : fin.result.monthsToBoatTarget !== null
        ? `${fin.result.monthsToBoatTarget} months ETA`
        : 'Surplus required';

    const writeOffDetail =
      fin.annualInstantWriteOffCapexAud > 0
        ? ` | Write-Off saves $${fin.result.instantWriteOffTaxSavingAud.toLocaleString()}`
        : '';

    const surveyAccent =
      pulse.marineSurveyReadiness.verdict === 'VETO'
        ? COLORS.danger
        : pulse.marineSurveyReadiness.verdict === 'READY'
        ? COLORS.emerald
        : COLORS.amber;

    writer.drawSectionHeading('Section 02', 'Live Operational Pulse & Financial Runway');
    writer.drawKpiGrid([
      {
        label: 'Kanban Execution Queue',
        value: `${pulse.kanban.countsByStatus.NOW} NOW / ${pulse.kanban.countsByStatus.DONE} DONE`,
        detail: `${pulse.kanban.total} total (${pulse.kanban.countsByStatus.NEXT} NEXT, ${pulse.kanban.countsByStatus.BLOCKED} BLOCKED, ${pulse.kanban.countsByStatus.SOMEDAY} SOMEDAY)`,
        accent: COLORS.emerald,
      },
      {
        label: 'Sailing HQ Escrow Fund',
        value: `$${pulse.sailingHqEscrow.totalFundAud.toFixed(2)} AUD`,
        detail: `${pulse.sailingHqEscrow.progressPercent}% of $${pulse.sailingHqEscrow.boatTargetAud.toLocaleString()} target ($${pulse.sailingHqEscrow.remainingGapAud.toFixed(0)} gap)`,
        accent: COLORS.amber,
      },
      {
        label: "Today's Survival Actions",
        value: `${pulse.todaySurvivalActions.completedCount} / ${pulse.todaySurvivalActions.totalCount} (${pulse.todaySurvivalActions.completionPercent}%)`,
        detail: `7-Day Sprint Blueprint: ${pulse.sevenDayBlueprint.completedCount}/${pulse.sevenDayBlueprint.totalCount} days done (${pulse.sevenDayBlueprint.completionPercent}%)`,
        accent: COLORS.cyan,
      },
      {
        label: 'Financial Runway (FY 26-27 ATO)',
        value: `$${fin.monthlyRevenueAud.toLocaleString()}/mo gross`,
        detail: `Tax reserve $${fin.result.tax.monthlyTaxReserveAud}/mo | Boat +$${fin.result.boatFundMonthlyAud}/mo | ${timelineLabel}${writeOffDetail}`,
        accent: COLORS.emerald,
      },
      {
        label: 'Marine Survey Scorecard',
        value: `${pulse.marineSurveyReadiness.verdict} (${pulse.marineSurveyReadiness.seaworthinessScore}%)`,
        detail: `${pulse.marineSurveyReadiness.vesselName} | ${pulse.marineSurveyReadiness.passCount} PASS, ${pulse.marineSurveyReadiness.warnCount} WARN, ${pulse.marineSurveyReadiness.failCount} FAIL`,
        accent: surveyAccent,
      },
      {
        label: 'Outbound & C: Storage Triage',
        value: `${pulse.outboundPipeline.sentToday}/${pulse.outboundPipeline.dailyCap} sent | ${pulse.workstationStorage.reclaimedGb}/${pulse.workstationStorage.totalReclaimableGb} GB`,
        detail: `${pulse.outboundPipeline.repliedOrQuoted} replies/quotes, ${pulse.outboundPipeline.wonCount} won | ${pulse.workstationStorage.completedRules}/${pulse.workstationStorage.totalRules} storage steps`,
        accent: COLORS.cyan,
      },
    ]);

    writer.drawSubheading('Active Kanban NOW Queue');
    if (pulse.kanban.nowTasks.length > 0) {
      writer.drawBulletList(
        pulse.kanban.nowTasks.map((t) => ({
          badge: t.category,
          lead: t.title,
          text: `Impact/Urgency ${t.impactUrgencyScore} | ${t.estimatedHours}h | $${t.costAud} AUD`,
        }))
      );
    } else {
      writer.drawParagraph('No active NOW tasks currently queued.');
    }

    if (pulse.kanban.blockedTasks.length > 0) {
      writer.drawSubheading('Blocked Tasks Requiring Clearance');
      writer.drawBulletList(
        pulse.kanban.blockedTasks.map((t) => ({
          badge: t.category,
          lead: t.title,
          text: t.blockedReason || 'Blocked awaiting external dependency',
        }))
      );
    }

    writer.drawSubheading('Sailing HQ Escrow Ledger (Recent Entries)');
    const ledgerRows =
      pulse.sailingHqEscrow.recentEntries.length > 0
        ? pulse.sailingHqEscrow.recentEntries.map((e) => [
            e.date,
            e.category.replace(/_/g, ' '),
            e.description,
            `+$${e.amountAud.toFixed(2)}`,
            `$${e.runningTotalAud.toFixed(2)}`,
          ])
        : [['-', '-', 'No ledger entries recorded', '$0.00', '$0.00']];
    writer.drawTable(
      ['Date', 'Category', 'Description', 'Inflow', 'Running'],
      ledgerRows,
      [23, 38, 75, 22, 22]
    );
  }

  if (pkg.executionRoadmap) {
    const rm = pkg.executionRoadmap;
    writer.drawSectionHeading('Section 03', 'Execution Roadmap & Reinvestment Ladder');

    writer.drawSubheading('Today: The 5 Survival & Cash Triggers');
    writer.drawBulletList(
      rm.todayActions.map((a) => ({
        badge: a.completed ? 'DONE' : 'TODO',
        lead: `${a.time} — ${a.action} (${a.tool})`,
        text: a.detail,
      }))
    );

    writer.drawSubheading('7-Day Action Blueprint');
    writer.drawTable(
      ['Day', 'Status', 'Focus & Exact Task', 'Success Condition', 'Capex'],
      rm.sevenDayPlan.map((d) => [
        `Day ${d.day}`,
        d.completed ? 'DONE' : 'OPEN',
        `${d.title}: ${d.exactTask}`,
        d.successCondition,
        `$${d.cashRequiredAud}`,
      ]),
      [15, 16, 75, 58, 16]
    );

    writer.drawSubheading('Revenue Reinvestment Ladder ($10 to $10,000 AUD)');
    writer.drawTable(
      ['Milestone', 'Core Offer', 'Margin', 'Customer & Channel', 'Reinvestment Split'],
      rm.revenueLadder.map((step) => [
        step.milestone,
        step.exactOffer,
        `${step.grossMarginPercent}%`,
        `${step.customerProfile} (${step.acquisitionChannel})`,
        step.reinvestmentSplit,
      ]),
      [26, 44, 15, 55, 40]
    );

    writer.drawSubheading('Macro Horizons (30-Day / 90-Day / 12-Month)');
    for (const h of rm.macroHorizons) {
      writer.drawParagraph(`${h.horizon}: ${h.title}`, {
        bold: true,
        color: COLORS.slateDark,
        spacingAfter: 1.4,
      });
      writer.drawBulletList(h.outcomes.map((o) => ({ text: o })));
    }
  }

  writer.finalizeFooters(
    `AusAI Operational Engine | ${pkg.location} | Offline Executive Review (${dateLabel})`
  );

  return writer.doc;
}

export function generateExecutiveReportPdf(pkg: ExecutiveRoadmapPackage): PdfBuildResult {
  const doc = buildExecutiveReportPdf(pkg);
  const arrayBuffer = doc.output('arraybuffer');
  const bytes = new Uint8Array(arrayBuffer);
  const filename = getExecutivePdfFilename(pkg.exportedAt);
  return {
    bytes,
    filename,
    sizeKb: (bytes.byteLength / 1024).toFixed(1),
    pageCount: doc.getNumberOfPages(),
  };
}

export function downloadExecutiveReportPdf(pkg: ExecutiveRoadmapPackage): PdfDownloadSummary {
  const result = generateExecutiveReportPdf(pkg);
  triggerBinaryDownload(result.bytes, result.filename, 'application/pdf');
  return {
    filename: result.filename,
    sizeKb: result.sizeKb,
    pageCount: result.pageCount,
  };
}

export function buildProposalPdf(input: ProposalPdfInput): jsPDF {
  const dateLabel = (input.generatedAt ?? new Date().toISOString()).substring(0, 10);
  const clientName = input.clientName.trim() || 'Client';
  const clientCompany = input.clientCompany.trim() || 'Client Business';
  const clientLocation = input.clientLocation.trim() || 'Queensland, Australia';
  const customNotes = (input.customNotes ?? '').trim();
  const priceLabel =
    typeof input.service.priceAud === 'number'
      ? `$${input.service.priceAud.toLocaleString()} AUD`
      : input.service.priceAud;

  const writer = new PdfLayoutWriter(
    `AusAI Proposal -- ${input.service.name} for ${clientCompany}`,
    `Fixed-Scope Technical Proposal prepared for ${clientCompany}`
  );

  writer.drawMasthead({
    kicker: 'AusAI Technical Operations | Client Proposal',
    title: input.service.name,
    subtitle: `Prepared for ${clientCompany} (${clientLocation})`,
    rightLines: [
      `Date: ${dateLabel}`,
      `Tier: ${input.service.tier}`,
      'ausai.tech | Brisbane QLD',
    ],
  });

  writer.drawKpiGrid([
    {
      label: 'Prepared For',
      value: clientCompany,
      detail: `Attn: ${clientName} | ${clientLocation}`,
      accent: COLORS.slateDark,
    },
    {
      label: 'Fixed Investment',
      value: priceLabel,
      detail: `Delivery: ${input.service.turnaround} | No hidden recurring fees`,
      accent: COLORS.emerald,
    },
  ]);

  if (input.aiTailoredText && input.aiTailoredText.trim().length > 0) {
    writer.drawSectionHeading('Tailored Proposal', 'Client-Specific Engagement Scope');
    const paragraphs = input.aiTailoredText
      .trim()
      .split(/\n{2,}/)
      .map((block) => block.trim())
      .filter(Boolean);

    for (const block of paragraphs) {
      const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
      const isBulletGroup = lines.every((l) => /^[-*•]\s+/.test(l));
      if (isBulletGroup) {
        writer.drawBulletList(
          lines.map((l) => ({ text: l.replace(/^[-*•]\s+/, '') }))
        );
      } else {
        writer.drawParagraph(lines.join('\n'));
      }
    }
  } else {
    writer.drawSectionHeading('Proposal Overview', `Practical Systems Delivery for ${clientCompany}`);
    writer.drawParagraph(
      `Hi ${clientName}, thanks for discussing your current workflow challenges at ${clientCompany}. As an Australian IT specialist with 25+ years of practical systems and automation experience, AusAI focuses on solving real operational bottlenecks without expensive software bloat or unnecessary subscriptions.`
    );

    writer.drawSubheading('Operational Problem Addressed');
    writer.drawCallout(input.service.problemSolved, {
      label: 'Target Bottleneck',
      accent: COLORS.cyan,
      fill: COLORS.surfaceAlt,
    });

    writer.drawSubheading('Core Deliverables Included');
    writer.drawBulletList(input.service.deliverables.map((d) => ({ text: d })));

    if (customNotes) {
      writer.drawSubheading('Client Focus & Discovery Call Notes');
      writer.drawCallout(customNotes, {
        label: 'Tailored Context',
        accent: COLORS.amber,
        fill: COLORS.surfaceAlt,
      });
    }

    writer.drawSubheading('Tools & Sovereign Architecture');
    writer.drawParagraph(input.service.toolsUsed.join(' | '), {
      font: 'courier',
      fontSize: 8.2,
      color: COLORS.slateDark,
      spacingAfter: 4,
    });
  }

  writer.drawSectionHeading('Governance & Acceptance', 'Data Privacy, Payment & Commencement');
  writer.drawParagraph(
    'Data Privacy & Sovereignty: All customer data remains strictly your own. AusAI aligns with the Australian Privacy Principles (APPs) and December 2026 automated decision-making transparency standards -- zero sensitive client or business records are used to train public commercial AI models.'
  );

  writer.drawCallout(
    `Work commences immediately upon email or written confirmation ("APPROVED"). Payment is handled via standard Australian Direct Deposit or PayID upon completion and verification.\nPayID: pay@ausai.tech (BSB & Account provided on Australian tax invoice) | ABN: Registered Australian Business`,
    {
      label: 'Payment & Next Step',
      accent: COLORS.emerald,
      fill: COLORS.emeraldTint,
    }
  );

  writer.finalizeFooters(
    `AusAI Technical Operations | ausai.tech | Proposal for ${clientCompany} (${dateLabel})`
  );

  return writer.doc;
}

export function generateProposalPdf(input: ProposalPdfInput): PdfBuildResult {
  const doc = buildProposalPdf(input);
  const arrayBuffer = doc.output('arraybuffer');
  const bytes = new Uint8Array(arrayBuffer);
  const filename = getProposalPdfFilename(input.clientCompany, input.generatedAt);
  return {
    bytes,
    filename,
    sizeKb: (bytes.byteLength / 1024).toFixed(1),
    pageCount: doc.getNumberOfPages(),
  };
}

export function downloadProposalPdf(input: ProposalPdfInput): PdfDownloadSummary {
  const result = generateProposalPdf(input);
  triggerBinaryDownload(result.bytes, result.filename, 'application/pdf');
  return {
    filename: result.filename,
    sizeKb: result.sizeKb,
    pageCount: result.pageCount,
  };
}

export interface MarineSurveyPdfInput {
  vesselName: string;
  stages: Array<{
    id: string;
    stageNumber: number;
    stageName: string;
    component: string;
    criticality: string;
    failRisk: string;
  }>;
  inspections: Record<string, 'PASS' | 'WARN' | 'FAIL' | 'UNCHECKED'>;
  summary: {
    verdict: 'VETO' | 'READY' | 'CAUTION';
    seaworthinessScore: number;
    passCount: number;
    warnCount: number;
    failCount: number;
    blockersFailed: Array<{ component: string }>;
  };
  generatedAt?: string;
}

export function getMarineSurveyPdfFilename(
  vesselName: string,
  dateIso: string = new Date().toISOString()
): string {
  const slug = normalizePdfText(vesselName || 'Vessel')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 36);
  const datePart = dateIso.substring(0, 10).replace(/[^0-9-]/g, '') || 'survey';
  return `AusAI_Marine_Survey_${slug || 'Vessel'}_${datePart}.pdf`;
}

export function buildMarineSurveyPdf(input: MarineSurveyPdfInput): jsPDF {
  const dateLabel = (input.generatedAt ?? new Date().toISOString()).substring(0, 10);
  const vesselName = input.vesselName.trim() || 'Vessel Prospect';
  const verdictAccent =
    input.summary.verdict === 'VETO'
      ? COLORS.danger
      : input.summary.verdict === 'READY'
      ? COLORS.emerald
      : COLORS.amber;

  const writer = new PdfLayoutWriter(
    `AusAI Marine Survey Scorecard -- ${vesselName} (${dateLabel})`,
    'Pre-Purchase Structural Marine Survey & MSQ Moreton Bay Safety Compliance'
  );

  writer.drawMasthead({
    kicker: 'AusAI Sailing HQ | Pre-Purchase Marine Survey',
    title: 'Vessel Inspection & Seaworthiness Scorecard',
    subtitle: `${vesselName} | Moreton Bay, QLD`,
    rightLines: [
      `Date: ${dateLabel}`,
      `Verdict: ${input.summary.verdict}`,
      `Score: ${input.summary.seaworthinessScore}%`,
    ],
  });

  writer.drawKpiGrid([
    {
      label: 'Survey Verdict',
      value: `${input.summary.verdict} (${input.summary.seaworthinessScore}%)`,
      detail: `${input.summary.passCount} PASS | ${input.summary.warnCount} WARN | ${input.summary.failCount} FAIL`,
      accent: verdictAccent,
    },
    {
      label: 'Structural Blockers',
      value:
        input.summary.blockersFailed.length > 0
          ? `${input.summary.blockersFailed.length} BLOCKER FAILED`
          : '0 Blockers Failed',
      detail:
        input.summary.blockersFailed.length > 0
          ? input.summary.blockersFailed.map((b) => b.component).join(', ')
          : 'No mandatory walk-away hull/keel/rigging defects flagged',
      accent: input.summary.blockersFailed.length > 0 ? COLORS.danger : COLORS.emerald,
    },
  ]);

  if (input.summary.blockersFailed.length > 0) {
    writer.drawCallout(
      `CRITICAL VETO TRIGGERED: Do NOT acquire this vessel without independent marine surveyor clearance and renegotiated price. Failed blocker(s): ${input.summary.blockersFailed.map((b) => b.component).join(', ')}.`,
      {
        label: 'Mandatory Walk-Away Gate',
        accent: COLORS.danger,
        fill: [254, 242, 242],
      }
    );
  }

  writer.drawSectionHeading('Inspection Matrix', '8-Stage Physical Hull, Rigging & Systems Check');
  writer.drawTable(
    ['Stage', 'Status', 'Level', 'Component', 'Risk If Failed'],
    input.stages.map((s) => [
      `${s.stageNumber}. ${s.stageName}`,
      input.inspections[s.id] || 'UNCHECKED',
      s.criticality,
      s.component,
      s.failRisk,
    ]),
    [34, 19, 17, 42, 68]
  );

  writer.drawSectionHeading('QLD Compliance', 'MSQ Moreton Bay Compulsory Safety Equipment (2026)');
  writer.drawBulletList([
    {
      badge: 'SMOOTH',
      lead: 'Smooth Waters (<0.5nm / Brisbane River)',
      text: 'V-Sheet, Level 100+ lifejackets, fire extinguisher (if powered), night torch (flares optional).',
    },
    {
      badge: 'PARTIAL',
      lead: 'Partially Smooth Waters (Open Moreton Bay)',
      text: 'Compulsory 2 red hand-held flares + 2 orange smoke flares (3-yr expiry), Level 100+ PFDs, V-Sheet, fire extinguisher.',
    },
    {
      badge: 'OFFSHORE',
      lead: 'Beyond 2nm from Land / Offshore',
      text: 'Compulsory AMSA-registered 406MHz digital EPIRB (PLB only permitted on vessels under 6m).',
    },
  ]);

  writer.finalizeFooters(
    `AusAI Sailing HQ | Pre-Purchase Marine Survey: ${vesselName} (${dateLabel})`
  );
  return writer.doc;
}

export function generateMarineSurveyPdf(input: MarineSurveyPdfInput): PdfBuildResult {
  const doc = buildMarineSurveyPdf(input);
  const bytes = new Uint8Array(doc.output('arraybuffer'));
  const filename = getMarineSurveyPdfFilename(input.vesselName, input.generatedAt);
  return {
    bytes,
    filename,
    sizeKb: (bytes.byteLength / 1024).toFixed(1),
    pageCount: doc.getNumberOfPages(),
  };
}

export function downloadMarineSurveyPdf(input: MarineSurveyPdfInput): PdfDownloadSummary {
  const result = generateMarineSurveyPdf(input);
  triggerBinaryDownload(result.bytes, result.filename, 'application/pdf');
  return {
    filename: result.filename,
    sizeKb: result.sizeKb,
    pageCount: result.pageCount,
  };
}

export interface VesselCostPdfInput {
  boatName: string;
  askingPrice: number;
  hauloutCost: number;
  antifoulCost: number;
  seacocksCost: number;
  riggingCost: number;
  safetyGearCost: number;
  qRegoInsurance: number;
  monthlyStorage: number;
  escrowTotalAud: number;
  initialUpfrontFloatCost: number;
  recommendedReserveTarget: number;
  totalYearOneCost: number;
  escrowGapToFloat: number;
  escrowGapToSafeReserve: number;
  generatedAt?: string;
}

export function getVesselCostPdfFilename(
  boatName: string,
  dateIso: string = new Date().toISOString()
): string {
  const slug = normalizePdfText(boatName || 'Vessel')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 36);
  const datePart = dateIso.substring(0, 10).replace(/[^0-9-]/g, '') || 'cost';
  return `AusAI_Vessel_Cost_${slug || 'Vessel'}_${datePart}.pdf`;
}

export function buildVesselCostPdf(input: VesselCostPdfInput): jsPDF {
  const dateLabel = (input.generatedAt ?? new Date().toISOString()).substring(0, 10);
  const boatName = input.boatName.trim() || 'Vessel Prospect';

  const writer = new PdfLayoutWriter(
    `AusAI Sailing HQ -- Vessel True-Cost Report (${boatName})`,
    'Moreton Bay True Cost to Float, Mandatory Refit & Live Escrow Sync'
  );

  writer.drawMasthead({
    kicker: 'AusAI Sailing HQ | Maritime Asset Evaluation',
    title: 'Vessel True-Cost & Escrow Gap Report',
    subtitle: `${boatName} | Maritime Safety Queensland (MSQ 2026-27)`,
    rightLines: [
      `Date: ${dateLabel}`,
      `Upfront: $${input.initialUpfrontFloatCost.toLocaleString()} AUD`,
      `20% Safe: $${input.recommendedReserveTarget.toLocaleString()} AUD`,
    ],
  });

  writer.drawKpiGrid([
    {
      label: 'Total Upfront Capital to Float',
      value: `$${input.initialUpfrontFloatCost.toLocaleString()} AUD`,
      detail: `Asking $${input.askingPrice.toLocaleString()} + mandatory slipway/refit/safety`,
      accent: COLORS.cyan,
    },
    {
      label: 'Recommended 20% Safety Reserve',
      value: `$${input.recommendedReserveTarget.toLocaleString()} AUD`,
      detail: `Protects against hidden keel, engine, or rigging surprises`,
      accent: COLORS.amber,
    },
    {
      label: 'Synced Sailing HQ Escrow',
      value: `$${input.escrowTotalAud.toFixed(2)} AUD`,
      detail: `Gap to Float: $${Math.round(input.escrowGapToFloat).toLocaleString()} | Gap to 20% Reserve: $${Math.round(input.escrowGapToSafeReserve).toLocaleString()}`,
      accent: COLORS.emerald,
    },
    {
      label: 'Year-1 Total Outlay',
      value: `$${input.totalYearOneCost.toLocaleString()} AUD`,
      detail: `Includes $${input.monthlyStorage.toLocaleString()}/mo mooring/storage ($${(input.monthlyStorage * 12).toLocaleString()}/yr)`,
      accent: COLORS.slateDark,
    },
  ]);

  writer.drawSectionHeading('Capital Breakdown', 'Acquisition & Mandatory Slipway Refit Schedule');
  writer.drawTable(
    ['Line Item', 'Estimate (AUD)'],
    [
      ['Nominal Asking Price', `$${input.askingPrice.toLocaleString()}`],
      ['Slipway Haulout & Pressure Wash', `$${input.hauloutCost.toLocaleString()}`],
      ['Antifouling Paint & Sacrificial Anodes', `$${input.antifoulCost.toLocaleString()}`],
      ['Through-Hull Seacocks & Fittings', `$${input.seacocksCost.toLocaleString()}`],
      ['Standing Rigging Inspection / Renewal', `$${input.riggingCost.toLocaleString()}`],
      ['MSQ Mandatory Safety Gear', `$${input.safetyGearCost.toLocaleString()}`],
      ['MSQ 2026-27 Rego + 3rd-Party Marine Liability', `$${input.qRegoInsurance.toLocaleString()}`],
      ['TOTAL UPFRONT CAPITAL TO FLOAT', `$${input.initialUpfrontFloatCost.toLocaleString()}`],
      ['RECOMMENDED 20% SAFETY RESERVE TARGET', `$${input.recommendedReserveTarget.toLocaleString()}`],
      ['Annual Mooring / Storage (12 months)', `$${(input.monthlyStorage * 12).toLocaleString()}`],
      ['YEAR-1 TOTAL OUTLAY', `$${input.totalYearOneCost.toLocaleString()}`],
    ],
    [136, 44]
  );

  writer.drawCallout(
    'MSQ 2026-27 6.01-10.00m registration is $427.95/yr standard ($227.25/yr eligible concession); digital rego with mandatory 150mm hull characters. QLD Recreational Marine Driver Licence (RMDL, required >4.5kW / >6hp) is $132.40 AUD one-time for life + ~$300-$500 private BoatSafe course. State MSQ buoy mooring authorities average ~$133.57/m/yr (~$100/mo for 9m) vs ~$571/mo for Scarborough marina wet berths.',
    {
      label: 'Queensland Regulatory & Mooring Notes (Verified Dec 2026)',
      accent: COLORS.cyan,
      fill: COLORS.surfaceAlt,
    }
  );

  writer.finalizeFooters(
    `AusAI Sailing HQ | Vessel True-Cost Report: ${boatName} (${dateLabel})`
  );
  return writer.doc;
}

export function generateVesselCostPdf(input: VesselCostPdfInput): PdfBuildResult {
  const doc = buildVesselCostPdf(input);
  const bytes = new Uint8Array(doc.output('arraybuffer'));
  const filename = getVesselCostPdfFilename(input.boatName, input.generatedAt);
  return {
    bytes,
    filename,
    sizeKb: (bytes.byteLength / 1024).toFixed(1),
    pageCount: doc.getNumberOfPages(),
  };
}

export function downloadVesselCostPdf(input: VesselCostPdfInput): PdfDownloadSummary {
  const result = generateVesselCostPdf(input);
  triggerBinaryDownload(result.bytes, result.filename, 'application/pdf');
  return {
    filename: result.filename,
    sizeKb: result.sizeKb,
    pageCount: result.pageCount,
  };
}

export interface SolarSpecPdfInput {
  useNativeDcDc: boolean;
  solarWatts: number;
  sunHours: number;
  batteryAh: number;
  voltage: number;
  recommendedMpptAmps: number;
  loads: Array<{ name: string; watts: number; hoursOrDuty: string; dailyWh: number }>;
  totalDailyConsumptionWh: number;
  totalDailyAh: number;
  inverterOverheadWh: number;
  totalSolarGenerationWh: number;
  netDailyBalanceWh: number;
  usableBatteryWh: number;
  autonomyDays: number | null;
  generatedAt?: string;
}

export function getSolarSpecPdfFilename(
  dateIso: string = new Date().toISOString()
): string {
  const datePart = dateIso.substring(0, 10).replace(/[^0-9-]/g, '') || 'spec';
  return `AusAI_Solar_Power_Spec_${datePart}.pdf`;
}

export function buildSolarSpecPdf(input: SolarSpecPdfInput): jsPDF {
  const dateLabel = (input.generatedAt ?? new Date().toISOString()).substring(0, 10);
  const netPrefix = input.netDailyBalanceWh >= 0 ? '+' : '';
  const autonomyLabel =
    input.autonomyDays === null ? 'Standby' : `${input.autonomyDays.toFixed(1)} days`;

  const writer = new PdfLayoutWriter(
    `AusAI Sailing HQ -- Off-Grid Solar & LiFePO4 Spec (${dateLabel})`,
    'Moreton Bay Off-Grid Solar Array, MPPT Sizing & LiFePO4 Autonomy Specification'
  );

  writer.drawMasthead({
    kicker: 'AusAI Sailing HQ | Off-Grid Marine Energy',
    title: 'Solar & LiFePO4 Power Architecture Spec',
    subtitle: `${input.voltage}V LiFePO4 Bus | ${input.useNativeDcDc ? 'Native 12V DC-DC Priority' : '240V AC Inverter Active'}`,
    rightLines: [
      `Date: ${dateLabel}`,
      `Array: ${input.solarWatts}W (${input.sunHours.toFixed(1)}h sun)`,
      `MPPT: ${input.recommendedMpptAmps}A Recommended`,
    ],
  });

  writer.drawKpiGrid([
    {
      label: 'Daily Energy Consumption',
      value: `${Math.round(input.totalDailyConsumptionWh)} Wh/day`,
      detail: `${input.totalDailyAh.toFixed(1)} Ah @ ${input.voltage}V (+${input.inverterOverheadWh} Wh conversion loss)`,
      accent: COLORS.slateDark,
    },
    {
      label: 'MPPT Solar Harvest (85%)',
      value: `${Math.round(input.totalSolarGenerationWh)} Wh/day`,
      detail: `${input.solarWatts}W array x ${input.sunHours.toFixed(1)}h peak Moreton Bay sun`,
      accent: COLORS.amber,
    },
    {
      label: 'Net Daily Energy Balance',
      value: `${netPrefix}${Math.round(input.netDailyBalanceWh)} Wh/day`,
      detail:
        input.netDailyBalanceWh >= 0
          ? 'Positive surplus -- sustains off-grid operation'
          : 'Daily deficit -- expand panels or trim RTX/AC runtime',
      accent: input.netDailyBalanceWh >= 0 ? COLORS.emerald : COLORS.danger,
    },
    {
      label: 'Battery & No-Sun Autonomy',
      value: `${autonomyLabel} (${Math.round(input.usableBatteryWh)} Wh)`,
      detail: `${input.batteryAh}Ah @ ${input.voltage}V LiFePO4 (85% usable DoD) | MPPT >= ${input.recommendedMpptAmps}A`,
      accent: COLORS.cyan,
    },
  ]);

  writer.drawSectionHeading('Load Schedule', 'Daily Marine Computing & Cabin Electrical Loads');
  writer.drawTable(
    ['Subsystem / Load', 'Draw (W)', 'Runtime / Duty', 'Daily Energy (Wh)'],
    [
      ...input.loads.map((l) => [
        l.name,
        `${l.watts}W`,
        l.hoursOrDuty,
        `${Math.round(l.dailyWh)} Wh`,
      ]),
      [
        input.useNativeDcDc
          ? 'Inverter Overhead (RTX GPU Only @ 12%)'
          : '240V AC Inverter Loss (14% + Idle)',
        '-',
        input.useNativeDcDc ? 'DC-DC Priority' : 'AC Inverter Active',
        `${Math.round(input.inverterOverheadWh)} Wh`,
      ],
      [
        'TOTAL DAILY CONSUMPTION',
        '-',
        `${input.totalDailyAh.toFixed(1)} Ah @ ${input.voltage}V`,
        `${Math.round(input.totalDailyConsumptionWh)} Wh`,
      ],
    ],
    [76, 26, 44, 34]
  );

  writer.drawCallout(
    `Recommended MPPT Charge Controller: ${input.recommendedMpptAmps}A 12V/24V (sized with 25% safety margin above ${input.solarWatts}W / ${input.voltage}V). For Starlink Mini Australia (Roam 100GB $85/mo; 16-25W steady, ~60W boot spike), wire a native 12V->20V 100W (5A) USB-C PD boost regulator to avoid continuous 240V inverter idle drain.`,
    {
      label: 'Engineering & Wiring Recommendations',
      accent: COLORS.emerald,
      fill: COLORS.emeraldTint,
    }
  );

  writer.finalizeFooters(
    `AusAI Sailing HQ | Off-Grid Solar & LiFePO4 Specification (${dateLabel})`
  );
  return writer.doc;
}

export function generateSolarSpecPdf(input: SolarSpecPdfInput): PdfBuildResult {
  const doc = buildSolarSpecPdf(input);
  const bytes = new Uint8Array(doc.output('arraybuffer'));
  const filename = getSolarSpecPdfFilename(input.generatedAt);
  return {
    bytes,
    filename,
    sizeKb: (bytes.byteLength / 1024).toFixed(1),
    pageCount: doc.getNumberOfPages(),
  };
}

export function downloadSolarSpecPdf(input: SolarSpecPdfInput): PdfDownloadSummary {
  const result = generateSolarSpecPdf(input);
  triggerBinaryDownload(result.bytes, result.filename, 'application/pdf');
  return {
    filename: result.filename,
    sizeKb: result.sizeKb,
    pageCount: result.pageCount,
  };
}

export function triggerBinaryDownload(
  bytes: Uint8Array,
  filename: string,
  mimeType: string
): void {
  const safeBuffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(safeBuffer).set(bytes);
  const blob = new Blob([safeBuffer], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
