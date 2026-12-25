import React, { useState } from 'react';
import {
  Sailboat,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  FileCheck,
  RotateCcw,
  Copy,
  Check,
  Download,
  FileDown,
} from 'lucide-react';
import { MARINE_SURVEY_STAGES } from '../data/masterRebuildData';
import { usePersistedState } from '../hooks/usePersistedState';
import {
  calculateMarineSurveySummary,
  InspectionStatus,
} from '../utils/ausaiCalculators';
import { copyTextToClipboard } from '../utils/workspaceBackup';
import { triggerTextDownload } from '../utils/executiveExport';
import { downloadMarineSurveyPdf } from '../utils/pdfExport';

const DEFAULT_INSPECTIONS: Record<string, InspectionStatus> = {
  'surv-01': 'PASS',
  'surv-02': 'PASS',
  'surv-03': 'WARN',
  'surv-04': 'WARN',
  'surv-05': 'PASS',
  'surv-06': 'PASS',
  'surv-07': 'PASS',
  'surv-08': 'WARN',
};

export const MarineSurveyChecklist: React.FC = () => {
  const [inspections, setInspections] = usePersistedState<Record<string, InspectionStatus>>(
    'marine_survey_inspections',
    DEFAULT_INSPECTIONS
  );

  const [vesselName, setVesselName] = usePersistedState<string>(
    'marine_survey_vessel',
    'Compass 28 Prospect (Scarborough Hardstand)'
  );
  const [copiedReport, setCopiedReport] = useState<boolean>(false);
  const [pdfNotice, setPdfNotice] = useState<string | null>(null);

  const handleStatusChange = (id: string, newStatus: InspectionStatus) => {
    setInspections((prev) => ({ ...prev, [id]: newStatus }));
  };

  const summary = calculateMarineSurveySummary(MARINE_SURVEY_STAGES, inspections);

  const buildSurveyReportMarkdown = () => {
    const today = new Date().toISOString().substring(0, 10);
    const lines = [
      `# AusAI Pre-Purchase Marine Survey Scorecard`,
      '',
      `- **Vessel:** ${vesselName}`,
      `- **Inspection Date:** ${today}`,
      `- **Verdict:** **${summary.verdict}** (${summary.seaworthinessScore}% passed · ${summary.passCount} PASS, ${summary.warnCount} WARN, ${summary.failCount} FAIL)`,
      summary.blockersFailed.length > 0
        ? `- **CRITICAL VETO:** Failed blocker(s): ${summary.blockersFailed.map((b) => b.component).join(', ')}`
        : `- **Structural Blockers:** Zero mandatory blockers failed`,
      '',
      '| Stage | Status | Criticality | Component | Risk If Failed |',
      '| --- | --- | --- | --- | --- |',
      ...MARINE_SURVEY_STAGES.map(
        (stage) =>
          `| ${stage.stageNumber}. ${stage.stageName} | ${inspections[stage.id] || 'UNCHECKED'} | ${stage.criticality} | ${stage.component} | ${stage.failRisk.replace(/\|/g, '\\|')} |`
      ),
      '',
      '## MSQ Moreton Bay Compulsory Safety Equipment (2026)',
      '- **Smooth Waters (<0.5nm / Brisbane River):** V-Sheet, lifejackets, fire extinguisher (if powered), night torch (flares optional).',
      '- **Partially Smooth Waters (Open Moreton Bay):** Compulsory 2 red hand-held + 2 orange smoke flares (3-yr expiry), Level 100+ PFDs, V-Sheet, fire extinguisher.',
      '- **Beyond 2nm from Land / Offshore:** Compulsory AMSA-registered 406MHz digital EPIRB (PLB only allowed on craft <6m).',
    ];
    return lines.join('\n') + '\n';
  };

  const handleCopyReport = async () => {
    const ok = await copyTextToClipboard(buildSurveyReportMarkdown());
    if (ok) {
      setCopiedReport(true);
      setTimeout(() => setCopiedReport(false), 2000);
    }
  };

  const handleDownloadReport = () => {
    const slug = (vesselName || 'Vessel')
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 36);
    const today = new Date().toISOString().substring(0, 10);
    triggerTextDownload(
      buildSurveyReportMarkdown(),
      `AusAI_Marine_Survey_${slug || 'Vessel'}_${today}.md`,
      'text/markdown;charset=utf-8'
    );
  };

  const handleDownloadPdf = () => {
    const result = downloadMarineSurveyPdf({
      vesselName,
      stages: MARINE_SURVEY_STAGES,
      inspections,
      summary,
    });
    setPdfNotice(`Downloaded ${result.filename} (${result.pageCount}p · ${result.sizeKb} KB)`);
    setTimeout(() => setPdfNotice(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-5 rounded-lg bg-zinc-900/60 border border-zinc-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-cyan-400 mb-1">
              <Sailboat className="w-4 h-4" />
              <span>Maritime Survey &amp; Safety Verification</span>
            </div>
            <h2 className="text-lg font-bold text-white">
              Sailing HQ Pre-Purchase Survey Scorecard
            </h2>
            <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
              Inspect every structural bulkhead, keel joint, rigging swage, and seacock before committing to any vessel in Moreton Bay to avoid hidden disposal liabilities.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <span
              className={`font-bold ${
                summary.verdict === 'VETO'
                  ? 'text-red-400'
                  : summary.verdict === 'READY'
                  ? 'text-emerald-400'
                  : 'text-amber-400'
              }`}
            >
              {summary.verdict === 'VETO'
                ? 'Critical Blocker Failed'
                : `Survey Score: ${summary.seaworthinessScore}%`}
            </span>
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="px-3 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold flex items-center space-x-1.5 transition-colors whitespace-nowrap"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Export .PDF</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadReport}
              className="px-3 py-1.5 rounded bg-cyan-500/15 border border-cyan-500/40 hover:bg-cyan-500/25 text-cyan-300 flex items-center space-x-1.5 transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export .MD</span>
            </button>
            <button
              type="button"
              onClick={handleCopyReport}
              className="px-3 py-1.5 rounded bg-zinc-900 border border-zinc-700 hover:bg-zinc-800 text-zinc-200 flex items-center space-x-1.5 transition-colors whitespace-nowrap"
            >
              {copiedReport ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedReport ? 'Copied Summary' : 'Copy Report'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setInspections(DEFAULT_INSPECTIONS);
                setVesselName('Compass 28 Prospect (Scarborough Hardstand)');
              }}
              aria-label="Reset survey scorecard"
              title="Reset Survey Scorecard"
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

      {/* Telemetry Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono text-xs">
        <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800 space-y-1.5">
          <label htmlFor="survey-vessel-name" className="text-zinc-500 text-[11px] block">
            Target Vessel (Editable)
          </label>
          <input
            id="survey-vessel-name"
            type="text"
            value={vesselName}
            onChange={(e) => setVesselName(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs font-bold text-white focus:outline-none focus:border-cyan-500/60"
          />
          <span className="text-zinc-500 text-[11px] block">Solid GRP Pocket Cruiser</span>
        </div>

        <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800 space-y-1">
          <span className="text-zinc-500 text-[11px]">Passed Inspections</span>
          <div className="text-xl font-bold text-emerald-400">
            {summary.passCount} / {summary.totalItems}
          </div>
          <span className="text-zinc-500 text-[11px]">Structurally sound items</span>
        </div>

        <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800 space-y-1">
          <span className="text-zinc-500 text-[11px]">Attention Required</span>
          <div className="text-xl font-bold text-amber-400">{summary.warnCount} Items</div>
          <span className="text-zinc-500 text-[11px]">Manageable refit outlays</span>
        </div>

        <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800 space-y-1">
          <span className="text-zinc-500 text-[11px]">Failed Checkpoints</span>
          <div className={`text-xl font-bold ${summary.failCount > 0 ? 'text-red-400' : 'text-zinc-300'}`}>
            {summary.failCount} Failed
          </div>
          <span className="text-zinc-500 text-[11px]">
            {summary.blockersFailed.length > 0 ? 'Walk away from vessel' : 'Zero fatal hull defects'}
          </span>
        </div>
      </div>

      {/* Blocker Alert Banner */}
      {summary.blockersFailed.length > 0 && (
        <div
          role="alert"
          className="p-4 rounded-lg bg-red-950/40 border border-red-900/60 text-xs font-mono text-red-200 flex items-start space-x-3"
        >
          <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-bold text-red-400">Acquisition Veto Triggered</span>
            <p className="font-sans">
              This vessel failed {summary.blockersFailed.length} mandatory structural blocker(s):{' '}
              {summary.blockersFailed.map((b) => b.component).join(', ')}. Do not purchase or accept this vessel even for $0.
            </p>
          </div>
        </div>
      )}

      {/* Survey Checkpoints */}
      <div className="p-5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
          <h3 className="text-xs font-mono font-bold text-white flex items-center space-x-2">
            <FileCheck className="w-4 h-4 text-cyan-400" />
            <span>Inspection Checkpoints (Sounding, Rigging, Seacocks &amp; MSQ)</span>
          </h3>
          <span className="text-[11px] font-mono text-zinc-500">Select checkpoint status</span>
        </div>

        <div className="space-y-3">
          {MARINE_SURVEY_STAGES.map((item) => {
            const currentStatus = inspections[item.id] || 'UNCHECKED';

            return (
              <div
                key={item.id}
                className="p-4 rounded-lg bg-zinc-900/70 border border-zinc-800 hover:border-zinc-700 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2 text-[11px] font-mono text-zinc-400">
                    <span>
                      Stage {item.stageNumber}: {item.stageName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        item.criticality === 'BLOCKER' ? 'text-red-400 font-semibold' : 'text-zinc-400'
                      }
                    >
                      {item.criticality}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-white">{item.component}</h4>

                  <p className="text-[11px] text-zinc-300 leading-relaxed">
                    <strong className="text-zinc-200">Test: </strong>
                    {item.testProcedure}
                  </p>

                  <p className="text-[11px] text-zinc-400">
                    <strong className="text-emerald-400">Pass Criteria: </strong>
                    {item.passCriteria}
                  </p>

                  <p
                    className={`text-[11px] ${
                      currentStatus === 'FAIL'
                        ? 'text-red-300'
                        : currentStatus === 'WARN'
                        ? 'text-amber-300'
                        : 'text-zinc-500'
                    }`}
                  >
                    <strong
                      className={
                        currentStatus === 'FAIL'
                          ? 'text-red-400'
                          : currentStatus === 'WARN'
                          ? 'text-amber-400'
                          : 'text-zinc-400'
                      }
                    >
                      Failure Risk:{' '}
                    </strong>
                    {item.failRisk}
                  </p>
                </div>

                {/* Status Toggle Buttons */}
                <div className="flex items-center space-x-1.5 shrink-0 font-mono" role="group" aria-label={`Inspection status for ${item.component}`}>
                  <button
                    type="button"
                    aria-pressed={currentStatus === 'PASS'}
                    onClick={() => handleStatusChange(item.id, 'PASS')}
                    className={`px-3 py-1.5 rounded text-xs font-bold transition-colors flex items-center space-x-1 ${
                      currentStatus === 'PASS'
                        ? 'bg-emerald-500 text-zinc-950'
                        : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>PASS</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={currentStatus === 'WARN'}
                    onClick={() => handleStatusChange(item.id, 'WARN')}
                    className={`px-3 py-1.5 rounded text-xs font-bold transition-colors flex items-center space-x-1 ${
                      currentStatus === 'WARN'
                        ? 'bg-amber-500 text-zinc-950'
                        : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>WARN</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={currentStatus === 'FAIL'}
                    onClick={() => handleStatusChange(item.id, 'FAIL')}
                    className={`px-3 py-1.5 rounded text-xs font-bold transition-colors flex items-center space-x-1 ${
                      currentStatus === 'FAIL'
                        ? 'bg-red-500 text-white'
                        : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>FAIL</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Verified MSQ Moreton Bay Safety Equipment Reference */}
      <div className="p-5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-3 font-mono text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-zinc-800">
          <h3 className="text-xs font-bold text-white">
            MSQ Moreton Bay Compulsory Safety Equipment Zones (2026)
          </h3>
          <span className="text-[11px] text-zinc-500">msq.qld.gov.au · Beacon to Beacon</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="p-3.5 rounded bg-zinc-900/70 border border-zinc-800 space-y-1.5">
            <div className="text-emerald-400 font-bold">Smooth Waters</div>
            <p className="text-[11px] text-zinc-400 font-sans">
              Brisbane River, canals, and sheltered areas &lt;0.5nm from land.
            </p>
            <ul className="list-disc list-inside text-[11px] text-zinc-300 font-sans space-y-0.5">
              <li>V-Sheet &amp; night waterproof torch</li>
              <li>Lifejackets (Level 50 / 100+)</li>
              <li>Fire extinguisher (if powered)</li>
              <li>Flares &amp; EPIRB not compulsory</li>
            </ul>
          </div>

          <div className="p-3.5 rounded bg-zinc-900/70 border border-amber-500/30 space-y-1.5">
            <div className="text-amber-400 font-bold">Partially Smooth Waters</div>
            <p className="text-[11px] text-zinc-400 font-sans">
              Open Moreton Bay inside Bribie, Moreton, and Stradbroke islands.
            </p>
            <ul className="list-disc list-inside text-[11px] text-zinc-300 font-sans space-y-0.5">
              <li><strong>Compulsory flares:</strong> 2 red hand-held + 2 orange smoke (3-yr expiry)</li>
              <li>Level 100, 150, or 275 lifejackets</li>
              <li>V-Sheet, fire extinguisher, night torch</li>
            </ul>
          </div>

          <div className="p-3.5 rounded bg-zinc-900/70 border border-cyan-500/30 space-y-1.5">
            <div className="text-cyan-400 font-bold">Beyond 2nm / Offshore</div>
            <p className="text-[11px] text-zinc-400 font-sans">
              More than 2 nautical miles from any land or outside bay limits.
            </p>
            <ul className="list-disc list-inside text-[11px] text-zinc-300 font-sans space-y-0.5">
              <li><strong>Compulsory 406MHz digital EPIRB</strong> (AMSA-registered; PLB only &lt;6m)</li>
              <li>In-date red + orange distress flares</li>
              <li>Level 100+ PFDs, V-Sheet &amp; chart/compass</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
