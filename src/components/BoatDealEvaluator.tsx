import React, { useState } from 'react';
import {
  Compass,
  AlertTriangle,
  Calculator,
  RotateCcw,
  Target,
  Check,
  Download,
  FileDown,
} from 'lucide-react';
import { BOAT_SCENARIOS, SAILING_FUND_LEDGER } from '../data/masterRebuildData';
import { SailingFundEntry } from '../types';
import { usePersistedState } from '../hooks/usePersistedState';
import {
  calculateBoatTrueCost,
  recalculateSailingLedger,
} from '../utils/ausaiCalculators';
import { triggerTextDownload } from '../utils/executiveExport';
import { downloadVesselCostPdf } from '../utils/pdfExport';

interface BoatEvaluatorConfig {
  boatName: string;
  askingPrice: number;
  hauloutCost: number;
  antifoulCost: number;
  seacocksCost: number;
  riggingCost: number;
  safetyGearCost: number;
  qRegoInsurance: number;
  monthlyStorage: number;
}

const DEFAULT_BOAT_CONFIG: BoatEvaluatorConfig = {
  boatName: 'Compass 28 / Duncanson 29 Prospect',
  askingPrice: 3500,
  hauloutCost: 950,
  antifoulCost: 750,
  seacocksCost: 600,
  riggingCost: 1800,
  safetyGearCost: 850,
  qRegoInsurance: 878, // $428 MSQ 6.01-10m + ~$450 third-party marine liability
  monthlyStorage: 450,
};

export const BoatDealEvaluator: React.FC = () => {
  const [cfg, setCfg] = usePersistedState<BoatEvaluatorConfig>(
    'boat_evaluator_config',
    DEFAULT_BOAT_CONFIG
  );
  const [ledgerEntries] = usePersistedState<SailingFundEntry[]>(
    'sailing_fund',
    SAILING_FUND_LEDGER
  );
  const [, setBoatTargetAud] = usePersistedState<number>('boat_target_aud', 9200);
  const [syncedNotice, setSyncedNotice] = useState<boolean>(false);
  const [pdfNotice, setPdfNotice] = useState<string | null>(null);

  const {
    boatName,
    askingPrice,
    hauloutCost,
    antifoulCost,
    seacocksCost,
    riggingCost,
    safetyGearCost,
    qRegoInsurance,
    monthlyStorage,
  } = cfg;

  const escrowTotal = recalculateSailingLedger(ledgerEntries).totalFundAud;
  const cost = calculateBoatTrueCost({ ...cfg, currentEscrowAud: escrowTotal });

  const handleSyncTarget = () => {
    setBoatTargetAud(cost.initialUpfrontFloatCost);
    setSyncedNotice(true);
    setTimeout(() => setSyncedNotice(false), 2500);
  };

  const handleExportReport = () => {
    const today = new Date().toISOString().substring(0, 10);
    const md = [
      `# AusAI Sailing HQ — Vessel True-Cost Report`,
      ``,
      `- **Vessel Prospect:** ${boatName}`,
      `- **Date:** ${today}`,
      `- **Jurisdiction:** Moreton Bay / Maritime Safety Queensland (MSQ 2026–27)`,
      ``,
      `## Acquisition & Mandatory Refit Breakdown`,
      ``,
      `| Line Item | Estimate (AUD) |`,
      `| --- | ---: |`,
      `| Nominal Asking Price | $${askingPrice.toLocaleString()} |`,
      `| Slipway Haulout & Pressure Wash | $${hauloutCost.toLocaleString()} |`,
      `| Antifouling Paint & Anodes | $${antifoulCost.toLocaleString()} |`,
      `| Through-Hull Seacocks & Fittings | $${seacocksCost.toLocaleString()} |`,
      `| Standing Rigging Check / Renewal | $${riggingCost.toLocaleString()} |`,
      `| MSQ Mandatory Safety Gear | $${safetyGearCost.toLocaleString()} |`,
      `| MSQ 2026–27 Rego + 3rd-Party Liability | $${qRegoInsurance.toLocaleString()} |`,
      `| **Total Upfront Capital to Float** | **$${cost.initialUpfrontFloatCost.toLocaleString()}** |`,
      `| **Recommended 20% Safety Reserve Target** | **$${cost.recommendedReserveTarget.toLocaleString()}** |`,
      ``,
      `## Year-1 Carrying Cost & Live Escrow Sync`,
      ``,
      `- **Monthly Mooring / Storage:** $${monthlyStorage.toLocaleString()} AUD/mo ($${(monthlyStorage * 12).toLocaleString()} AUD/yr)`,
      `- **Year 1 Total Outlay:** $${cost.totalYearOneCost.toLocaleString()} AUD`,
      `- **Current Synced Sailing HQ Escrow:** $${escrowTotal.toFixed(2)} AUD`,
      `- **Remaining Gap to Float:** $${Math.round(cost.escrowGapToFloat).toLocaleString()} AUD`,
      `- **Remaining Gap to 20% Safe Reserve:** $${Math.round(cost.escrowGapToSafeReserve).toLocaleString()} AUD`,
      ``,
      `> Note: MSQ 2026–27 6.01–10.00m rego is $427.95/yr standard ($227.25/yr concession). QLD Recreational Marine Driver Licence (RMDL, required for >4.5kW / >6hp auxiliary engines) is $132.40 AUD one-time for life + ~$300–$500 private BoatSafe course. State MSQ buoy mooring authorities average ~$133.57/m/yr (~$100/mo for 9m) vs ~$571/mo for Scarborough marina wet berths.`,
    ].join('\n');
    const safeSlug = boatName.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'Vessel';
    triggerTextDownload(md + '\n', `AusAI_Vessel_Cost_${safeSlug}_${today}.md`, 'text/markdown;charset=utf-8');
  };

  const handleDownloadPdf = () => {
    const result = downloadVesselCostPdf({
      boatName,
      askingPrice,
      hauloutCost,
      antifoulCost,
      seacocksCost,
      riggingCost,
      safetyGearCost,
      qRegoInsurance,
      monthlyStorage,
      escrowTotalAud: escrowTotal,
      initialUpfrontFloatCost: cost.initialUpfrontFloatCost,
      recommendedReserveTarget: cost.recommendedReserveTarget,
      totalYearOneCost: cost.totalYearOneCost,
      escrowGapToFloat: cost.escrowGapToFloat,
      escrowGapToSafeReserve: cost.escrowGapToSafeReserve,
    });
    setPdfNotice(`Downloaded ${result.filename} (${result.pageCount}p · ${result.sizeKb} KB)`);
    setTimeout(() => setPdfNotice(null), 4000);
  };

  const getRiskTextClass = (rating: string) => {
    switch (rating) {
      case 'EXTREME':
        return 'text-red-400';
      case 'HIGH':
        return 'text-amber-400';
      case 'MODERATE':
        return 'text-cyan-400';
      case 'LOW':
        return 'text-emerald-400';
      default:
        return 'text-zinc-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-5 rounded-lg bg-zinc-900/60 border border-zinc-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-cyan-400 mb-1">
              <Compass className="w-4 h-4" />
              <span>Maritime Asset Evaluation Engine</span>
            </div>
            <h2 className="text-lg font-bold text-white">
              Total Cost to Legal, Safe, Floating &amp; Liveable
            </h2>
            <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
              Never evaluate a sailboat on asking price alone. Compare true Moreton Bay acquisition outlays including MSQ 2026–27 registration ($427.95 standard / $227.25 concession for 6–10m), mandatory safety gear, slipway refit, and live escrow gap.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="text-xs font-mono text-cyan-400">
              Sweet Spot: 28–32ft Solid GRP Sloop
            </span>
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="px-3 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs font-mono flex items-center space-x-1.5 transition-colors whitespace-nowrap"
              title="Export Vessel Cost Report as A4 PDF"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Export .PDF</span>
            </button>
            <button
              type="button"
              onClick={handleExportReport}
              className="px-2.5 py-1.5 rounded bg-zinc-950 border border-zinc-800 hover:border-zinc-700 text-cyan-400 text-xs font-mono flex items-center space-x-1 transition-colors whitespace-nowrap"
              title="Export Vessel Cost Report as Markdown"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export .MD</span>
            </button>
            <button
              type="button"
              onClick={() => setCfg(DEFAULT_BOAT_CONFIG)}
              aria-label="Reset boat evaluator baseline"
              title="Reset Boat Baseline"
              className="p-1.5 rounded bg-zinc-950 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-zinc-200 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        {pdfNotice && (
          <div className="mt-3 pt-2.5 border-t border-zinc-800/80 text-xs font-mono text-emerald-400">
            {pdfNotice}
          </div>
        )}
      </div>

      {/* Scenario Breakdown Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {BOAT_SCENARIOS.map((sc, idx) => (
          <div
            key={idx}
            className="p-5 rounded-lg bg-zinc-950 border border-zinc-800 flex flex-col justify-between space-y-4 hover:border-zinc-700 transition-colors"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs font-mono mb-2">
                <span className="text-zinc-500">{sc.scenario}</span>
                <span className={`font-semibold ${getRiskTextClass(sc.riskRating)}`}>
                  {sc.riskRating} Risk
                </span>
              </div>

              <h3 className="text-base font-bold text-white">{sc.name}</h3>
              <p className="text-xs font-mono text-emerald-400 mt-1">Asking: {sc.priceRangeAud}</p>

              <div className="mt-3 space-y-2 text-xs">
                <div>
                  <span className="text-zinc-500 text-[11px] block font-mono">Hull Construction</span>
                  <span className="text-zinc-300">{sc.hullType}</span>
                </div>

                <div>
                  <span className="text-zinc-500 text-[11px] block font-mono">Typical Defects Encountered</span>
                  <ul className="list-disc list-inside text-zinc-400 text-[11px] space-y-0.5 mt-1">
                    {sc.typicalDefects.map((def, dIdx) => (
                      <li key={dIdx} className="leading-tight">
                        {def}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-zinc-800/80 space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-zinc-500">True Float Outlay:</span>
                <span className="text-white font-bold">${sc.totalToFloatUsableAud.toLocaleString()} AUD</span>
              </div>
              <div className="p-2.5 rounded bg-zinc-900/80 border border-zinc-800 text-[11px] text-zinc-300">
                <span className="font-bold font-mono text-zinc-200">Verdict: </span>
                {sc.verdict}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Total Cost to Float Calculator */}
      <div className="p-5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-800">
          <div className="flex items-center space-x-2">
            <Calculator className="w-4 h-4 text-cyan-400" />
            <h3 className="text-xs font-mono font-bold text-white">
              Interactive Boat True-Cost Evaluator (Moreton Bay / QLD)
            </h3>
          </div>
          <span className="text-[11px] font-mono text-zinc-500">
            Synced with Sailing HQ Escrow (${escrowTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} AUD)
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Controls Column 1 */}
          <div className="space-y-3 text-xs font-mono">
            <div>
              <label htmlFor="boat-name" className="text-zinc-400 text-[11px] block mb-1">
                Prospect Vessel Name
              </label>
              <input
                id="boat-name"
                type="text"
                value={boatName}
                onChange={(e) => setCfg((prev) => ({ ...prev, boatName: e.target.value }))}
                className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-zinc-200 focus:outline-none focus:border-cyan-500/60"
              />
            </div>

            <div>
              <div className="flex justify-between text-zinc-300 mb-1">
                <label htmlFor="boat-asking">Asking Purchase Price:</label>
                <span className="text-emerald-400 font-bold">${askingPrice.toLocaleString()} AUD</span>
              </div>
              <input
                id="boat-asking"
                type="range"
                min={0}
                max={15000}
                step={250}
                value={askingPrice}
                onChange={(e) => setCfg((prev) => ({ ...prev, askingPrice: Number(e.target.value) }))}
                className="w-full accent-emerald-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-zinc-300 mb-1">
                <label htmlFor="boat-haulout">Slipway Haulout &amp; Pressure Wash:</label>
                <span className="text-cyan-400">${hauloutCost.toLocaleString()} AUD</span>
              </div>
              <input
                id="boat-haulout"
                type="range"
                min={500}
                max={2500}
                step={50}
                value={hauloutCost}
                onChange={(e) => setCfg((prev) => ({ ...prev, hauloutCost: Number(e.target.value) }))}
                className="w-full accent-cyan-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-zinc-300 mb-1">
                <label htmlFor="boat-antifoul">Antifouling Paint &amp; Anodes:</label>
                <span className="text-cyan-400">${antifoulCost.toLocaleString()} AUD</span>
              </div>
              <input
                id="boat-antifoul"
                type="range"
                min={300}
                max={2000}
                step={50}
                value={antifoulCost}
                onChange={(e) => setCfg((prev) => ({ ...prev, antifoulCost: Number(e.target.value) }))}
                className="w-full accent-cyan-500"
              />
            </div>
          </div>

          {/* Controls Column 2 */}
          <div className="space-y-3 text-xs font-mono">
            <div>
              <div className="flex justify-between text-zinc-300 mb-1">
                <label htmlFor="boat-seacocks">Through-Hull Seacocks &amp; Fittings:</label>
                <span className="text-cyan-400">${seacocksCost.toLocaleString()} AUD</span>
              </div>
              <input
                id="boat-seacocks"
                type="range"
                min={200}
                max={1500}
                step={50}
                value={seacocksCost}
                onChange={(e) => setCfg((prev) => ({ ...prev, seacocksCost: Number(e.target.value) }))}
                className="w-full accent-cyan-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-zinc-300 mb-1">
                <label htmlFor="boat-rigging">Standing Rigging Renewal / Check:</label>
                <span className="text-cyan-400">${riggingCost.toLocaleString()} AUD</span>
              </div>
              <input
                id="boat-rigging"
                type="range"
                min={500}
                max={5000}
                step={100}
                value={riggingCost}
                onChange={(e) => setCfg((prev) => ({ ...prev, riggingCost: Number(e.target.value) }))}
                className="w-full accent-cyan-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-zinc-300 mb-1">
                <label htmlFor="boat-safety">MSQ Mandatory Safety Gear:</label>
                <span className="text-cyan-400">${safetyGearCost.toLocaleString()} AUD</span>
              </div>
              <input
                id="boat-safety"
                type="range"
                min={400}
                max={2000}
                step={50}
                value={safetyGearCost}
                onChange={(e) => setCfg((prev) => ({ ...prev, safetyGearCost: Number(e.target.value) }))}
                className="w-full accent-cyan-500"
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-1 text-zinc-300 mb-1">
                <label htmlFor="boat-rego">MSQ 2026–27 Rego + 3rd-Party Ins.:</label>
                <span className="text-cyan-400">${qRegoInsurance.toLocaleString()} AUD</span>
              </div>
              <input
                id="boat-rego"
                type="range"
                min={227}
                max={2200}
                step={1}
                value={qRegoInsurance}
                onChange={(e) => setCfg((prev) => ({ ...prev, qRegoInsurance: Number(e.target.value) }))}
                className="w-full accent-cyan-500"
              />
              <div className="flex items-center justify-between gap-2 mt-1 text-[10px]">
                <span className="text-zinc-500">6–10m MSQ + ~$450 3rd-party:</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setCfg((prev) => ({ ...prev, qRegoInsurance: 878 }))}
                    className={`px-2 py-0.5 rounded border transition-colors ${
                      qRegoInsurance === 878
                        ? 'bg-zinc-800 border-cyan-500/60 text-cyan-300 font-bold'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    Standard ($878)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCfg((prev) => ({ ...prev, qRegoInsurance: 677 }))}
                    className={`px-2 py-0.5 rounded border transition-colors ${
                      qRegoInsurance === 677
                        ? 'bg-zinc-800 border-emerald-500/60 text-emerald-300 font-bold'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    Concession ($677)
                  </button>
                </div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-zinc-300 mb-1">
                <label htmlFor="boat-storage">Monthly Mooring / Hardstand Storage:</label>
                <span className="text-amber-400">${monthlyStorage.toLocaleString()} AUD/mo</span>
              </div>
              <input
                id="boat-storage"
                type="range"
                min={0}
                max={1200}
                step={10}
                value={monthlyStorage}
                onChange={(e) => setCfg((prev) => ({ ...prev, monthlyStorage: Number(e.target.value) }))}
                className="w-full accent-amber-500"
              />
              <div className="flex flex-wrap items-center justify-between gap-1 mt-1 text-[10px]">
                <span className="text-zinc-500">Moreton Bay 2026 benchmarks:</span>
                <div className="flex items-center gap-1">
                  {[
                    { label: 'Anchor ($0)', val: 0 },
                    { label: 'MSQ Mooring ($100)', val: 100 },
                    { label: 'Marina ($571)', val: 571 },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      aria-pressed={monthlyStorage === preset.val}
                      onClick={() => setCfg((prev) => ({ ...prev, monthlyStorage: preset.val }))}
                      className={`px-2 py-0.5 rounded border transition-colors ${
                        monthlyStorage === preset.val
                          ? 'bg-zinc-800 border-amber-500/60 text-amber-300 font-bold'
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

          {/* Results Summary Column */}
          <div className="p-4 rounded bg-zinc-900/90 border border-zinc-800 flex flex-col justify-between space-y-4">
            <div>
              <span className="text-[11px] font-mono text-zinc-500">Assessment Result</span>
              <h4 className="text-sm font-bold text-white mt-1">{boatName}</h4>

              <div className="mt-4 space-y-2 font-mono text-xs">
                <div className="flex justify-between text-zinc-400">
                  <span>Nominal Purchase Price:</span>
                  <span>${askingPrice.toLocaleString()} AUD</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Mandatory Refit &amp; MSQ Items:</span>
                  <span>${cost.mandatoryRefitCost.toLocaleString()} AUD</span>
                </div>
                <div className="pt-2 border-t border-zinc-800 flex justify-between text-white font-bold">
                  <span>Upfront Capital to Float:</span>
                  <span className="text-emerald-400">${cost.initialUpfrontFloatCost.toLocaleString()} AUD</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Remaining Escrow Gap:</span>
                  <span className="text-amber-400">${cost.escrowGapToFloat.toLocaleString(undefined, { maximumFractionDigits: 0 })} AUD</span>
                </div>
                <div className="flex justify-between text-zinc-400 pt-1">
                  <span>Year 1 Total (with Storage):</span>
                  <span className="text-cyan-400 font-bold">${cost.totalYearOneCost.toLocaleString()} AUD</span>
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleSyncTarget}
                className="w-full py-2 px-3 rounded bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 font-mono text-xs font-semibold flex items-center justify-center space-x-1.5 transition-colors"
              >
                {syncedNotice ? <Check className="w-3.5 h-3.5" /> : <Target className="w-3.5 h-3.5" />}
                <span>
                  {syncedNotice
                    ? 'Synced to Escrow Fund & Simulator'
                    : `Set $${cost.initialUpfrontFloatCost.toLocaleString()} as Escrow Target`}
                </span>
              </button>

              <div className="p-3 rounded bg-zinc-950 border border-zinc-800 text-[11px] text-zinc-300 space-y-1.5">
                <span className="font-bold text-amber-400 font-mono flex items-center space-x-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Acquisition Reserve &amp; RMDL Rule</span>
                </span>
                <p>
                  Hold at least <strong>${cost.recommendedReserveTarget.toLocaleString()} AUD</strong> (20% buffer) before signing so slipway surprises never stall the refit.
                </p>
                <p className="text-zinc-400">
                  <strong>QLD RMDL (required &gt;4.5kW / 6hp):</strong> $132.40 TMR fee (valid for life, zero renewal) + ~$300–$500 BoatSafe course.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
