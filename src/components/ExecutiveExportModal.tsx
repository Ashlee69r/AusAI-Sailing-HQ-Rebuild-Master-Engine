import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileCode2,
  FileDown,
  FileText,
  X,
} from 'lucide-react';
import {
  KANBAN_TASKS,
  SAILING_FUND_LEDGER,
} from '../data/masterRebuildData';
import type { KanbanTask, OutreachLogEntry, SailingFundEntry } from '../types';
import type { InspectionStatus } from '../utils/ausaiCalculators';
import { usePersistedState } from '../hooks/usePersistedState';
import { copyTextToClipboard } from '../utils/workspaceBackup';
import {
  buildExecutiveRoadmapPackage,
  DEFAULT_EXPORT_OPTIONS,
  formatExecutivePackageJson,
  formatExecutivePackageMarkdown,
  getExecutiveExportFilename,
  triggerTextDownload,
  type ExecutiveExportFormat,
  type ExecutiveExportOptions,
} from '../utils/executiveExport';
import {
  generateExecutiveReportPdf,
  triggerBinaryDownload,
} from '../utils/pdfExport';

export type ModalExportFormat = ExecutiveExportFormat | 'pdf';

interface FinancialPersistedConfig {
  selectedScenarioId: string;
  monthlyRevenue: number;
  livingCosts: number;
  hostingAndTools: number;
  boatFundPercent: number;
  annualInstantWriteOffCapex?: number;
}

interface ExecutiveExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultFormat?: ModalExportFormat;
}

export const ExecutiveExportModal: React.FC<ExecutiveExportModalProps> = ({
  isOpen,
  onClose,
  defaultFormat = 'markdown',
}) => {
  const [format, setFormat] = useState<ModalExportFormat>(defaultFormat);
  const [options, setOptions] = useState<ExecutiveExportOptions>(DEFAULT_EXPORT_OPTIONS);
  const [copied, setCopied] = useState<boolean>(false);
  const [downloadMessage, setDownloadMessage] = useState<string | null>(null);

  const [kanbanTasks] = usePersistedState<KanbanTask[]>('kanban_tasks', KANBAN_TASKS);
  const [todayCompleted] = usePersistedState<Record<string, boolean>>('today_actions', {
    't-1': false,
    't-2': false,
    't-3': false,
    't-4': false,
    't-5': false,
  });
  const [sevenDayCompleted] = usePersistedState<Record<string, boolean>>('seven_day_completed', {});
  const [sailingLedger] = usePersistedState<SailingFundEntry[]>('sailing_fund', SAILING_FUND_LEDGER);
  const [boatTargetAud] = usePersistedState<number>('boat_target_aud', 9200);
  const [storageCompletedRules] = usePersistedState<Record<string, boolean>>(
    'storage_completed_rules',
    {}
  );
  const [financialCfg] = usePersistedState<FinancialPersistedConfig>('financial_simulator_config', {
    selectedScenarioId: 'fin-02',
    monthlyRevenue: 3200,
    livingCosts: 1350,
    hostingAndTools: 65,
    boatFundPercent: 35,
    annualInstantWriteOffCapex: 0,
  });
  const [marineSurveyVessel] = usePersistedState<string>(
    'marine_survey_vessel',
    'Compass 28 Prospect (Scarborough Hardstand)'
  );
  const [marineSurveyInspections] = usePersistedState<Record<string, InspectionStatus>>(
    'marine_survey_inspections',
    {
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
  const [outreachLog] = usePersistedState<OutreachLogEntry[]>('outreach_log', []);

  useEffect(() => {
    if (!isOpen) return;
    setFormat(defaultFormat);
    setDownloadMessage(null);
    setCopied(false);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, defaultFormat, onClose]);

  const hasAnySection =
    options.includeExecutiveSummary ||
    options.includeLiveMetrics ||
    options.includeExecutionRoadmap;

  const pkg = useMemo(
    () =>
      buildExecutiveRoadmapPackage(
        {
          kanbanTasks,
          todayCompleted,
          sevenDayCompleted,
          sailingLedger,
          boatTargetAud,
          storageCompletedRules,
          financialConfig: {
            monthlyRevenue: financialCfg.monthlyRevenue,
            livingCosts: financialCfg.livingCosts,
            hostingAndTools: financialCfg.hostingAndTools,
            boatFundPercent: financialCfg.boatFundPercent,
            annualInstantWriteOffCapex: financialCfg.annualInstantWriteOffCapex ?? 0,
          },
          marineSurveyVessel,
          marineSurveyInspections,
          outreachLog,
        },
        options
      ),
    [
      kanbanTasks,
      todayCompleted,
      sevenDayCompleted,
      sailingLedger,
      boatTargetAud,
      storageCompletedRules,
      financialCfg.monthlyRevenue,
      financialCfg.livingCosts,
      financialCfg.hostingAndTools,
      financialCfg.boatFundPercent,
      financialCfg.annualInstantWriteOffCapex,
      marineSurveyVessel,
      marineSurveyInspections,
      outreachLog,
      options,
    ]
  );

  const outputText = useMemo(() => {
    if (!hasAnySection) return '';
    return format === 'json'
      ? formatExecutivePackageJson(pkg)
      : formatExecutivePackageMarkdown(pkg);
  }, [format, pkg, hasAnySection]);

  const pdfPreview = useMemo(() => {
    if (!isOpen || !hasAnySection || format !== 'pdf') return null;
    return generateExecutiveReportPdf(pkg);
  }, [isOpen, hasAnySection, format, pkg]);

  if (!isOpen) return null;

  const filename =
    format === 'pdf'
      ? (pdfPreview?.filename ?? `AusAI_Executive_Report_${pkg.exportedAt.substring(0, 10)}.pdf`)
      : getExecutiveExportFilename(format, pkg.exportedAt);
  const sizeKb =
    format === 'pdf'
      ? (pdfPreview?.sizeKb ?? '0.0')
      : (new Blob([outputText]).size / 1024).toFixed(1);
  const lineCount = outputText ? outputText.split('\n').length : 0;

  const toggleOption = (key: keyof ExecutiveExportOptions) => {
    setDownloadMessage(null);
    setOptions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleDownload = () => {
    if (!hasAnySection) return;
    if (format === 'pdf') {
      const built = pdfPreview ?? generateExecutiveReportPdf(pkg);
      triggerBinaryDownload(built.bytes, built.filename, 'application/pdf');
      setDownloadMessage(
        `Downloaded ${built.filename} (${built.sizeKb} KB, ${built.pageCount} page${built.pageCount === 1 ? '' : 's'}) for offline review.`
      );
      return;
    }
    const mimeType =
      format === 'markdown' ? 'text/markdown;charset=utf-8' : 'application/json;charset=utf-8';
    triggerTextDownload(outputText, filename, mimeType);
    setDownloadMessage(`Downloaded ${filename} (${sizeKb} KB) for offline review.`);
  };

  const handleCopy = async () => {
    if (!hasAnySection) return;
    const ok = await copyTextToClipboard(outputText);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="exec-export-modal-title"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-zinc-800 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="text-[11px] font-mono text-emerald-400">
              Offline Review Package Builder
            </div>
            <h3 id="exec-export-modal-title" className="text-base font-bold text-white mt-0.5">
              Export Executive Dashboard &amp; Roadmap
            </h3>
            <p className="text-xs text-zinc-400 mt-1">
              Packages your live operational metrics, strategic directives, 7-day blueprint, revenue ladder, and macro horizons into a portable offline file.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="p-1.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Format & Section Controls */}
        <div className="px-5 py-3.5 border-b border-zinc-800/80 bg-zinc-900/40 space-y-3 text-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
            <div
              className="inline-flex flex-wrap items-center gap-1 bg-zinc-950 p-1 rounded border border-zinc-800 w-fit font-mono"
              role="group"
              aria-label="Export package format"
            >
              <button
                type="button"
                aria-pressed={format === 'pdf'}
                onClick={() => {
                  setFormat('pdf');
                  setDownloadMessage(null);
                }}
                className={`px-2.5 py-1.5 rounded flex items-center space-x-1.5 transition-colors whitespace-nowrap ${
                  format === 'pdf'
                    ? 'bg-zinc-800 text-amber-400 font-bold'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>PDF Report (.pdf)</span>
              </button>
              <button
                type="button"
                aria-pressed={format === 'markdown'}
                onClick={() => {
                  setFormat('markdown');
                  setDownloadMessage(null);
                }}
                className={`px-2.5 py-1.5 rounded flex items-center space-x-1.5 transition-colors whitespace-nowrap ${
                  format === 'markdown'
                    ? 'bg-zinc-800 text-emerald-400 font-bold'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Markdown (.md)</span>
              </button>
              <button
                type="button"
                aria-pressed={format === 'json'}
                onClick={() => {
                  setFormat('json');
                  setDownloadMessage(null);
                }}
                className={`px-2.5 py-1.5 rounded flex items-center space-x-1.5 transition-colors whitespace-nowrap ${
                  format === 'json'
                    ? 'bg-zinc-800 text-cyan-400 font-bold'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <FileCode2 className="w-3.5 h-3.5" />
                <span>JSON (.json)</span>
              </button>
            </div>

            <div className="font-mono text-[11px] text-zinc-400 whitespace-nowrap">
              {format === 'pdf'
                ? `${filename} · ${sizeKb} KB · ${pdfPreview?.pageCount ?? 0}p (A4)`
                : `${filename} · ${sizeKb} KB · ${lineCount} lines`}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] text-zinc-300">
            <label className="inline-flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={options.includeExecutiveSummary}
                onChange={() => toggleOption('includeExecutiveSummary')}
                className="accent-emerald-500"
              />
              <span>Include Executive Summary &amp; Stack</span>
            </label>
            <label className="inline-flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={options.includeLiveMetrics}
                onChange={() => toggleOption('includeLiveMetrics')}
                className="accent-emerald-500"
              />
              <span>Include Live Pulse &amp; Escrow Snapshot</span>
            </label>
            <label className="inline-flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={options.includeExecutionRoadmap}
                onChange={() => toggleOption('includeExecutionRoadmap')}
                className="accent-emerald-500"
              />
              <span>Include Execution Roadmap</span>
            </label>
          </div>
        </div>

        {/* Live Preview Pane */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 bg-zinc-950">
          {!hasAnySection ? (
            <div className="h-56 flex items-center justify-center rounded-lg border border-dashed border-zinc-800 text-xs font-mono text-zinc-500 p-4 text-center">
              Select at least one section above to generate an offline review package.
            </div>
          ) : format === 'pdf' ? (
            <div
              aria-label="Print-ready PDF report summary"
              className="space-y-4 rounded-lg bg-zinc-900/60 border border-zinc-800 p-5 text-xs"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-zinc-800">
                <div>
                  <div className="font-mono text-[11px] text-amber-400">
                    A4 Vector PDF Ready · Zero Server Upload
                  </div>
                  <h4 className="text-sm font-bold text-white mt-0.5">
                    {pkg.application} — Executive Report
                  </h4>
                </div>
                <div className="font-mono text-[11px] text-zinc-300 bg-zinc-950 border border-zinc-800 px-3 py-1.5 rounded w-fit">
                  {pdfPreview?.pageCount ?? 0} page{(pdfPreview?.pageCount ?? 0) === 1 ? '' : 's'} · {sizeKb} KB
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-[11px]">
                <div className={`p-3 rounded border ${options.includeExecutiveSummary ? 'bg-zinc-950 border-emerald-500/40 text-zinc-200' : 'bg-zinc-950/40 border-zinc-800 text-zinc-600'}`}>
                  <div className="font-bold text-emerald-400">01 · Executive Summary</div>
                  <p className="mt-1 text-zinc-400">
                    Thesis callout, 3-phase milestones table, 4 directives &amp; $0 core tech stack.
                  </p>
                </div>
                <div className={`p-3 rounded border ${options.includeLiveMetrics ? 'bg-zinc-950 border-cyan-500/40 text-zinc-200' : 'bg-zinc-950/40 border-zinc-800 text-zinc-600'}`}>
                  <div className="font-bold text-cyan-400">02 · Live Pulse &amp; Escrow</div>
                  <p className="mt-1 text-zinc-400">
                    6 KPI cards, FY 26–27 ATO tax &amp; write-off runway, Kanban NOW queue &amp; ledger.
                  </p>
                </div>
                <div className={`p-3 rounded border ${options.includeExecutionRoadmap ? 'bg-zinc-950 border-amber-500/40 text-zinc-200' : 'bg-zinc-950/40 border-zinc-800 text-zinc-600'}`}>
                  <div className="font-bold text-amber-400">03 · Execution Roadmap</div>
                  <p className="mt-1 text-zinc-400">
                    Today triggers, 7-day sprint table, $10–$10k ladder &amp; 30d/90d/12mo horizons.
                  </p>
                </div>
              </div>

              <p className="text-[11px] font-mono text-zinc-400">
                Includes dark obsidian masthead, selectable vector typography, automatic table headers across page breaks, and running page footers.
              </p>
            </div>
          ) : (
            <pre
              aria-label="Offline export package preview"
              className="p-4 rounded-lg bg-zinc-900/70 border border-zinc-800 font-mono text-[11px] text-zinc-300 leading-relaxed whitespace-pre-wrap break-words select-text"
            >
              {outputText}
            </pre>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3.5 border-t border-zinc-800 bg-zinc-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="min-w-0 font-mono text-[11px]">
            {downloadMessage ? (
              <span className="text-emerald-400">{downloadMessage}</span>
            ) : (
              <span className="text-zinc-500">
                100% client-side export — no external upload required.
              </span>
            )}
          </div>

          <div className="flex items-center space-x-2 shrink-0 font-mono">
            <button
              type="button"
              onClick={handleCopy}
              disabled={!hasAnySection}
              className="px-3 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 text-zinc-200 border border-zinc-700 flex items-center space-x-1.5 transition-colors whitespace-nowrap"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : format === 'pdf' ? 'Copy Text' : 'Copy Package'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!hasAnySection}
              className="px-4 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-zinc-950 font-bold flex items-center space-x-1.5 transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>
                {format === 'pdf'
                  ? 'Download .PDF'
                  : format === 'markdown'
                  ? 'Download .MD'
                  : 'Download .JSON'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
