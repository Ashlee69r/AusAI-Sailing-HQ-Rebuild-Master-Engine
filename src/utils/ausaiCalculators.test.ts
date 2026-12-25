import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAustralianSoleTraderTax,
  calculateFinancialProjection,
  calculateSolarEnergyBalance,
  calculateBoatTrueCost,
  recalculateSailingLedger,
  calculateMarineSurveySummary,
  calculateDealScore,
  personalizeOutreachScript,
  sanitizeMediaFilename,
  sanitizeMediaTimestamp,
  getFfmpegAudioFilter,
  sanitizeRepoSlug,
  sanitizePowerShellComment,
} from './ausaiCalculators';
import type { MarineSurveyItem, SailingFundEntry } from '../types';

test('calculateAustralianSoleTraderTax applies FY 2026-27 brackets, Medicare levy, and GST threshold', () => {
  const zero = calculateAustralianSoleTraderTax(0);
  assert.equal(zero.totalAnnualTaxAud, 0);
  assert.equal(zero.marginalRatePercent, 0);
  assert.equal(zero.gstRegistrationRequired, false);

  const threshold = calculateAustralianSoleTraderTax(18200);
  assert.equal(threshold.incomeTaxAud, 0);
  assert.equal(threshold.medicareLevyAud, 0);
  assert.equal(threshold.totalAnnualTaxAud, 0);

  // Medicare shade-in band ($27,222 - $34,027)
  const shadeIn = calculateAustralianSoleTraderTax(30000);
  assert.equal(shadeIn.incomeTaxAud, 1770);
  assert.equal(shadeIn.medicareLevyAud, 278);
  assert.equal(shadeIn.totalAnnualTaxAud, 2048);
  assert.equal(shadeIn.marginalRatePercent, 15);

  // Legislated 15% bracket ($18,201 - $45,000) + full 2% Medicare
  const bracket15 = calculateAustralianSoleTraderTax(35000);
  assert.equal(bracket15.incomeTaxAud, 2520);
  assert.equal(bracket15.medicareLevyAud, 700);
  assert.equal(bracket15.totalAnnualTaxAud, 3220);
  assert.equal(bracket15.marginalRatePercent, 15);

  // 30% bracket ($45,001 - $135,000)
  const bracket30 = calculateAustralianSoleTraderTax(60000);
  assert.equal(bracket30.incomeTaxAud, 8520);
  assert.equal(bracket30.medicareLevyAud, 1200);
  assert.equal(bracket30.totalAnnualTaxAud, 9720);
  assert.equal(bracket30.marginalRatePercent, 30);

  // GST registration threshold ($75,000 annual gross turnover)
  const belowGst = calculateAustralianSoleTraderTax(70000, 74999);
  assert.equal(belowGst.gstRegistrationRequired, false);

  const atGst = calculateAustralianSoleTraderTax(70000, 75000);
  assert.equal(atGst.gstRegistrationRequired, true);
});

test('calculateFinancialProjection deducts business ops and syncs live escrow gap', () => {
  const proj = calculateFinancialProjection({
    monthlyRevenue: 3500,
    livingCosts: 1400,
    hostingAndTools: 100,
    boatFundPercent: 50,
    currentEscrowAud: 1200,
    boatTargetAud: 9200,
  });

  // Taxable annual = (3500 - 100) * 12 = 40800 (15% bracket)
  assert.equal(proj.tax.annualTaxableIncomeAud, 40800);
  assert.equal(proj.tax.marginalRatePercent, 15);
  assert.equal(proj.remainingBoatTargetAud, 8000);
  assert.ok(proj.disposableSurplus > 0);
  assert.ok(proj.monthsToBoatTarget !== null && proj.monthsToBoatTarget > 0);

  // Already funded target returns 0 months
  const funded = calculateFinancialProjection({
    monthlyRevenue: 2000,
    livingCosts: 1200,
    hostingAndTools: 50,
    boatFundPercent: 50,
    currentEscrowAud: 10000,
    boatTargetAud: 9200,
  });
  assert.equal(funded.remainingBoatTargetAud, 0);
  assert.equal(funded.monthsToBoatTarget, 0);

  // Deficit returns null months rather than Infinity/negative
  const deficit = calculateFinancialProjection({
    monthlyRevenue: 800,
    livingCosts: 1400,
    hostingAndTools: 100,
    boatFundPercent: 50,
    currentEscrowAud: 0,
    boatTargetAud: 9200,
  });
  assert.equal(deficit.boatFundMonthlyAud, 0);
  assert.equal(deficit.monthsToBoatTarget, null);
});

test('calculateSolarEnergyBalance guards zero loads and models DC-DC vs AC inverter overhead', () => {
  const zeroLoad = calculateSolarEnergyBalance({
    miniPcWatts: 0,
    miniPcHours: 0,
    rtxWatts: 0,
    rtxHours: 0,
    monitorWatts: 0,
    monitorHours: 0,
    internetWatts: 0,
    internetHours: 0,
    fridgeWatts: 0,
    fridgeDutyPercent: 0,
    lightingPumpWatts: 0,
    lightingPumpHours: 0,
    solarWatts: 600,
    sunHours: 5,
    batteryAh: 300,
    voltage: 12.8,
    useNativeDcDc: true,
  });

  assert.equal(zeroLoad.totalDailyConsumptionWh, 0);
  assert.equal(zeroLoad.autonomyDays, null);
  assert.equal(Number.isNaN(zeroLoad.totalDailyAh), false);

  const dcMode = calculateSolarEnergyBalance({
    miniPcWatts: 25,
    miniPcHours: 12,
    rtxWatts: 180,
    rtxHours: 2,
    monitorWatts: 20,
    monitorHours: 10,
    internetWatts: 12,
    internetHours: 24,
    fridgeWatts: 45,
    fridgeDutyPercent: 35,
    lightingPumpWatts: 15,
    lightingPumpHours: 4,
    solarWatts: 600,
    sunHours: 5.1,
    batteryAh: 300,
    voltage: 12.8,
    useNativeDcDc: true,
  });

  const acMode = calculateSolarEnergyBalance({
    miniPcWatts: 25,
    miniPcHours: 12,
    rtxWatts: 180,
    rtxHours: 2,
    monitorWatts: 20,
    monitorHours: 10,
    internetWatts: 12,
    internetHours: 24,
    fridgeWatts: 45,
    fridgeDutyPercent: 35,
    lightingPumpWatts: 15,
    lightingPumpHours: 4,
    solarWatts: 600,
    sunHours: 5.1,
    batteryAh: 300,
    voltage: 12.8,
    useNativeDcDc: false,
  });

  assert.ok(dcMode.netDailyBalanceWh > 0, 'Brisbane baseline 600W array should be in net surplus');
  assert.ok(acMode.inverterOverheadWh > dcMode.inverterOverheadWh, 'AC inverter mode must incur higher overhead');
  assert.ok(dcMode.autonomyDays !== null && dcMode.autonomyDays > 1.5);
});

test('calculateBoatTrueCost sums refit costs, 20% safety reserve, and live escrow deduction', () => {
  const result = calculateBoatTrueCost({
    askingPrice: 5000,
    hauloutCost: 850,
    antifoulCost: 650,
    seacocksCost: 400,
    riggingCost: 1200,
    safetyGearCost: 600,
    qRegoInsurance: 878,
    monthlyStorage: 150,
    currentEscrowAud: 1578,
  });

  assert.equal(result.mandatoryRefitCost, 4578);
  assert.equal(result.initialUpfrontFloatCost, 9578);
  assert.equal(result.recommendedReserveTarget, Math.round(9578 * 1.2));
  assert.equal(result.totalYearOneCost, 9578 + 1800);
  assert.equal(result.escrowGapToFloat, 8000);
});

test('recalculateSailingLedger keeps strict chronological running totals after out-of-order inserts', () => {
  const entries: SailingFundEntry[] = [
    {
      id: 'sf-3',
      date: '2026-12-15',
      description: 'Second client split',
      category: 'CUSTOMER_REVENUE_SPLIT',
      amountAud: 300,
      runningTotalAud: 0,
    },
    {
      id: 'sf-1',
      date: '2026-12-01',
      description: 'Initial hardware gear',
      category: 'EQUIPMENT_VALUATION',
      amountAud: 450,
      runningTotalAud: 9999,
    },
    {
      id: 'sf-2',
      date: '2026-12-08',
      description: 'First client split',
      category: 'CUSTOMER_REVENUE_SPLIT',
      amountAud: 250,
      runningTotalAud: 0,
    },
  ];

  const summary = recalculateSailingLedger(entries, 10000);
  assert.equal(summary.totalFundAud, 1000);
  assert.equal(summary.cashTotalAud, 550);
  assert.equal(summary.physicalGearTotalAud, 450);
  assert.equal(summary.progressPercent, 10);
  assert.equal(summary.remainingGapAud, 9000);

  // Returned newest-first with strictly chronological running totals
  assert.equal(summary.entriesNewestFirst[0].id, 'sf-3');
  assert.equal(summary.entriesNewestFirst[0].runningTotalAud, 1000);
  assert.equal(summary.entriesNewestFirst[1].id, 'sf-2');
  assert.equal(summary.entriesNewestFirst[1].runningTotalAud, 700);
  assert.equal(summary.entriesNewestFirst[2].id, 'sf-1');
  assert.equal(summary.entriesNewestFirst[2].runningTotalAud, 450);
});

test('calculateMarineSurveySummary triggers VETO on failed BLOCKER even with high pass rate', () => {
  const stages: MarineSurveyItem[] = [
    { id: 'ms-1', stageNumber: 1, stageName: 'Keel', component: 'Keel Bolts', testProcedure: 'Inspect bolts', passCriteria: 'Dry', failRisk: 'Structural', criticality: 'BLOCKER' },
    { id: 'ms-2', stageNumber: 2, stageName: 'Hull', component: 'Topsides', testProcedure: 'Sounding', passCriteria: 'Solid', failRisk: 'Osmosis', criticality: 'MAJOR' },
    { id: 'ms-3', stageNumber: 3, stageName: 'Rig', component: 'Shrouds', testProcedure: 'Check swages', passCriteria: 'No cracks', failRisk: 'Dismasting', criticality: 'MAJOR' },
    { id: 'ms-4', stageNumber: 4, stageName: 'Engine', component: 'Auxiliary', testProcedure: 'Cold start', passCriteria: 'Clean exhaust', failRisk: 'Refit', criticality: 'MODERATE' },
  ];

  const vetoSummary = calculateMarineSurveySummary(stages, {
    'ms-1': 'FAIL',
    'ms-2': 'PASS',
    'ms-3': 'PASS',
    'ms-4': 'PASS',
  });
  assert.equal(vetoSummary.seaworthinessScore, 75);
  assert.equal(vetoSummary.blockersFailed.length, 1);
  assert.equal(vetoSummary.verdict, 'VETO');

  const readySummary = calculateMarineSurveySummary(stages, {
    'ms-1': 'PASS',
    'ms-2': 'PASS',
    'ms-3': 'PASS',
    'ms-4': 'WARN',
  });
  assert.equal(readySummary.seaworthinessScore, 75);
  assert.equal(readySummary.verdict, 'READY');
});

test('calculateDealScore clamps bounds and personalizeOutreachScript preserves AusAI signature', () => {
  assert.equal(calculateDealScore(0, 200), 99);
  assert.equal(calculateDealScore(100, 200), 75);
  assert.equal(calculateDealScore(500, 100), 10);

  const personalized = personalizeOutreachScript(
    {
      scriptText:
        'Hi Dave, noticed Miller Electrical in Brisbane takes a while to quote.\n\nCheers,\nAusAI Technical Operations\nBrisbane, QLD',
    },
    {
      ownerName: 'Sarah',
      businessName: 'Bayside Plumbing',
      suburb: 'Wynnum',
    }
  );

  assert.ok(personalized.includes('Hi Sarah'));
  assert.ok(personalized.includes('Bayside Plumbing in Wynnum'));
  assert.ok(personalized.includes('Brisbane, QLD'), 'Signature Brisbane, QLD must remain intact');
});

test('calculateFinancialProjection applies permanent FY 2026-27 $20k Instant Asset Write-Off cap and tax savings', () => {
  const withoutCapex = calculateFinancialProjection({
    monthlyRevenue: 5000,
    livingCosts: 1500,
    hostingAndTools: 100,
    boatFundPercent: 35,
    currentEscrowAud: 1000,
    boatTargetAud: 9200,
    annualInstantWriteOffCapexAud: 0,
  });

  const withCapex = calculateFinancialProjection({
    monthlyRevenue: 5000,
    livingCosts: 1500,
    hostingAndTools: 100,
    boatFundPercent: 35,
    currentEscrowAud: 1000,
    boatTargetAud: 9200,
    annualInstantWriteOffCapexAud: 3000,
  });

  assert.equal(withCapex.instantWriteOffCapexAud, 3000);
  assert.equal(withCapex.tax.annualTaxableIncomeAud, withoutCapex.tax.annualTaxableIncomeAud - 3000);
  assert.ok(withCapex.instantWriteOffTaxSavingAud > 900, '30% + 2% Medicare bracket should save ~$960 on $3,000 capex');
  assert.equal(
    withCapex.instantWriteOffTaxSavingAud,
    withoutCapex.tax.totalAnnualTaxAud - withCapex.tax.totalAnnualTaxAud
  );

  // Per-asset cap strictly < $20,000 ($19,999 max)
  const capped = calculateFinancialProjection({
    monthlyRevenue: 5000,
    livingCosts: 1500,
    hostingAndTools: 100,
    boatFundPercent: 35,
    annualInstantWriteOffCapexAud: 25000,
  });
  assert.equal(capped.instantWriteOffCapexAud, 19999);
});

test('sanitizeMediaFilename, sanitizeMediaTimestamp, and getFfmpegAudioFilter block injection and preserve A/V sync', () => {
  assert.equal(sanitizeMediaFilename('Track_01.mp4'), 'Track_01.mp4');
  assert.equal(
    sanitizeMediaFilename('..\\..\\Windows\\System32\\cmd.exe\nwhoami; $(calc)'),
    'cmd.exe'
  );
  assert.equal(sanitizeMediaFilename('clip"; Start-Process calc.exe #.mp4'), 'clip Start-Process calc.exe .mp4');
  assert.equal(sanitizeMediaFilename('...'), 'Tellemthatsme_Master.mp4');

  assert.equal(sanitizeMediaTimestamp('00:02:15.250'), '00:02:15.250');
  assert.equal(sanitizeMediaTimestamp('95.5'), '95.5');
  assert.equal(sanitizeMediaTimestamp('00:01:00; calc.exe'), '00:01:14.500');

  assert.equal(getFfmpegAudioFilter('SPEED_RAMP_BEAT_SYNC'), 'atempo=1.1765');
  assert.equal(getFfmpegAudioFilter('SLOW_MO_PUNCH'), 'atempo=0.8');
  assert.equal(getFfmpegAudioFilter('REVERSE_REWIND'), 'areverse');
  assert.equal(getFfmpegAudioFilter('COLOUR_GRADE_CYBERPUNK'), 'atempo=1.0');
});

test('sanitizeRepoSlug and sanitizePowerShellComment neutralize PowerShell and git script injection', () => {
  assert.equal(sanitizeRepoSlug('proj-ausai_01'), 'proj-ausai_01');
  assert.equal(
    sanitizeRepoSlug('proj"; Remove-Item -Recurse C:\\\nwhoami'),
    'proj-Remove-Item-Recurse-C'
  );
  assert.equal(sanitizeRepoSlug('   !!!   '), 'ausai-project');
  assert.equal(sanitizeRepoSlug(null), 'ausai-project');
  assert.ok(sanitizeRepoSlug('a'.repeat(120)).length <= 64);

  assert.equal(
    sanitizePowerShellComment('AusAI Portal\r\nRemove-Item -Force C:\\Users\t\x00#done'),
    'AusAI Portal Remove-Item -Force C:\\Users #done'
  );
  assert.equal(sanitizePowerShellComment('x'.repeat(250), 40).length, 40);
  assert.equal(sanitizePowerShellComment(undefined), '');
});

test('calculateSolarEnergyBalance halves daily Ah when switching from 12.8V to 25.6V bus', () => {
  const base = {
    miniPcWatts: 25,
    miniPcHours: 10,
    rtxWatts: 180,
    rtxHours: 2,
    monitorWatts: 20,
    monitorHours: 8,
    internetWatts: 22,
    internetHours: 24,
    fridgeWatts: 45,
    fridgeDutyPercent: 35,
    lightingPumpWatts: 15,
    lightingPumpHours: 4,
    solarWatts: 600,
    sunHours: 5.1,
    batteryAh: 200,
    useNativeDcDc: true,
  };
  const v12 = calculateSolarEnergyBalance({ ...base, voltage: 12.8 });
  const v24 = calculateSolarEnergyBalance({ ...base, voltage: 25.6 });

  assert.equal(v12.totalDailyConsumptionWh, v24.totalDailyConsumptionWh);
  assert.ok(Math.abs(v24.totalDailyAh - v12.totalDailyAh / 2) < 0.2);
  assert.equal(v24.totalBatteryCapacityWh, v12.totalBatteryCapacityWh * 2);
});

