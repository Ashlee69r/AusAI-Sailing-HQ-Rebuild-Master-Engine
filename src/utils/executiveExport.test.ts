import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildExecutiveRoadmapPackage,
  formatExecutivePackageJson,
  formatExecutivePackageMarkdown,
  getExecutiveExportFilename,
} from './executiveExport';
import {
  KANBAN_TASKS,
  SAILING_FUND_LEDGER,
  STORAGE_CLEANUP_RULES,
} from '../data/masterRebuildData';

test('buildExecutiveRoadmapPackage captures live Kanban, Today actions, Escrow, Storage, and Financial metrics', () => {
  const pkg = buildExecutiveRoadmapPackage({
    kanbanTasks: KANBAN_TASKS,
    todayCompleted: { 't-1': true, 't-2': true, 't-3': false, 't-4': false, 't-5': false },
    sailingLedger: SAILING_FUND_LEDGER,
    boatTargetAud: 9200,
    storageCompletedRules: { [STORAGE_CLEANUP_RULES[0].id]: true },
    financialConfig: {
      monthlyRevenue: 3200,
      livingCosts: 1350,
      hostingAndTools: 65,
      boatFundPercent: 35,
    },
    exportedAt: '2026-12-10T21:00:00.000Z',
  });

  assert.equal(pkg.schemaVersion, 1);
  assert.equal(pkg.packageType, 'ausai-executive-roadmap-review');
  assert.ok(pkg.executiveSummary);
  assert.ok(pkg.liveOperationalPulse);
  assert.ok(pkg.executionRoadmap);

  assert.equal(pkg.liveOperationalPulse.todaySurvivalActions.completedCount, 2);
  assert.equal(pkg.liveOperationalPulse.todaySurvivalActions.totalCount, 5);
  assert.equal(pkg.liveOperationalPulse.todaySurvivalActions.completionPercent, 40);

  assert.equal(pkg.liveOperationalPulse.sailingHqEscrow.totalFundAud, 338.5);
  assert.equal(pkg.liveOperationalPulse.sailingHqEscrow.boatTargetAud, 9200);
  assert.equal(pkg.liveOperationalPulse.workstationStorage.completedRules, 1);
  assert.equal(
    pkg.liveOperationalPulse.workstationStorage.reclaimedGb,
    STORAGE_CLEANUP_RULES[0].reclaimedGbEstimate
  );

  assert.equal(pkg.executionRoadmap.todayActions[0].completed, true);
  assert.equal(pkg.executionRoadmap.todayActions[2].completed, false);
  assert.equal(pkg.executionRoadmap.sevenDayPlan.length, 7);
  assert.ok(pkg.executionRoadmap.revenueLadder.length > 0);
  assert.equal(pkg.executionRoadmap.macroHorizons.length, 3);
});

test('formatExecutivePackageMarkdown renders GFM checkboxes, roadmap tables, and respects section toggles', () => {
  const fullPkg = buildExecutiveRoadmapPackage({
    kanbanTasks: KANBAN_TASKS,
    todayCompleted: { 't-1': true, 't-2': false, 't-3': false, 't-4': false, 't-5': false },
    sailingLedger: SAILING_FUND_LEDGER,
    boatTargetAud: 9200,
    storageCompletedRules: {},
    exportedAt: '2026-12-10T21:00:00.000Z',
  });

  const md = formatExecutivePackageMarkdown(fullPkg);
  assert.ok(md.includes('# AusAI & Sailing HQ Rebuild Master Engine — Executive Summary & Roadmap Package'));
  assert.ok(md.includes('## 1. Executive Summary'));
  assert.ok(md.includes('## 2. Live Operational Pulse'));
  assert.ok(md.includes('## 3. Execution Roadmap'));
  assert.ok(md.includes('- [x] **08:30 - 09:30 — C: Drive Triage & X:\\ai Staging**'));
  assert.ok(md.includes('- [ ] **09:30 - 11:30 — Launch AusAI 1-Page Service Menu**'));
  assert.ok(md.includes('### 7-Day Action Blueprint'));
  assert.ok(md.includes('### Revenue Reinvestment Ladder'));
  assert.ok(md.includes('30-DAY HORIZON'));

  // Roadmap-only toggle omits Executive Summary & Live Pulse
  const roadmapOnlyPkg = buildExecutiveRoadmapPackage(
    {
      kanbanTasks: KANBAN_TASKS,
      todayCompleted: {},
      sailingLedger: SAILING_FUND_LEDGER,
      boatTargetAud: 9200,
      storageCompletedRules: {},
      exportedAt: '2026-12-10T21:00:00.000Z',
    },
    {
      includeExecutiveSummary: false,
      includeLiveMetrics: false,
      includeExecutionRoadmap: true,
    }
  );
  const roadmapOnlyMd = formatExecutivePackageMarkdown(roadmapOnlyPkg);
  assert.equal(roadmapOnlyMd.includes('## 1. Executive Summary'), false);
  assert.equal(roadmapOnlyMd.includes('## 2. Live Operational Pulse'), false);
  assert.ok(roadmapOnlyMd.includes('## 3. Execution Roadmap'));
});

test('formatExecutivePackageJson outputs valid JSON and getExecutiveExportFilename formats extensions', () => {
  const pkg = buildExecutiveRoadmapPackage(
    {
      kanbanTasks: KANBAN_TASKS,
      todayCompleted: { 't-1': true },
      sailingLedger: SAILING_FUND_LEDGER,
      boatTargetAud: 9200,
      storageCompletedRules: {},
      exportedAt: '2026-12-10T21:00:00.000Z',
    },
    {
      includeExecutiveSummary: true,
      includeLiveMetrics: true,
      includeExecutionRoadmap: false,
    }
  );

  const jsonText = formatExecutivePackageJson(pkg);
  const parsed = JSON.parse(jsonText);
  assert.equal(parsed.packageType, 'ausai-executive-roadmap-review');
  assert.equal(parsed.includedSections.includeExecutionRoadmap, false);
  assert.equal('executionRoadmap' in parsed, false);
  assert.equal(parsed.liveOperationalPulse.sailingHqEscrow.totalFundAud, 338.5);

  assert.equal(
    getExecutiveExportFilename('markdown', '2026-12-10T21:00:00.000Z'),
    'AusAI_Executive_Roadmap_Package_2026-12-10.md'
  );
  assert.equal(
    getExecutiveExportFilename('json', '2026-12-10T21:00:00.000Z'),
    'AusAI_Executive_Roadmap_Package_2026-12-10.json'
  );
});

test('buildExecutiveRoadmapPackage and Markdown export include live marineSurveyReadiness and BLOCKER VETO alerts', () => {
  const pkg = buildExecutiveRoadmapPackage({
    kanbanTasks: KANBAN_TASKS,
    todayCompleted: {},
    sailingLedger: SAILING_FUND_LEDGER,
    boatTargetAud: 9200,
    storageCompletedRules: {},
    marineSurveyVessel: 'Duncanson 29 (Manly Slipway)',
    marineSurveyInspections: {
      'surv-01': 'FAIL',
      'surv-02': 'PASS',
      'surv-03': 'PASS',
      'surv-04': 'PASS',
      'surv-05': 'PASS',
      'surv-06': 'PASS',
      'surv-07': 'PASS',
      'surv-08': 'PASS',
    },
    exportedAt: '2026-12-11T09:00:00.000Z',
  });

  const readiness = pkg.liveOperationalPulse?.marineSurveyReadiness;
  assert.ok(readiness);
  assert.equal(readiness.vesselName, 'Duncanson 29 (Manly Slipway)');
  assert.equal(readiness.verdict, 'VETO');
  assert.equal(readiness.failCount, 1);
  assert.ok(readiness.blockersFailed.length >= 1);

  const md = formatExecutivePackageMarkdown(pkg);
  assert.ok(md.includes('Marine Survey Scorecard'));
  assert.ok(md.includes('VETO'));
  assert.ok(md.includes('Duncanson 29 (Manly Slipway)'));
  assert.ok(md.includes('Blockers failed:'));
});

test('buildExecutiveRoadmapPackage captures outboundPipeline counts against the 15/day cap', () => {
  const pkg = buildExecutiveRoadmapPackage({
    kanbanTasks: KANBAN_TASKS,
    todayCompleted: {},
    sailingLedger: SAILING_FUND_LEDGER,
    boatTargetAud: 9200,
    storageCompletedRules: {},
    outreachLog: [
      {
        id: 'out-1',
        date: '2026-12-12',
        ownerName: 'Dave',
        businessName: 'Miller Electrical',
        suburb: 'Wynnum',
        channel: 'SMS_SHORT',
        industry: 'Trades',
        status: 'REPLIED',
      },
      {
        id: 'out-2',
        date: '2026-12-12',
        ownerName: 'Sarah',
        businessName: 'Bayside Plumbing',
        suburb: 'Manly',
        channel: 'COLD_EMAIL',
        industry: 'Trades',
        status: 'WON',
      },
    ],
    exportedAt: '2026-12-12T04:00:00.000Z',
  });

  const pipeline = pkg.liveOperationalPulse?.outboundPipeline;
  assert.ok(pipeline);
  assert.equal(pipeline.totalLogged, 2);
  assert.equal(pipeline.sentToday, 2);
  assert.equal(pipeline.dailyCap, 15);
  assert.equal(pipeline.repliedOrQuoted, 1);
  assert.equal(pipeline.wonCount, 1);

  const md = formatExecutivePackageMarkdown(pkg);
  assert.ok(md.includes('Commercial Outbound Pipeline'));
  assert.ok(md.includes('2 / 15 sent today'));
  assert.ok(md.includes('1 won'));
});

test('buildExecutiveRoadmapPackage and Markdown export sync annualInstantWriteOffCapex and sevenDayCompleted progress', () => {
  const pkg = buildExecutiveRoadmapPackage({
    kanbanTasks: KANBAN_TASKS,
    todayCompleted: { 't-1': true },
    sevenDayCompleted: { 'day-1': true, 'day-2': true, 'day-3': false },
    sailingLedger: SAILING_FUND_LEDGER,
    boatTargetAud: 9200,
    storageCompletedRules: {},
    financialConfig: {
      monthlyRevenue: 4500,
      livingCosts: 1350,
      hostingAndTools: 65,
      boatFundPercent: 35,
      annualInstantWriteOffCapex: 5000,
    },
    exportedAt: '2026-12-13T18:00:00.000Z',
  });

  assert.ok(pkg.liveOperationalPulse);
  assert.equal(pkg.liveOperationalPulse.sevenDayBlueprint.completedCount, 2);
  assert.equal(pkg.liveOperationalPulse.sevenDayBlueprint.totalCount, 7);
  assert.equal(pkg.liveOperationalPulse.sevenDayBlueprint.completionPercent, 29);
  assert.equal(pkg.liveOperationalPulse.financialProjection.annualInstantWriteOffCapexAud, 5000);
  assert.ok(pkg.liveOperationalPulse.financialProjection.result.instantWriteOffTaxSavingAud > 0);

  assert.ok(pkg.executionRoadmap);
  assert.equal(pkg.executionRoadmap.sevenDayPlan[0].completed, true);
  assert.equal(pkg.executionRoadmap.sevenDayPlan[1].completed, true);
  assert.equal(pkg.executionRoadmap.sevenDayPlan[2].completed, false);

  const md = formatExecutivePackageMarkdown(pkg);
  assert.ok(md.includes('7-Day Sprint Blueprint'));
  assert.ok(md.includes('2 / 7 Days Done (29%)'));
  assert.ok(md.includes('$20k Instant Write-Off Capex $5,000/yr'));
  assert.ok(md.includes('### [x] Day 1:'));
  assert.ok(md.includes('### [x] Day 2:'));
  assert.ok(md.includes('### [ ] Day 3:'));
});

