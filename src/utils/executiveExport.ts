import {
  EXECUTIVE_SUMMARY,
  FREE_TECH_STACK,
  MACRO_HORIZONS,
  MARINE_SURVEY_STAGES,
  OPERATING_PHASES,
  REBUILD_DIRECTIVES,
  REVENUE_LADDER,
  SEVEN_DAY_PLAN,
  STORAGE_CLEANUP_RULES,
  TODAY_SURVIVAL_ACTIONS,
  type MacroHorizon,
  type OperatingPhaseSummary,
  type RebuildDirective,
  type TodaySurvivalAction,
} from '../data/masterRebuildData';
import type {
  DayPlan,
  KanbanTask,
  OutreachLogEntry,
  RevenueLadderStep,
  SailingFundEntry,
} from '../types';
import {
  calculateFinancialProjection,
  calculateMarineSurveySummary,
  recalculateSailingLedger,
  type FinancialSimulationResult,
  type InspectionStatus,
} from './ausaiCalculators';

export type ExecutiveExportFormat = 'markdown' | 'json';

export interface ExecutiveExportOptions {
  includeExecutiveSummary: boolean;
  includeLiveMetrics: boolean;
  includeExecutionRoadmap: boolean;
}

export const DEFAULT_EXPORT_OPTIONS: ExecutiveExportOptions = {
  includeExecutiveSummary: true,
  includeLiveMetrics: true,
  includeExecutionRoadmap: true,
};

export interface ExecutiveExportInput {
  kanbanTasks: KanbanTask[];
  todayCompleted: Record<string, boolean>;
  sevenDayCompleted?: Record<string, boolean>;
  sailingLedger: SailingFundEntry[];
  boatTargetAud: number;
  storageCompletedRules: Record<string, boolean>;
  financialConfig?: {
    monthlyRevenue: number;
    livingCosts: number;
    hostingAndTools: number;
    boatFundPercent: number;
    annualInstantWriteOffCapex?: number;
  };
  marineSurveyVessel?: string;
  marineSurveyInspections?: Record<string, InspectionStatus>;
  outreachLog?: OutreachLogEntry[];
  exportedAt?: string;
}

export interface ExecutiveRoadmapPackage {
  schemaVersion: 1;
  packageType: 'ausai-executive-roadmap-review';
  exportedAt: string;
  application: string;
  location: string;
  website: string;
  includedSections: ExecutiveExportOptions;
  executiveSummary?: {
    coreMotto: string;
    rebuildThesis: string;
    primaryObjective: string;
    operatingPhases: OperatingPhaseSummary[];
    nonNegotiableDirectives: RebuildDirective[];
    freeTechStack: typeof FREE_TECH_STACK;
  };
  liveOperationalPulse?: {
    kanban: {
      total: number;
      countsByStatus: Record<KanbanTask['status'], number>;
      nowTasks: Pick<KanbanTask, 'id' | 'title' | 'category' | 'estimatedHours' | 'costAud' | 'impactUrgencyScore'>[];
      blockedTasks: Pick<KanbanTask, 'id' | 'title' | 'category' | 'blockedReason'>[];
    };
    todaySurvivalActions: {
      completedCount: number;
      totalCount: number;
      completionPercent: number;
    };
    sevenDayBlueprint: {
      completedCount: number;
      totalCount: number;
      completionPercent: number;
    };
    sailingHqEscrow: {
      totalFundAud: number;
      cashTotalAud: number;
      physicalGearTotalAud: number;
      boatTargetAud: number;
      progressPercent: number;
      remainingGapAud: number;
      entryCount: number;
      recentEntries: SailingFundEntry[];
    };
    workstationStorage: {
      reclaimedGb: number;
      totalReclaimableGb: number;
      completedRules: number;
      totalRules: number;
    };
    financialProjection: {
      monthlyRevenueAud: number;
      monthlyLivingCostsAud: number;
      monthlyBusinessOpsAud: number;
      boatFundPercent: number;
      annualInstantWriteOffCapexAud: number;
      result: FinancialSimulationResult;
    };
    marineSurveyReadiness: {
      vesselName: string;
      verdict: 'VETO' | 'READY' | 'CAUTION';
      seaworthinessScore: number;
      passCount: number;
      warnCount: number;
      failCount: number;
      blockersFailed: string[];
    };
    outboundPipeline: {
      totalLogged: number;
      sentToday: number;
      dailyCap: number;
      repliedOrQuoted: number;
      wonCount: number;
    };
  };
  executionRoadmap?: {
    todayActions: (TodaySurvivalAction & { completed: boolean })[];
    sevenDayPlan: (DayPlan & { completed: boolean })[];
    revenueLadder: RevenueLadderStep[];
    macroHorizons: MacroHorizon[];
  };
}

export function buildExecutiveRoadmapPackage(
  input: ExecutiveExportInput,
  options: ExecutiveExportOptions = DEFAULT_EXPORT_OPTIONS
): ExecutiveRoadmapPackage {
  const exportedAt = input.exportedAt ?? new Date().toISOString();
  const safeBoatTarget = Math.max(1, Number.isFinite(input.boatTargetAud) ? input.boatTargetAud : 9200);
  const ledgerSummary = recalculateSailingLedger(input.sailingLedger, safeBoatTarget);

  const todayActionsWithStatus = TODAY_SURVIVAL_ACTIONS.map((item) => ({
    ...item,
    completed: Boolean(input.todayCompleted[item.id]),
  }));
  const todayCompletedCount = todayActionsWithStatus.filter((a) => a.completed).length;

  const sevenDayMap = input.sevenDayCompleted ?? {};
  const sevenDayPlanWithStatus = SEVEN_DAY_PLAN.map((dayItem) => ({
    ...dayItem,
    completed: Boolean(sevenDayMap[`day-${dayItem.day}`]),
  }));
  const sevenDayCompletedCount = sevenDayPlanWithStatus.filter((d) => d.completed).length;

  const countsByStatus: Record<KanbanTask['status'], number> = {
    NOW: 0,
    NEXT: 0,
    WAITING: 0,
    BLOCKED: 0,
    LATER: 0,
    SOMEDAY: 0,
    DONE: 0,
  };
  for (const task of input.kanbanTasks) {
    if (task.status in countsByStatus) {
      countsByStatus[task.status] += 1;
    }
  }

  const totalReclaimableGb = Number(
    STORAGE_CLEANUP_RULES.reduce((acc, r) => acc + r.reclaimedGbEstimate, 0).toFixed(1)
  );
  const reclaimedGb = Number(
    STORAGE_CLEANUP_RULES.reduce(
      (acc, r) => acc + (input.storageCompletedRules[r.id] ? r.reclaimedGbEstimate : 0),
      0
    ).toFixed(1)
  );
  const completedStorageCount = STORAGE_CLEANUP_RULES.filter((r) =>
    Boolean(input.storageCompletedRules[r.id])
  ).length;

  const finCfg = {
    monthlyRevenue: input.financialConfig?.monthlyRevenue ?? 3200,
    livingCosts: input.financialConfig?.livingCosts ?? 1350,
    hostingAndTools: input.financialConfig?.hostingAndTools ?? 65,
    boatFundPercent: input.financialConfig?.boatFundPercent ?? 35,
    annualInstantWriteOffCapexAud: input.financialConfig?.annualInstantWriteOffCapex ?? 0,
  };

  const financialResult = calculateFinancialProjection({
    ...finCfg,
    currentEscrowAud: ledgerSummary.totalFundAud,
    boatTargetAud: safeBoatTarget,
  });

  const surveySummary = calculateMarineSurveySummary(
    MARINE_SURVEY_STAGES,
    input.marineSurveyInspections ?? {
      'surv-01': 'PASS',
      'surv-02': 'PASS',
      'surv-03': 'WARN',
      'surv-04': 'WARN',
      'surv-05': 'PASS',
      'surv-06': 'PASS',
      'surv-07': 'PASS',
      'surv-08': 'WARN',
    }
  );
  const surveyVesselName =
    input.marineSurveyVessel?.trim() || 'Compass 28 Prospect (Scarborough Hardstand)';

  const outreachEntries = input.outreachLog ?? [];
  const todayIso = exportedAt.substring(0, 10);
  const sentToday = outreachEntries.filter((e) => e.date === todayIso).length;
  const repliedOrQuoted = outreachEntries.filter(
    (e) => e.status === 'REPLIED' || e.status === 'QUOTED'
  ).length;
  const wonCount = outreachEntries.filter((e) => e.status === 'WON').length;

  const pkg: ExecutiveRoadmapPackage = {
    schemaVersion: 1,
    packageType: 'ausai-executive-roadmap-review',
    exportedAt,
    application: 'AusAI & Sailing HQ Rebuild Master Engine',
    location: 'Moreton Bay / Brisbane, QLD, Australia',
    website: 'https://ausai.tech',
    includedSections: { ...options },
  };

  if (options.includeExecutiveSummary) {
    pkg.executiveSummary = {
      coreMotto: EXECUTIVE_SUMMARY.coreMotto,
      rebuildThesis: EXECUTIVE_SUMMARY.rebuildThesis,
      primaryObjective: EXECUTIVE_SUMMARY.primaryObjective,
      operatingPhases: OPERATING_PHASES,
      nonNegotiableDirectives: REBUILD_DIRECTIVES,
      freeTechStack: FREE_TECH_STACK,
    };
  }

  if (options.includeLiveMetrics) {
    pkg.liveOperationalPulse = {
      kanban: {
        total: input.kanbanTasks.length,
        countsByStatus,
        nowTasks: input.kanbanTasks
          .filter((t) => t.status === 'NOW')
          .sort((a, b) => b.impactUrgencyScore - a.impactUrgencyScore)
          .map(({ id, title, category, estimatedHours, costAud, impactUrgencyScore }) => ({
            id,
            title,
            category,
            estimatedHours,
            costAud,
            impactUrgencyScore,
          })),
        blockedTasks: input.kanbanTasks
          .filter((t) => t.status === 'BLOCKED')
          .map(({ id, title, category, blockedReason }) => ({
            id,
            title,
            category,
            blockedReason,
          })),
      },
      todaySurvivalActions: {
        completedCount: todayCompletedCount,
        totalCount: todayActionsWithStatus.length,
        completionPercent: Math.round((todayCompletedCount / todayActionsWithStatus.length) * 100),
      },
      sevenDayBlueprint: {
        completedCount: sevenDayCompletedCount,
        totalCount: sevenDayPlanWithStatus.length,
        completionPercent: Math.round((sevenDayCompletedCount / sevenDayPlanWithStatus.length) * 100),
      },
      sailingHqEscrow: {
        totalFundAud: ledgerSummary.totalFundAud,
        cashTotalAud: ledgerSummary.cashTotalAud,
        physicalGearTotalAud: ledgerSummary.physicalGearTotalAud,
        boatTargetAud: safeBoatTarget,
        progressPercent: ledgerSummary.progressPercent,
        remainingGapAud: ledgerSummary.remainingGapAud,
        entryCount: ledgerSummary.entriesNewestFirst.length,
        recentEntries: ledgerSummary.entriesNewestFirst.slice(0, 10),
      },
      workstationStorage: {
        reclaimedGb,
        totalReclaimableGb,
        completedRules: completedStorageCount,
        totalRules: STORAGE_CLEANUP_RULES.length,
      },
      financialProjection: {
        monthlyRevenueAud: finCfg.monthlyRevenue,
        monthlyLivingCostsAud: finCfg.livingCosts,
        monthlyBusinessOpsAud: finCfg.hostingAndTools,
        boatFundPercent: finCfg.boatFundPercent,
        annualInstantWriteOffCapexAud: finCfg.annualInstantWriteOffCapexAud,
        result: financialResult,
      },
      marineSurveyReadiness: {
        vesselName: surveyVesselName,
        verdict: surveySummary.verdict,
        seaworthinessScore: surveySummary.seaworthinessScore,
        passCount: surveySummary.passCount,
        warnCount: surveySummary.warnCount,
        failCount: surveySummary.failCount,
        blockersFailed: surveySummary.blockersFailed.map((b) => b.component),
      },
      outboundPipeline: {
        totalLogged: outreachEntries.length,
        sentToday,
        dailyCap: 15,
        repliedOrQuoted,
        wonCount,
      },
    };
  }

  if (options.includeExecutionRoadmap) {
    pkg.executionRoadmap = {
      todayActions: todayActionsWithStatus,
      sevenDayPlan: sevenDayPlanWithStatus,
      revenueLadder: REVENUE_LADDER,
      macroHorizons: MACRO_HORIZONS,
    };
  }

  return pkg;
}

function escapeMdTableCell(value: string | number): string {
  return String(value).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

export function formatExecutivePackageMarkdown(pkg: ExecutiveRoadmapPackage): string {
  const dateLabel = pkg.exportedAt.substring(0, 10);
  const sections: string[] = [];

  sections.push(
    [
      `# ${pkg.application} — Executive Summary & Roadmap Package`,
      '',
      `- **Exported:** ${pkg.exportedAt} (${dateLabel})`,
      `- **Base:** ${pkg.location}`,
      `- **Website:** ${pkg.website}`,
      `- **Package Format:** Offline Review Dossier (Schema v${pkg.schemaVersion})`,
    ].join('\n')
  );

  if (pkg.executiveSummary) {
    const exec = pkg.executiveSummary;
    const phaseBlocks = exec.operatingPhases
      .map(
        (p) =>
          `### ${p.phase} (${p.timeframe}): ${p.title}\n${p.summary}\n- **Target:** ${p.target} | **Constraint:** ${p.constraint}`
      )
      .join('\n\n');

    const directives = exec.nonNegotiableDirectives
      .map((d) => `${d.number}. **${d.title}:** ${d.detail}`)
      .join('\n');

    const stackRows = exec.freeTechStack
      .map(
        (s) =>
          `| ${escapeMdTableCell(s.category)} | ${escapeMdTableCell(s.tool)} | ${escapeMdTableCell(s.cost)} | ${escapeMdTableCell(s.role)} |`
      )
      .join('\n');

    sections.push(
      [
        '## 1. Executive Summary',
        '',
        `> "${exec.coreMotto}"`,
        '',
        exec.rebuildThesis,
        '',
        `**Primary Objective:** ${exec.primaryObjective}`,
        '',
        '### Operating Phases',
        '',
        phaseBlocks,
        '',
        '### Non-Negotiable Rebuild Directives',
        '',
        directives,
        '',
        '### $0 Verified Core Technology Baseline',
        '',
        '| Category | Tool / Stack | Cost | Operational Role |',
        '| --- | --- | --- | --- |',
        stackRows,
      ].join('\n')
    );
  }

  if (pkg.liveOperationalPulse) {
    const pulse = pkg.liveOperationalPulse;
    const fin = pulse.financialProjection;
    const nowLines =
      pulse.kanban.nowTasks.length > 0
        ? pulse.kanban.nowTasks
            .map(
              (t) =>
                `- **[${t.category}] ${t.title}** (Score ${t.impactUrgencyScore} · ${t.estimatedHours}h · $${t.costAud} AUD)`
            )
            .join('\n')
        : '- No active NOW tasks queued.';

    const blockedLines =
      pulse.kanban.blockedTasks.length > 0
        ? '\n\n### Blocked Tasks\n' +
          pulse.kanban.blockedTasks
            .map((t) => `- **[${t.category}] ${t.title}** — ${t.blockedReason || 'Blocked'}`)
            .join('\n')
        : '';

    const ledgerRows =
      pulse.sailingHqEscrow.recentEntries.length > 0
        ? pulse.sailingHqEscrow.recentEntries
            .map(
              (e) =>
                `| ${escapeMdTableCell(e.date)} | ${escapeMdTableCell(e.category.replace(/_/g, ' '))} | ${escapeMdTableCell(e.description)} | +$${e.amountAud.toFixed(2)} | $${e.runningTotalAud.toFixed(2)} |`
            )
            .join('\n')
        : '| — | — | No ledger entries recorded | $0.00 | $0.00 |';

    const timelineLabel =
      fin.result.monthsToBoatTarget === 0
        ? 'Target Funded'
        : fin.result.monthsToBoatTarget !== null
        ? `${fin.result.monthsToBoatTarget} months`
        : 'Surplus required';

    const writeOffNote =
      fin.annualInstantWriteOffCapexAud > 0
        ? ` · $20k Instant Write-Off Capex $${fin.annualInstantWriteOffCapexAud.toLocaleString()}/yr (saves $${fin.result.instantWriteOffTaxSavingAud.toLocaleString()} tax)`
        : '';

    sections.push(
      [
        '## 2. Live Operational Pulse',
        '',
        '| Metric | Current Status | Detail |',
        '| --- | --- | --- |',
        `| Kanban Queue | ${pulse.kanban.countsByStatus.NOW} NOW / ${pulse.kanban.countsByStatus.DONE} DONE | ${pulse.kanban.total} total tasks (${pulse.kanban.countsByStatus.NEXT} NEXT, ${pulse.kanban.countsByStatus.WAITING} WAITING, ${pulse.kanban.countsByStatus.BLOCKED} BLOCKED, ${pulse.kanban.countsByStatus.SOMEDAY} SOMEDAY) |`,
        `| Today's Survival Actions | ${pulse.todaySurvivalActions.completedCount} / ${pulse.todaySurvivalActions.totalCount} (${pulse.todaySurvivalActions.completionPercent}%) | First-dollar execution checklist |`,
        `| 7-Day Sprint Blueprint | ${pulse.sevenDayBlueprint.completedCount} / ${pulse.sevenDayBlueprint.totalCount} Days Done (${pulse.sevenDayBlueprint.completionPercent}%) | Sequential launch milestones |`,
        `| Sailing HQ Escrow | $${pulse.sailingHqEscrow.totalFundAud.toFixed(2)} AUD | ${pulse.sailingHqEscrow.progressPercent}% of $${pulse.sailingHqEscrow.boatTargetAud.toLocaleString()} target ($${pulse.sailingHqEscrow.remainingGapAud.toFixed(2)} gap) |`,
        `| C: Storage Reclaimed | ${pulse.workstationStorage.reclaimedGb} / ${pulse.workstationStorage.totalReclaimableGb} GB | ${pulse.workstationStorage.completedRules} of ${pulse.workstationStorage.totalRules} X:\\ai\\ triage steps completed |`,
        `| Financial Runway (FY 2026–27 ATO) | $${fin.monthlyRevenueAud.toLocaleString()}/mo gross | Tax+Medicare $${fin.result.tax.monthlyTaxReserveAud}/mo (${fin.result.tax.marginalRatePercent}% bracket)${writeOffNote} · Boat escrow +$${fin.result.boatFundMonthlyAud}/mo · ETA: ${timelineLabel} |`,
        `| Marine Survey Scorecard | ${pulse.marineSurveyReadiness.verdict} (${pulse.marineSurveyReadiness.seaworthinessScore}%) | ${escapeMdTableCell(pulse.marineSurveyReadiness.vesselName)} · ${pulse.marineSurveyReadiness.passCount} PASS, ${pulse.marineSurveyReadiness.warnCount} WARN, ${pulse.marineSurveyReadiness.failCount} FAIL${pulse.marineSurveyReadiness.blockersFailed.length > 0 ? ` · Blockers failed: ${escapeMdTableCell(pulse.marineSurveyReadiness.blockersFailed.join(', '))}` : ''} |`,
        `| Commercial Outbound Pipeline | ${pulse.outboundPipeline.sentToday} / ${pulse.outboundPipeline.dailyCap} sent today | ${pulse.outboundPipeline.totalLogged} total logged · ${pulse.outboundPipeline.repliedOrQuoted} active replies/quotes · ${pulse.outboundPipeline.wonCount} won |`,
        '',
        '### Active Kanban NOW Queue',
        '',
        nowLines + blockedLines,
        '',
        '### Sailing HQ Escrow Ledger (Recent)',
        '',
        '| Date | Category | Description | Inflow (AUD) | Running Total (AUD) |',
        '| --- | --- | --- | ---: | ---: |',
        ledgerRows,
      ].join('\n')
    );
  }

  if (pkg.executionRoadmap) {
    const rm = pkg.executionRoadmap;

    const todayChecklist = rm.todayActions
      .map(
        (a) =>
          `- [${a.completed ? 'x' : ' '}] **${a.time} — ${a.action}** (${a.tool})\n  - ${a.detail}`
      )
      .join('\n');

    const sevenDayBlocks = rm.sevenDayPlan
      .map(
        (d) =>
          `### [${d.completed ? 'x' : ' '}] Day ${d.day}: ${d.title}\n- **Status:** ${d.completed ? 'Completed' : 'Pending'} | **Time Commitment:** ${d.timeCommitment} | **Capex:** $${d.cashRequiredAud} AUD\n- **Execution Task:** ${d.exactTask}\n- **Success Condition:** ${d.successCondition}\n- **Tools:** ${d.toolsNeeded.join(', ')}`
      )
      .join('\n\n');

    const ladderRows = rm.revenueLadder
      .map(
        (step) =>
          `| ${escapeMdTableCell(step.milestone)} | ${escapeMdTableCell(step.exactOffer)} | ${step.grossMarginPercent}% | ${escapeMdTableCell(step.customerProfile)} | ${escapeMdTableCell(step.acquisitionChannel)} | ${escapeMdTableCell(step.reinvestmentSplit)} |`
      )
      .join('\n');

    const horizonBlocks = rm.macroHorizons
      .map(
        (h) =>
          `### ${h.horizon}: ${h.title}\n${h.outcomes.map((o) => `- ${o}`).join('\n')}`
      )
      .join('\n\n');

    sections.push(
      [
        '## 3. Execution Roadmap',
        '',
        '### Today: The 5 Survival & Cash Triggers',
        '',
        todayChecklist,
        '',
        '### 7-Day Action Blueprint',
        '',
        sevenDayBlocks,
        '',
        '### Revenue Reinvestment Ladder ($10 to $10,000 AUD)',
        '',
        '| Milestone | Core Offer | Margin | Target Customer | Acquisition Channel | Reinvestment Split |',
        '| --- | --- | ---: | --- | --- | --- |',
        ladderRows,
        '',
        '### Macro Horizons (30-Day / 90-Day / 12-Month)',
        '',
        horizonBlocks,
      ].join('\n')
    );
  }

  return sections.join('\n\n---\n\n') + '\n';
}

export function formatExecutivePackageJson(pkg: ExecutiveRoadmapPackage): string {
  return JSON.stringify(pkg, null, 2);
}

export function getExecutiveExportFilename(
  format: ExecutiveExportFormat,
  exportedAtIso: string = new Date().toISOString()
): string {
  const datePart = exportedAtIso.substring(0, 10).replace(/[^0-9-]/g, '') || 'snapshot';
  const ext = format === 'markdown' ? 'md' : 'json';
  return `AusAI_Executive_Roadmap_Package_${datePart}.${ext}`;
}

export function triggerTextDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
