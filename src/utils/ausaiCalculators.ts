import {
  MarineSurveyItem,
  OutreachScript,
  SailingFundEntry,
} from '../types';

// ============================================================================
// 1. 2026-27 Australian Resident Income Tax (ATO Stage 3 + 2026-27 15% cut)
// ============================================================================
export interface AustralianTaxBreakdown {
  annualTaxableIncomeAud: number;
  incomeTaxAud: number;
  medicareLevyAud: number;
  totalAnnualTaxAud: number;
  monthlyTaxReserveAud: number;
  effectiveRatePercent: number;
  marginalRatePercent: number;
  gstRegistrationRequired: boolean;
}

/**
 * Calculates 2026-27 Australian resident sole-trader income tax + Medicare levy.
 * Brackets (FY 2026-27, from 1 July 2026):
 *   $0 - $18,200: 0%
 *   $18,201 - $45,000: 15%
 *   $45,001 - $135,000: 30%
 *   $135,001 - $190,000: 37%
 *   $190,001+: 45%
 * Medicare levy: 2% (shaded in from $27,222 to $34,027 at 10% of excess).
 * GST registration threshold: $75,000 annual gross turnover.
 */
export function calculateAustralianSoleTraderTax(
  annualTaxableIncomeAud: number,
  annualGrossTurnoverAud: number = annualTaxableIncomeAud
): AustralianTaxBreakdown {
  const taxable = Math.max(0, annualTaxableIncomeAud);
  let incomeTax = 0;
  let marginalRate = 0;

  if (taxable > 190000) {
    incomeTax = 51370 + (taxable - 190000) * 0.45;
    marginalRate = 45;
  } else if (taxable > 135000) {
    incomeTax = 31020 + (taxable - 135000) * 0.37;
    marginalRate = 37;
  } else if (taxable > 45000) {
    incomeTax = 4020 + (taxable - 45000) * 0.3;
    marginalRate = 30;
  } else if (taxable > 18200) {
    incomeTax = (taxable - 18200) * 0.15;
    marginalRate = 15;
  }

  // Standard 2% Medicare levy with single low-income shade-in threshold
  let medicareLevy = 0;
  if (taxable > 34027) {
    medicareLevy = taxable * 0.02;
  } else if (taxable > 27222) {
    medicareLevy = (taxable - 27222) * 0.1;
  }

  const totalAnnualTax = Math.round(incomeTax + medicareLevy);
  const monthlyTaxReserve = Math.round(totalAnnualTax / 12);
  const effectiveRate = taxable > 0 ? Number(((totalAnnualTax / taxable) * 100).toFixed(1)) : 0;

  return {
    annualTaxableIncomeAud: Math.round(taxable),
    incomeTaxAud: Math.round(incomeTax),
    medicareLevyAud: Math.round(medicareLevy),
    totalAnnualTaxAud: totalAnnualTax,
    monthlyTaxReserveAud: monthlyTaxReserve,
    effectiveRatePercent: effectiveRate,
    marginalRatePercent: marginalRate,
    gstRegistrationRequired: annualGrossTurnoverAud >= 75000,
  };
}

// ============================================================================
// 2. Financial Runway & Sailing HQ Reinvestment Projection
// ============================================================================
export interface FinancialSimulationInput {
  monthlyRevenue: number;
  livingCosts: number;
  hostingAndTools: number;
  boatFundPercent: number;
  currentEscrowAud?: number;
  boatTargetAud?: number;
  /** Eligible business-use hardware/solar capex (< $20,000 per asset under permanent FY 2026-27 Instant Asset Write-Off) */
  annualInstantWriteOffCapexAud?: number;
}

export interface FinancialSimulationResult {
  totalExpenses: number;
  netBeforeTax: number;
  tax: AustralianTaxBreakdown;
  instantWriteOffCapexAud: number;
  taxBeforeWriteOffAud: number;
  instantWriteOffTaxSavingAud: number;
  disposableSurplus: number;
  boatFundMonthlyAud: number;
  cashReserveBufferAud: number;
  remainingBoatTargetAud: number;
  monthsToBoatTarget: number | null;
}

export function calculateFinancialProjection(
  input: FinancialSimulationInput
): FinancialSimulationResult {
  const monthlyRevenue = Math.max(0, input.monthlyRevenue);
  const livingCosts = Math.max(0, input.livingCosts);
  const hostingAndTools = Math.max(0, input.hostingAndTools);
  const boatFundPercent = Math.min(100, Math.max(0, input.boatFundPercent));
  const currentEscrowAud = Math.max(0, input.currentEscrowAud ?? 0);
  const boatTargetAud = Math.max(0, input.boatTargetAud ?? 9200);
  // Permanent FY 2026-27 ATO Instant Asset Write-Off applies to eligible assets costing strictly less than $20,000 each
  const instantWriteOffCapexAud = Math.min(
    19999,
    Math.max(0, Math.round(input.annualInstantWriteOffCapexAud ?? 0))
  );

  const totalExpenses = livingCosts + hostingAndTools;
  const netBeforeTax = monthlyRevenue - totalExpenses;

  // Sole trader taxable income = gross business revenue minus deductible business ops expenses (and eligible instant asset write-off)
  const annualGrossTurnover = monthlyRevenue * 12;
  const annualTaxableBeforeWriteOff = Math.max(0, (monthlyRevenue - hostingAndTools) * 12);
  const taxWithoutWriteOff = calculateAustralianSoleTraderTax(
    annualTaxableBeforeWriteOff,
    annualGrossTurnover
  );
  const annualTaxableIncome = Math.max(0, annualTaxableBeforeWriteOff - instantWriteOffCapexAud);
  const tax = calculateAustralianSoleTraderTax(annualTaxableIncome, annualGrossTurnover);
  const instantWriteOffTaxSavingAud = Math.max(
    0,
    taxWithoutWriteOff.totalAnnualTaxAud - tax.totalAnnualTaxAud
  );

  const disposableSurplus = netBeforeTax - tax.monthlyTaxReserveAud;
  const boatFundMonthlyAud = Math.max(
    0,
    Math.round(disposableSurplus * (boatFundPercent / 100))
  );
  const cashReserveBufferAud = Math.max(0, Math.round(disposableSurplus - boatFundMonthlyAud));

  const remainingBoatTargetAud = Math.max(0, boatTargetAud - currentEscrowAud);
  const monthsToBoatTarget =
    remainingBoatTargetAud === 0
      ? 0
      : boatFundMonthlyAud > 0
      ? Math.ceil(remainingBoatTargetAud / boatFundMonthlyAud)
      : null;

  return {
    totalExpenses,
    netBeforeTax,
    tax,
    instantWriteOffCapexAud,
    taxBeforeWriteOffAud: taxWithoutWriteOff.totalAnnualTaxAud,
    instantWriteOffTaxSavingAud,
    disposableSurplus,
    boatFundMonthlyAud,
    cashReserveBufferAud,
    remainingBoatTargetAud,
    monthsToBoatTarget,
  };
}

// ============================================================================
// 3. Solar & LiFePO4 Marine Power Calculator
// ============================================================================
export interface SolarPowerInput {
  miniPcWatts: number;
  miniPcHours: number;
  rtxWatts: number;
  rtxHours: number;
  monitorWatts: number;
  monitorHours: number;
  internetWatts: number;
  internetHours: number;
  fridgeWatts: number;
  fridgeDutyPercent: number;
  lightingPumpWatts: number;
  lightingPumpHours: number;
  solarWatts: number;
  sunHours: number;
  batteryAh: number;
  voltage: number;
  useNativeDcDc?: boolean;
}

export interface SolarPowerResult {
  miniPcDailyWh: number;
  rtxDailyWh: number;
  monitorDailyWh: number;
  internetDailyWh: number;
  fridgeDailyWh: number;
  lightingPumpDailyWh: number;
  inverterOverheadWh: number;
  totalDailyConsumptionWh: number;
  totalDailyAh: number;
  totalSolarGenerationWh: number;
  netDailyBalanceWh: number;
  totalBatteryCapacityWh: number;
  usableBatteryWh: number;
  autonomyDays: number | null;
}

export function calculateSolarEnergyBalance(cfg: SolarPowerInput): SolarPowerResult {
  const voltage = cfg.voltage > 0 ? cfg.voltage : 12.8;
  const useNativeDcDc = cfg.useNativeDcDc !== false;

  const miniPcDailyWh = Math.max(0, cfg.miniPcWatts * cfg.miniPcHours);
  const rtxDailyWh = Math.max(0, cfg.rtxWatts * cfg.rtxHours);
  const monitorDailyWh = Math.max(0, cfg.monitorWatts * cfg.monitorHours);
  const internetDailyWh = Math.max(0, cfg.internetWatts * cfg.internetHours);
  const fridgeDailyWh = Math.max(0, cfg.fridgeWatts * (cfg.fridgeDutyPercent / 100) * 24);
  const lightingPumpDailyWh = Math.max(0, cfg.lightingPumpWatts * cfg.lightingPumpHours);

  // AC inverter conversion loss (12% on AC loads + 18W idle draw when AC inverter stays on)
  // Native 12V DC-DC only runs inverter during active RTX GPU hours (12% efficiency loss on RTX only)
  const inverterOverheadWh = useNativeDcDc
    ? Math.round(rtxDailyWh * 0.12)
    : Math.round((miniPcDailyWh + rtxDailyWh + monitorDailyWh + internetDailyWh) * 0.14 + 18 * 14);

  const totalDailyConsumptionWh =
    miniPcDailyWh +
    rtxDailyWh +
    monitorDailyWh +
    internetDailyWh +
    fridgeDailyWh +
    lightingPumpDailyWh +
    inverterOverheadWh;

  const totalDailyAh = totalDailyConsumptionWh / voltage;
  const totalSolarGenerationWh = Math.max(0, cfg.solarWatts * cfg.sunHours * 0.85);
  const netDailyBalanceWh = totalSolarGenerationWh - totalDailyConsumptionWh;

  const totalBatteryCapacityWh = Math.max(0, cfg.batteryAh * voltage);
  const usableBatteryWh = totalBatteryCapacityWh * 0.85; // 85% safe LiFePO4 DoD

  const autonomyDays =
    totalDailyConsumptionWh > 0 ? usableBatteryWh / totalDailyConsumptionWh : null;

  return {
    miniPcDailyWh,
    rtxDailyWh,
    monitorDailyWh,
    internetDailyWh,
    fridgeDailyWh,
    lightingPumpDailyWh,
    inverterOverheadWh,
    totalDailyConsumptionWh,
    totalDailyAh,
    totalSolarGenerationWh,
    netDailyBalanceWh,
    totalBatteryCapacityWh,
    usableBatteryWh,
    autonomyDays,
  };
}

// ============================================================================
// 4. Boat True-Cost Evaluator
// ============================================================================
export interface BoatCostInput {
  askingPrice: number;
  hauloutCost: number;
  antifoulCost: number;
  seacocksCost: number;
  riggingCost: number;
  safetyGearCost: number;
  qRegoInsurance: number;
  monthlyStorage: number;
  currentEscrowAud?: number;
}

export interface BoatCostResult {
  mandatoryRefitCost: number;
  initialUpfrontFloatCost: number;
  recommendedReserveTarget: number;
  totalYearOneCost: number;
  escrowGapToFloat: number;
  escrowGapToSafeReserve: number;
}

export function calculateBoatTrueCost(cfg: BoatCostInput): BoatCostResult {
  const mandatoryRefitCost =
    Math.max(0, cfg.hauloutCost) +
    Math.max(0, cfg.antifoulCost) +
    Math.max(0, cfg.seacocksCost) +
    Math.max(0, cfg.riggingCost) +
    Math.max(0, cfg.safetyGearCost) +
    Math.max(0, cfg.qRegoInsurance);

  const initialUpfrontFloatCost = Math.max(0, cfg.askingPrice) + mandatoryRefitCost;
  const recommendedReserveTarget = Math.round(initialUpfrontFloatCost * 1.2);
  const totalYearOneCost = initialUpfrontFloatCost + Math.max(0, cfg.monthlyStorage) * 12;
  const escrow = Math.max(0, cfg.currentEscrowAud ?? 0);

  return {
    mandatoryRefitCost,
    initialUpfrontFloatCost,
    recommendedReserveTarget,
    totalYearOneCost,
    escrowGapToFloat: Math.max(0, initialUpfrontFloatCost - escrow),
    escrowGapToSafeReserve: Math.max(0, recommendedReserveTarget - escrow),
  };
}

// ============================================================================
// 5. Sailing HQ Escrow Ledger Math (Consistent Chronological Running Totals)
// ============================================================================
export interface SailingLedgerSummary {
  entriesNewestFirst: SailingFundEntry[];
  totalFundAud: number;
  cashTotalAud: number;
  physicalGearTotalAud: number;
  progressPercent: number;
  remainingGapAud: number;
}

export function recalculateSailingLedger(
  entries: SailingFundEntry[],
  targetAud: number = 9200
): SailingLedgerSummary {
  // Sort oldest-first by date (preserving relative insertion order for same-day entries via index)
  const indexed = entries.map((entry, idx) => ({ entry, idx }));
  indexed.sort((a, b) => {
    const cmp = a.entry.date.localeCompare(b.entry.date);
    if (cmp !== 0) return cmp;
    return a.entry.id.localeCompare(b.entry.id) || a.idx - b.idx;
  });

  let running = 0;
  const chronological = indexed.map(({ entry }) => {
    const safeAmt = Number.isFinite(entry.amountAud) ? entry.amountAud : 0;
    running = Number((running + safeAmt).toFixed(2));
    return {
      ...entry,
      amountAud: safeAmt,
      runningTotalAud: running,
    };
  });

  const cashTotalAud = Number(
    chronological
      .filter(
        (e) =>
          e.category === 'CUSTOMER_REVENUE_SPLIT' ||
          e.category === 'DONATION' ||
          e.category === 'SPONSORSHIP'
      )
      .reduce((acc, curr) => acc + curr.amountAud, 0)
      .toFixed(2)
  );

  const physicalGearTotalAud = Number(
    chronological
      .filter((e) => e.category === 'EQUIPMENT_VALUATION' || e.category === 'BARTER_VALUE')
      .reduce((acc, curr) => acc + curr.amountAud, 0)
      .toFixed(2)
  );

  const totalFundAud = Number(running.toFixed(2));
  const safeTarget = Math.max(1, targetAud);
  const progressPercent = Math.min(100, Math.round((totalFundAud / safeTarget) * 100));
  const remainingGapAud = Number(Math.max(0, safeTarget - totalFundAud).toFixed(2));

  return {
    entriesNewestFirst: [...chronological].reverse(),
    totalFundAud,
    cashTotalAud,
    physicalGearTotalAud,
    progressPercent,
    remainingGapAud,
  };
}

// ============================================================================
// 6. Marine Survey Scorecard Summary
// ============================================================================
export type InspectionStatus = 'PASS' | 'WARN' | 'FAIL' | 'UNCHECKED';

export interface MarineSurveySummary {
  totalItems: number;
  passCount: number;
  warnCount: number;
  failCount: number;
  uncheckedCount: number;
  blockersFailed: MarineSurveyItem[];
  seaworthinessScore: number;
  verdict: 'VETO' | 'READY' | 'CAUTION';
}

export function calculateMarineSurveySummary(
  stages: MarineSurveyItem[],
  inspections: Record<string, InspectionStatus>
): MarineSurveySummary {
  const totalItems = stages.length;
  let passCount = 0;
  let warnCount = 0;
  let failCount = 0;
  let uncheckedCount = 0;

  for (const stage of stages) {
    const status = inspections[stage.id] || 'UNCHECKED';
    if (status === 'PASS') passCount += 1;
    else if (status === 'WARN') warnCount += 1;
    else if (status === 'FAIL') failCount += 1;
    else uncheckedCount += 1;
  }

  const blockersFailed = stages.filter(
    (item) => item.criticality === 'BLOCKER' && inspections[item.id] === 'FAIL'
  );

  const seaworthinessScore = totalItems > 0 ? Math.round((passCount / totalItems) * 100) : 0;
  const verdict: MarineSurveySummary['verdict'] =
    blockersFailed.length > 0 ? 'VETO' : seaworthinessScore >= 75 && failCount === 0 ? 'READY' : 'CAUTION';

  return {
    totalItems,
    passCount,
    warnCount,
    failCount,
    uncheckedCount,
    blockersFailed,
    seaworthinessScore,
    verdict,
  };
}

// ============================================================================
// 7. Deal Score & Safe Outreach Personalization
// ============================================================================
export function calculateDealScore(askingPriceAud: number, estimatedMarketValueAud: number): number {
  const ask = Math.max(0, askingPriceAud);
  const market = Math.max(1, estimatedMarketValueAud);
  const discountRatio = (market - ask) / market;
  return Math.min(99, Math.max(10, Math.round(discountRatio * 100 + 25)));
}

export function personalizeOutreachScript(
  script: Pick<OutreachScript, 'scriptText'>,
  fields: { ownerName: string; businessName: string; suburb: string }
): string {
  const owner = fields.ownerName.trim() || 'Mate';
  const business = fields.businessName.trim() || 'your business';
  const suburb = fields.suburb.trim() || 'Brisbane';

  return script.scriptText
    .replace(/\[Name\]/g, owner)
    .replace(/\[Partner Name\]/g, owner)
    .replace(/\bDave\b/g, owner)
    .replace(/Miller Electrical/g, business)
    .replace(/\[Firm Name\]/g, business)
    .replace(/\[Suburb\]/g, suburb)
    .replace(/in Brisbane(?!, QLD)/g, `in ${suburb}`);
}

// ============================================================================
// 8. Safe FFmpeg PowerShell Input Sanitization & Audio/Video Sync Pairing
// ============================================================================
/**
 * Strips path traversal, newlines, quotes, and shell metacharacters so generated
 * local PowerShell FFmpeg commands cannot execute injected commands or escape X:\ai\media\.
 */
export function sanitizeMediaFilename(rawFilename: string | undefined | null): string {
  const raw = typeof rawFilename === 'string' ? rawFilename : '';
  // Take only first line, strip directory prefixes and traversal dots
  const singleLine = raw.split(/[\r\n]/)[0] ?? '';
  const basenameOnly = singleLine.split(/[\\/]/).pop() ?? '';
  const safeChars = basenameOnly
    .replace(/\.\.+/g, '.')
    .replace(/[^A-Za-z0-9._ -]/g, '')
    .trim()
    .slice(0, 120);
  if (!safeChars || safeChars === '.' || safeChars.startsWith('.')) {
    return 'Tellemthatsme_Master.mp4';
  }
  return safeChars;
}

export function sanitizeMediaTimestamp(rawTimestamp: string | undefined | null): string {
  const raw = typeof rawTimestamp === 'string' ? rawTimestamp.trim() : '';
  if (/^\d{1,2}:\d{2}:\d{2}(\.\d{1,3})?$/.test(raw)) {
    return raw;
  }
  if (/^\d{1,5}(\.\d{1,3})?$/.test(raw)) {
    return raw;
  }
  return '00:01:14.500';
}

export function getFfmpegAudioFilter(effectType: string): string {
  switch (effectType) {
    case 'SPEED_RAMP_BEAT_SYNC':
      // setpts=0.85*PTS speeds video up by 1/0.85 ≈ 1.1765x
      return 'atempo=1.1765';
    case 'SLOW_MO_PUNCH':
      // setpts=1.25*PTS slows video to 1/1.25 = 0.8x
      return 'atempo=0.8';
    case 'REVERSE_REWIND':
      return 'areverse';
    default:
      return 'atempo=1.0';
  }
}

/**
 * Restricts repository/folder identifiers interpolated into generated PowerShell/git scripts
 * to safe alphanumeric slugs so untrusted backup data or user input cannot break out of quotes.
 */
export function sanitizeRepoSlug(rawId: string | undefined | null): string {
  const raw = typeof rawId === 'string' ? rawId : '';
  const cleaned = raw
    .split(/[\r\n]/)[0]
    ?.replace(/[^A-Za-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);
  return cleaned || 'ausai-project';
}

/**
 * Collapses newlines and strips control characters from strings placed inside PowerShell comments
 * so multi-line payloads cannot inject executable commands on subsequent lines.
 */
export function sanitizePowerShellComment(rawText: string | undefined | null, maxLen = 180): string {
  const raw = typeof rawText === 'string' ? rawText : '';
  return raw
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[\x00-\x1f\x7f]/g, '')
    .trim()
    .slice(0, maxLen);
}

