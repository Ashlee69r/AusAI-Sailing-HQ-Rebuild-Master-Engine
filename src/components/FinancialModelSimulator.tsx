import React from 'react';
import {
  TrendingUp,
  ShieldCheck,
  Sliders,
  RotateCcw,
  AlertTriangle,
  Download,
} from 'lucide-react';
import { FINANCIAL_SCENARIOS, SAILING_FUND_LEDGER } from '../data/masterRebuildData';
import { FinancialModelScenario, SailingFundEntry } from '../types';
import { usePersistedState } from '../hooks/usePersistedState';
import {
  calculateFinancialProjection,
  recalculateSailingLedger,
} from '../utils/ausaiCalculators';
import { buildCsvDocument } from '../utils/workspaceBackup';
import { triggerTextDownload } from '../utils/executiveExport';

interface FinancialConfig {
  selectedScenarioId: string;
  monthlyRevenue: number;
  livingCosts: number;
  hostingAndTools: number;
  boatFundPercent: number;
  annualInstantWriteOffCapex?: number;
}

const DEFAULT_FINANCIAL_CONFIG: FinancialConfig = {
  selectedScenarioId: FINANCIAL_SCENARIOS[1].id,
  monthlyRevenue: 3200,
  livingCosts: 1350,
  hostingAndTools: 65,
  boatFundPercent: 35,
  annualInstantWriteOffCapex: 0,
};

export const FinancialModelSimulator: React.FC = () => {
  const [cfg, setCfg] = usePersistedState<FinancialConfig>(
    'financial_simulator_config',
    DEFAULT_FINANCIAL_CONFIG
  );
  const [ledgerEntries] = usePersistedState<SailingFundEntry[]>(
    'sailing_fund',
    SAILING_FUND_LEDGER
  );
  const [boatTargetAud] = usePersistedState<number>('boat_target_aud', 9200);

  const {
    selectedScenarioId,
    monthlyRevenue,
    livingCosts,
    hostingAndTools,
    boatFundPercent,
  } = cfg;
  const annualInstantWriteOffCapex = cfg.annualInstantWriteOffCapex ?? 0;

  const ledgerSummary = recalculateSailingLedger(ledgerEntries, boatTargetAud);
  const projection = calculateFinancialProjection({
    monthlyRevenue,
    livingCosts,
    hostingAndTools,
    boatFundPercent,
    currentEscrowAud: ledgerSummary.totalFundAud,
    boatTargetAud,
    annualInstantWriteOffCapexAud: annualInstantWriteOffCapex,
  });

  const handleApplyPreset = (sc: FinancialModelScenario) => {
    setCfg({
      selectedScenarioId: sc.id,
      monthlyRevenue: sc.monthlyRevenueAud,
      livingCosts: sc.livingExpensesAud,
      hostingAndTools: sc.id === 'fin-01' ? 50 : sc.id === 'fin-02' ? 65 : 120,
      boatFundPercent: sc.id === 'fin-01' ? 20 : sc.id === 'fin-02' ? 35 : 50,
      annualInstantWriteOffCapex,
    });
  };

  const quarterlyTaxReserveAud = Math.round(projection.tax.totalAnnualTaxAud / 4);
  const annualBoatEscrowAdditionAud = Math.round(projection.boatFundMonthlyAud * 12);
  const projected12MonthEscrowAud = Math.round(
    ledgerSummary.totalFundAud + annualBoatEscrowAdditionAud
  );

  const handleExportCsv = () => {
    const today = new Date().toISOString().substring(0, 10);
    const csv = buildCsvDocument(
      ['Metric', 'Monthly (AUD)', 'Quarterly (AUD)', 'Annualised (AUD)'],
      [
        ['Gross Client Revenue', monthlyRevenue, monthlyRevenue * 3, monthlyRevenue * 12],
        ['Personal Living Costs', livingCosts, livingCosts * 3, livingCosts * 12],
        ['Deductible Business Ops', hostingAndTools, hostingAndTools * 3, hostingAndTools * 12],
        [
          'FY 2026-27 Instant Asset Write-Off (<$20k/asset)',
          Math.round(projection.instantWriteOffCapexAud / 12),
          Math.round(projection.instantWriteOffCapexAud / 4),
          projection.instantWriteOffCapexAud,
        ],
        [
          `FY 2026-27 ATO Tax + Medicare (${projection.tax.marginalRatePercent}% bracket)`,
          projection.tax.monthlyTaxReserveAud,
          quarterlyTaxReserveAud,
          projection.tax.totalAnnualTaxAud,
        ],
        [
          'Instant Write-Off Tax Cash Saved',
          Math.round(projection.instantWriteOffTaxSavingAud / 12),
          Math.round(projection.instantWriteOffTaxSavingAud / 4),
          projection.instantWriteOffTaxSavingAud,
        ],
        [
          `Sailing HQ Boat Escrow (${boatFundPercent}% surplus)`,
          projection.boatFundMonthlyAud,
          Math.round(projection.boatFundMonthlyAud * 3),
          annualBoatEscrowAdditionAud,
        ],
        [
          'Liquid Business Buffer',
          projection.cashReserveBufferAud,
          Math.round(projection.cashReserveBufferAud * 3),
          Math.round(projection.cashReserveBufferAud * 12),
        ],
      ]
    );
    triggerTextDownload(csv, `AusAI_Financial_Model_FY26-27_${today}.csv`, 'text/csv;charset=utf-8');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-5 rounded-lg bg-zinc-900/60 border border-zinc-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-emerald-400 mb-1">
              <TrendingUp className="w-4 h-4" />
              <span>Capital Reinvestment &amp; Runway Simulator</span>
            </div>
            <h2 className="text-lg font-bold text-white">
              Australian Financial &amp; FY 2026–27 ATO Tax Engine
            </h2>
            <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
              Models sole-trader net cash flow using verified FY 2026–27 Australian resident tax brackets (15% marginal rate from $18,201–$45,000, 30% above $45,000, plus 2% Medicare levy) synced live with your Sailing HQ escrow balance.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-1 bg-zinc-950 p-1 rounded border border-zinc-800 max-w-full" role="group" aria-label="Financial scenario presets">
              {FINANCIAL_SCENARIOS.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  aria-pressed={selectedScenarioId === sc.id}
                  onClick={() => handleApplyPreset(sc)}
                  className={`px-2 sm:px-2.5 py-1 text-xs font-mono rounded transition-colors whitespace-nowrap ${
                    selectedScenarioId === sc.id
                      ? 'bg-zinc-800 text-emerald-400 font-bold'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {sc.name.split(' ')[0]} Model
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-2.5 py-1.5 rounded bg-zinc-950 border border-zinc-800 hover:border-zinc-700 text-emerald-400 text-xs font-mono flex items-center space-x-1 transition-colors shrink-0"
              title="Export FY 2026-27 model as CSV"
            >
              <Download className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>
            <button
              type="button"
              onClick={() => setCfg(DEFAULT_FINANCIAL_CONFIG)}
              aria-label="Reset financial model to defaults"
              title="Reset Financial Model"
              className="p-1.5 rounded bg-zinc-950 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-zinc-200 transition-colors shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* GST Registration Alert */}
      {projection.tax.gstRegistrationRequired && (
        <div className="p-4 rounded-lg bg-amber-950/30 border border-amber-500/40 text-xs text-amber-200 flex items-start space-x-3">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-mono font-bold text-amber-300">ATO GST Threshold Reached ($75,000+/yr): </span>
            <span>
              At ${monthlyRevenue.toLocaleString()} AUD/mo (${(monthlyRevenue * 12).toLocaleString()} AUD/yr), Australian sole traders must register for GST within 21 days and collect 10% GST on taxable Australian invoices (quarterly BAS).
            </span>
          </div>
        </div>
      )}

      {/* Top Financial Telemetry */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono text-xs">
        <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800 space-y-1">
          <span className="text-zinc-500 text-[11px]">Monthly Client Revenue</span>
          <div className="text-2xl font-bold text-emerald-400">
            ${monthlyRevenue.toLocaleString()} AUD
          </div>
          <span className="text-zinc-400 text-[11px]">
            ${(monthlyRevenue * 12).toLocaleString()} AUD/yr · ~{Math.round(monthlyRevenue / 95)} $95 audits
          </span>
        </div>

        <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800 space-y-1">
          <span className="text-zinc-500 text-[11px]">FY 2026–27 ATO Tax + Medicare</span>
          <div className="text-2xl font-bold text-zinc-200">
            ${projection.tax.monthlyTaxReserveAud.toLocaleString()} AUD
          </div>
          <span className="text-zinc-500 text-[11px]">
            {projection.tax.marginalRatePercent}% bracket · {projection.tax.effectiveRatePercent}% effective
          </span>
        </div>

        <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800 space-y-1">
          <span className="text-zinc-500 text-[11px]">Sailing HQ Monthly Escrow</span>
          <div className="text-2xl font-bold text-amber-400">
            +${projection.boatFundMonthlyAud.toLocaleString()} AUD
          </div>
          <span className="text-zinc-400 text-[11px]">
            {boatFundPercent}% of post-tax surplus
          </span>
        </div>

        <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800 space-y-1">
          <span className="text-zinc-500 text-[11px]">Vessel Target Timeline</span>
          <div className="text-2xl font-bold text-cyan-400">
            {projection.monthsToBoatTarget === 0
              ? 'Target Funded'
              : projection.monthsToBoatTarget !== null
              ? `${projection.monthsToBoatTarget} Months`
              : 'Surplus Req.'}
          </div>
          <span className="text-zinc-400 text-[11px]">
            ${Math.round(projection.remainingBoatTargetAud).toLocaleString()} gap of ${boatTargetAud.toLocaleString()} target
          </span>
        </div>
      </div>

      {/* Interactive Controls & Tax Buffer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-4 font-mono text-xs">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <h3 className="text-xs font-bold text-white flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-emerald-400" />
              <span>Revenue &amp; Cost Parameters</span>
            </h3>
            <span className="text-[11px] text-zinc-500">Persisted AUD Model</span>
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
              <div className="flex justify-between text-zinc-300">
                <label htmlFor="fin-revenue">Monthly Client Revenue:</label>
                <span className="text-emerald-400 font-bold">${monthlyRevenue.toLocaleString()} AUD/mo</span>
              </div>
              <input
                id="fin-revenue"
                type="range"
                min={800}
                max={10000}
                step={100}
                value={monthlyRevenue}
                onChange={(e) => setCfg((prev) => ({ ...prev, monthlyRevenue: Number(e.target.value) }))}
                className="w-full accent-emerald-500"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-zinc-300">
                <label htmlFor="fin-living">Personal Living Expenses (Food, Shelter, Phone):</label>
                <span className="text-zinc-300 font-bold">${livingCosts.toLocaleString()} AUD/mo</span>
              </div>
              <input
                id="fin-living"
                type="range"
                min={800}
                max={3000}
                step={50}
                value={livingCosts}
                onChange={(e) => setCfg((prev) => ({ ...prev, livingCosts: Number(e.target.value) }))}
                className="w-full accent-zinc-500"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-zinc-300">
                <label htmlFor="fin-ops">Deductible Business Ops (Domain, Hosting, SIM):</label>
                <span className="text-cyan-400 font-bold">${hostingAndTools.toLocaleString()} AUD/mo</span>
              </div>
              <input
                id="fin-ops"
                type="range"
                min={0}
                max={500}
                step={5}
                value={hostingAndTools}
                onChange={(e) => setCfg((prev) => ({ ...prev, hostingAndTools: Number(e.target.value) }))}
                className="w-full accent-cyan-500"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-zinc-300">
                <label htmlFor="fin-boat-pct">Boat Fund Reinvestment Ratio:</label>
                <span className="text-amber-400 font-bold">{boatFundPercent}%</span>
              </div>
              <input
                id="fin-boat-pct"
                type="range"
                min={10}
                max={65}
                step={5}
                value={boatFundPercent}
                onChange={(e) => setCfg((prev) => ({ ...prev, boatFundPercent: Number(e.target.value) }))}
                className="w-full accent-amber-500"
              />
            </div>

            <div className="space-y-1.5 pt-2 border-t border-zinc-900">
              <div className="flex justify-between text-zinc-300">
                <label htmlFor="fin-iawo">FY 2026–27 Instant Asset Write-Off (&lt;$20k/asset):</label>
                <span className="text-emerald-400 font-bold">
                  ${annualInstantWriteOffCapex.toLocaleString()} AUD/yr
                </span>
              </div>
              <input
                id="fin-iawo"
                type="range"
                min={0}
                max={19999}
                step={250}
                value={annualInstantWriteOffCapex}
                onChange={(e) =>
                  setCfg((prev) => ({ ...prev, annualInstantWriteOffCapex: Number(e.target.value) }))
                }
                className="w-full accent-emerald-500"
              />
              <div className="flex flex-wrap items-center justify-between gap-1 text-[10px]">
                <span className="text-zinc-500">Permanent 1 July 2026 business hardware deduction:</span>
                <div className="flex items-center gap-1">
                  {[
                    { label: '$0', val: 0 },
                    { label: '$1,250 Rig', val: 1250 },
                    { label: '$2,750 Solar+IT', val: 2750 },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      aria-pressed={annualInstantWriteOffCapex === preset.val}
                      onClick={() =>
                        setCfg((prev) => ({ ...prev, annualInstantWriteOffCapex: preset.val }))
                      }
                      className={`px-2 py-0.5 rounded border transition-colors ${
                        annualInstantWriteOffCapex === preset.val
                          ? 'bg-zinc-800 border-emerald-500/60 text-emerald-300 font-bold'
                          : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-4 font-mono text-xs">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <h3 className="text-xs font-bold text-white flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span>Reinvestment Split &amp; FY 2026–27 ATO Reserve</span>
            </h3>
            <span className="text-[11px] text-zinc-500">Australian Sole Trader</span>
          </div>

          <div className="space-y-2.5">
            <div className="flex justify-between py-1.5 border-b border-zinc-900 text-zinc-400">
              <span>Gross Client Revenue:</span>
              <span className="text-white font-bold">${monthlyRevenue.toLocaleString()} AUD</span>
            </div>

            <div className="flex justify-between py-1.5 border-b border-zinc-900 text-zinc-400">
              <span>Living (${livingCosts.toLocaleString()}) + Business Ops (${hostingAndTools.toLocaleString()}):</span>
              <span className="text-zinc-300">-${projection.totalExpenses.toLocaleString()} AUD</span>
            </div>

            <div className="flex justify-between py-1.5 border-b border-zinc-900 text-zinc-400">
              <span>ATO Income Tax + 2% Medicare Reserve ({projection.tax.marginalRatePercent}% bracket):</span>
              <span className="text-amber-400">-${projection.tax.monthlyTaxReserveAud.toLocaleString()} AUD</span>
            </div>

            {projection.instantWriteOffCapexAud > 0 && (
              <div className="flex justify-between py-1.5 border-b border-zinc-900 text-emerald-300">
                <span>Instant Write-Off Tax Saved (${projection.instantWriteOffCapexAud.toLocaleString()} capex):</span>
                <span className="font-bold">
                  +${projection.instantWriteOffTaxSavingAud.toLocaleString()} AUD/yr
                </span>
              </div>
            )}

            <div className="flex justify-between py-1.5 border-b border-zinc-900 text-zinc-400">
              <span>Sailing HQ Dedicated Allocation ({boatFundPercent}%):</span>
              <span className="text-amber-400 font-bold">+${projection.boatFundMonthlyAud.toLocaleString()} AUD</span>
            </div>

            <div className="flex justify-between py-1.5 border-b border-zinc-900 text-zinc-400">
              <span>Current Synced Sailing HQ Escrow:</span>
              <span className="text-cyan-400">${ledgerSummary.totalFundAud.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} AUD</span>
            </div>

            <div className="flex justify-between py-1.5 text-white font-bold pt-2">
              <span>Liquid Business Buffer Reserve:</span>
              <span className="text-emerald-400">+${projection.cashReserveBufferAud.toLocaleString()} AUD</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
            <div className="p-2.5 rounded bg-zinc-900 border border-zinc-800">
              <span className="text-[10px] text-zinc-500 block uppercase">Quarterly ATO Reserve</span>
              <span className="text-sm font-bold text-amber-400">
                ${quarterlyTaxReserveAud.toLocaleString()} AUD
              </span>
            </div>
            <div className="p-2.5 rounded bg-zinc-900 border border-zinc-800">
              <span className="text-[10px] text-zinc-500 block uppercase">12-Month Boat Inflow</span>
              <span className="text-sm font-bold text-cyan-400">
                +${annualBoatEscrowAdditionAud.toLocaleString()} AUD
              </span>
            </div>
            <div className="p-2.5 rounded bg-zinc-900 border border-zinc-800">
              <span className="text-[10px] text-zinc-500 block uppercase">Projected 12m Escrow</span>
              <span className="text-sm font-bold text-emerald-400">
                ${projected12MonthEscrowAud.toLocaleString()} AUD
              </span>
            </div>
          </div>

          <div className="p-3 rounded bg-zinc-900/60 border border-zinc-800 text-[11px] text-zinc-400 font-sans leading-relaxed">
            <strong className="text-emerald-400 font-mono">FY 2026–27 Sole Trader Note: </strong>
            Tax is calculated on net annualised business profit (${projection.tax.annualTaxableIncomeAud.toLocaleString()} AUD after deductible ops{projection.instantWriteOffCapexAud > 0 ? ` and $${projection.instantWriteOffCapexAud.toLocaleString()} instant asset write-off` : ''}) using the $18,200 threshold, 15% bracket to $45k, 30% to $135k, 2% Medicare levy, and permanent $20,000 per-asset Instant Asset Write-Off (assets must be first used or installed ready for use by 30 June 2027; keep digital receipts for 5 years).
          </div>
        </div>
      </div>

      {/* FY 2026-27 ATO Quarterly BAS & PAYG Schedule */}
      <div className="p-5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-3 font-mono text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-zinc-800">
          <h3 className="text-xs font-bold text-white">
            FY 2026–27 ATO Quarterly BAS &amp; PAYG Reserve Calendar
          </h3>
          <span className="text-[11px] text-zinc-400">
            Target quarterly set-aside: <strong className="text-amber-400">${Math.round(projection.tax.totalAnnualTaxAud / 4).toLocaleString()} AUD</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { q: 'Q1', period: '1 Jul – 30 Sep 2026', due: '28 Oct 2026', note: '+2 wk online myGov extension' },
            { q: 'Q2', period: '1 Oct – 31 Dec 2026', due: '1 Mar 2027', note: '28 Feb Sun rollover · no ext.' },
            { q: 'Q3', period: '1 Jan – 31 Mar 2027', due: '28 Apr 2027', note: '+2 wk online myGov extension' },
            { q: 'Q4', period: '1 Apr – 30 Jun 2027', due: '28 Jul 2027', note: 'Assets installed by 30 Jun' },
          ].map((item) => (
            <div key={item.q} className="p-3 rounded bg-zinc-900/70 border border-zinc-800 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-emerald-400 font-bold">{item.q}</span>
                <span className="text-white font-bold">{item.due}</span>
              </div>
              <div className="text-[11px] text-zinc-400">{item.period}</div>
              <div className="text-[10px] text-zinc-500 font-sans">{item.note}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
