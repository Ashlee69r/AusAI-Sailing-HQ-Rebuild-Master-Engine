import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateExecutiveReportPdf,
  generateMarineSurveyPdf,
  generateProposalPdf,
  generateSolarSpecPdf,
  generateVesselCostPdf,
  getExecutivePdfFilename,
  getMarineSurveyPdfFilename,
  getProposalPdfFilename,
  getSolarSpecPdfFilename,
  getVesselCostPdfFilename,
  normalizePdfText,
} from './pdfExport';
import { buildExecutiveRoadmapPackage } from './executiveExport';
import {
  KANBAN_TASKS,
  MARINE_SURVEY_STAGES,
  SAILING_FUND_LEDGER,
  SERVICE_CATALOGUE,
} from '../data/masterRebuildData';

function bytesToAscii(bytes: Uint8Array): string {
  return new TextDecoder('latin1').decode(bytes);
}

test('normalizePdfText maps typographic punctuation cleanly and strips unsupported symbols', () => {
  const input = '“AusAI” — Brisbane → Moreton Bay • $20k ≤ cap · ‘test’ 🚀';
  const normalized = normalizePdfText(input);
  assert.equal(normalized, '"AusAI" -- Brisbane -> Moreton Bay - $20k <= cap | \'test\' ');
});

test('filename builders sanitize company names and ISO dates safely', () => {
  assert.equal(
    getExecutivePdfFilename('2026-12-24T16:30:00.000Z'),
    'AusAI_Executive_Report_2026-12-24.pdf'
  );
  assert.equal(
    getProposalPdfFilename('Miller Electrical & Air / QLD!', '2026-12-24T16:30:00.000Z'),
    'AusAI_Proposal_Miller_Electrical_Air_QLD_2026-12-24.pdf'
  );
  assert.equal(
    getProposalPdfFilename('   ', '2026-12-24T16:30:00.000Z'),
    'AusAI_Proposal_Client_2026-12-24.pdf'
  );
});

test('generateExecutiveReportPdf produces a valid multi-page A4 PDF and responds to section toggles', () => {
  const fullPkg = buildExecutiveRoadmapPackage({
    kanbanTasks: KANBAN_TASKS,
    todayCompleted: { 't-1': true, 't-2': true },
    sevenDayCompleted: { 'day-1': true },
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
    exportedAt: '2026-12-24T10:00:00.000Z',
  });

  const fullPdf = generateExecutiveReportPdf(fullPkg);
  const fullText = bytesToAscii(fullPdf.bytes);

  assert.equal(fullPdf.filename, 'AusAI_Executive_Report_2026-12-24.pdf');
  assert.ok(fullText.startsWith('%PDF-'), 'PDF must start with valid %PDF- header');
  assert.ok(fullText.includes('%%EOF'), 'PDF must include valid %%EOF trailer');
  assert.ok(fullPdf.pageCount >= 2, 'Full executive + roadmap dossier should span multiple pages');
  assert.ok(fullPdf.bytes.byteLength > 4000, 'Full PDF byte size should be non-trivial');

  const summaryOnlyPkg = buildExecutiveRoadmapPackage(
    {
      kanbanTasks: KANBAN_TASKS,
      todayCompleted: {},
      sailingLedger: SAILING_FUND_LEDGER,
      boatTargetAud: 9200,
      storageCompletedRules: {},
      exportedAt: '2026-12-24T10:00:00.000Z',
    },
    {
      includeExecutiveSummary: false,
      includeLiveMetrics: true,
      includeExecutionRoadmap: false,
    }
  );
  const compactPdf = generateExecutiveReportPdf(summaryOnlyPkg);
  assert.ok(bytesToAscii(compactPdf.bytes).startsWith('%PDF-'));
  assert.ok(compactPdf.pageCount <= fullPdf.pageCount);
  assert.ok(compactPdf.bytes.byteLength < fullPdf.bytes.byteLength);
});

test('generateProposalPdf generates valid client-ready PDF for standard, custom-notes, and AI-tailored proposals', () => {
  const standardPdf = generateProposalPdf({
    service: SERVICE_CATALOGUE[0],
    clientName: 'Dave Miller',
    clientCompany: 'Miller Electrical & Air',
    clientLocation: 'Wynnum, QLD',
    customNotes: 'Uses ServiceM8 and wants faster quoting on site.',
    generatedAt: '2026-12-24T10:00:00.000Z',
  });

  const standardAscii = bytesToAscii(standardPdf.bytes);
  assert.equal(standardPdf.filename, 'AusAI_Proposal_Miller_Electrical_Air_2026-12-24.pdf');
  assert.ok(standardAscii.startsWith('%PDF-'));
  assert.ok(standardAscii.includes('%%EOF'));
  assert.ok(standardPdf.pageCount >= 1);
  assert.ok(standardPdf.bytes.byteLength > 2000);

  const aiPdf = generateProposalPdf({
    service: SERVICE_CATALOGUE[SERVICE_CATALOGUE.length - 1],
    clientName: 'Sarah Chen',
    clientCompany: 'Bayside Allied Health',
    clientLocation: 'Manly, QLD',
    aiTailoredText:
      'Hi Sarah,\n\nHere is a private local RAG proposal built for Bayside Allied Health.\n\n- Zero cloud retention\n- Full APP 1.7-1.9 alignment\n- Installed locally in 48 hours',
    generatedAt: '2026-12-24T10:00:00.000Z',
  });

  const aiAscii = bytesToAscii(aiPdf.bytes);
  assert.equal(aiPdf.filename, 'AusAI_Proposal_Bayside_Allied_Health_2026-12-24.pdf');
  assert.ok(aiAscii.startsWith('%PDF-'));
  assert.ok(aiAscii.includes('%%EOF'));
  assert.ok(aiPdf.pageCount >= 1);
});

test('generateMarineSurveyPdf, generateVesselCostPdf, and generateSolarSpecPdf produce valid A4 PDFs with safe filenames', () => {
  assert.equal(
    getMarineSurveyPdfFilename('Compass 28 / Scarborough!', '2026-12-24T10:00:00.000Z'),
    'AusAI_Marine_Survey_Compass_28_Scarborough_2026-12-24.pdf'
  );
  assert.equal(
    getVesselCostPdfFilename('Duncanson 29 (Manly)', '2026-12-24T10:00:00.000Z'),
    'AusAI_Vessel_Cost_Duncanson_29_Manly_2026-12-24.pdf'
  );
  assert.equal(
    getSolarSpecPdfFilename('2026-12-24T10:00:00.000Z'),
    'AusAI_Solar_Power_Spec_2026-12-24.pdf'
  );

  const surveyPdf = generateMarineSurveyPdf({
    vesselName: 'Compass 28 Prospect',
    stages: MARINE_SURVEY_STAGES,
    inspections: { 'surv-01': 'PASS', 'surv-02': 'FAIL', 'surv-03': 'WARN' },
    summary: {
      verdict: 'VETO',
      seaworthinessScore: 13,
      passCount: 1,
      warnCount: 1,
      failCount: 1,
      blockersFailed: [{ component: MARINE_SURVEY_STAGES[1].component }],
    },
    generatedAt: '2026-12-24T10:00:00.000Z',
  });
  const surveyAscii = bytesToAscii(surveyPdf.bytes);
  assert.equal(surveyPdf.filename, 'AusAI_Marine_Survey_Compass_28_Prospect_2026-12-24.pdf');
  assert.ok(surveyAscii.startsWith('%PDF-'));
  assert.ok(surveyAscii.includes('%%EOF'));
  assert.ok(surveyPdf.bytes.byteLength > 2000);

  const vesselPdf = generateVesselCostPdf({
    boatName: 'Duncanson 29',
    askingPrice: 3500,
    hauloutCost: 950,
    antifoulCost: 750,
    seacocksCost: 600,
    riggingCost: 1800,
    safetyGearCost: 850,
    qRegoInsurance: 878,
    monthlyStorage: 100,
    escrowTotalAud: 1500,
    initialUpfrontFloatCost: 9328,
    recommendedReserveTarget: 11194,
    totalYearOneCost: 10528,
    escrowGapToFloat: 7828,
    escrowGapToSafeReserve: 9694,
    generatedAt: '2026-12-24T10:00:00.000Z',
  });
  const vesselAscii = bytesToAscii(vesselPdf.bytes);
  assert.equal(vesselPdf.filename, 'AusAI_Vessel_Cost_Duncanson_29_2026-12-24.pdf');
  assert.ok(vesselAscii.startsWith('%PDF-'));
  assert.ok(vesselAscii.includes('%%EOF'));
  assert.ok(vesselPdf.bytes.byteLength > 2000);

  const solarPdf = generateSolarSpecPdf({
    useNativeDcDc: true,
    solarWatts: 600,
    sunHours: 5.2,
    batteryAh: 200,
    voltage: 25.6,
    recommendedMpptAmps: 30,
    loads: [
      { name: 'Mini PC / Laptop', watts: 25, hoursOrDuty: '0 hrs/day', dailyWh: 0 },
      { name: 'Starlink Mini', watts: 22, hoursOrDuty: '0 hrs/day', dailyWh: 0 },
    ],
    totalDailyConsumptionWh: 0,
    totalDailyAh: 0,
    inverterOverheadWh: 0,
    totalSolarGenerationWh: 2652,
    netDailyBalanceWh: 2652,
    usableBatteryWh: 4352,
    autonomyDays: null,
    generatedAt: '2026-12-24T10:00:00.000Z',
  });
  const solarAscii = bytesToAscii(solarPdf.bytes);
  assert.equal(solarPdf.filename, 'AusAI_Solar_Power_Spec_2026-12-24.pdf');
  assert.ok(solarAscii.startsWith('%PDF-'));
  assert.ok(solarAscii.includes('%%EOF'));
  assert.ok(solarPdf.bytes.byteLength > 2000);
});
