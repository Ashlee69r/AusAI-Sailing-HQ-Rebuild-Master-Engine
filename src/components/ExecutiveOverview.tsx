import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Cpu,
  Sailboat,
  Zap,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  Layers,
  Lock,
  Anchor,
  Kanban,
  CalendarCheck,
  HardDrive,
  Download,
  Upload,
  FileDown,
  MessageSquare,
  FileCheck,
} from 'lucide-react';
import {
  EXECUTIVE_SUMMARY,
  FREE_TECH_STACK,
  KANBAN_TASKS,
  MARINE_SURVEY_STAGES,
  SAILING_FUND_LEDGER,
  STORAGE_CLEANUP_RULES,
} from '../data/masterRebuildData';
import { KanbanTask, OutreachLogEntry, SailingFundEntry } from '../types';
import { usePersistedState } from '../hooks/usePersistedState';
import {
  calculateMarineSurveySummary,
  InspectionStatus,
  recalculateSailingLedger,
} from '../utils/ausaiCalculators';
import {
  exportWorkspaceSnapshot,
  importWorkspaceSnapshot,
} from '../utils/workspaceBackup';
import { buildExecutiveRoadmapPackage } from '../utils/executiveExport';
import { downloadExecutiveReportPdf } from '../utils/pdfExport';
import { ExecutiveExportModal } from './ExecutiveExportModal';

interface ExecutiveOverviewProps {
  onNavigate: (tab: string) => void;
}

export const ExecutiveOverview: React.FC<ExecutiveOverviewProps> = ({ onNavigate }) => {
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const [backupError, setBackupError] = useState<string | null>(null);
  const [showExportModal, setShowExportModal] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [kanbanTasks] = usePersistedState<KanbanTask[]>('kanban_tasks', KANBAN_TASKS);
  const [todayCompleted] = usePersistedState<Record<string, boolean>>('today_actions', {
    't-1': false,
    't-2': false,
    't-3': false,
    't-4': false,
    't-5': false,
  });
  const [ledger] = usePersistedState<SailingFundEntry[]>('sailing_fund', SAILING_FUND_LEDGER);
  const [boatTargetAud] = usePersistedState<number>('boat_target_aud', 9200);
  const [completedStorageRules] = usePersistedState<Record<string, boolean>>(
    'storage_completed_rules',
    {}
  );
  const [outreachLog] = usePersistedState<OutreachLogEntry[]>('outreach_log', []);
  const [surveyInspections] = usePersistedState<Record<string, InspectionStatus>>(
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
  const [sevenDayCompleted] = usePersistedState<Record<string, boolean>>('seven_day_completed', {});
  const [marineSurveyVessel] = usePersistedState<string>(
    'marine_survey_vessel',
    'Compass 28 Prospect (Scarborough Hardstand)'
  );
  const [financialCfg] = usePersistedState<{
    selectedScenarioId: string;
    monthlyRevenue: number;
    livingCosts: number;
    hostingAndTools: number;
    boatFundPercent: number;
    annualInstantWriteOffCapex?: number;
  }>('financial_simulator_config', {
    selectedScenarioId: 'fin-02',
    monthlyRevenue: 3200,
    livingCosts: 1350,
    hostingAndTools: 65,
    boatFundPercent: 35,
    annualInstantWriteOffCapex: 0,
  });

  const nowTasksCount = kanbanTasks.filter((t) => t.status === 'NOW').length;
  const doneTasksCount = kanbanTasks.filter((t) => t.status === 'DONE').length;

  const todayDoneCount = Object.values(todayCompleted).filter(Boolean).length;
  const todayTotalCount = Object.keys(todayCompleted).length || 5;

  const ledgerSummary = recalculateSailingLedger(ledger, boatTargetAud);
  const surveySummary = calculateMarineSurveySummary(MARINE_SURVEY_STAGES, surveyInspections);

  const todayIso = new Date().toISOString().substring(0, 10);
  const sentTodayCount = outreachLog.filter((item) => item.date === todayIso).length;
  const activeOutreachCount = outreachLog.filter(
    (item) => item.status === 'REPLIED' || item.status === 'QUOTED' || item.status === 'WON'
  ).length;

  const totalStorageGb = STORAGE_CLEANUP_RULES.reduce((acc, r) => acc + r.reclaimedGbEstimate, 0);
  const reclaimedStorageGb = STORAGE_CLEANUP_RULES.reduce(
    (acc, r) => acc + (completedStorageRules[r.id] ? r.reclaimedGbEstimate : 0),
    0
  );

  const handleExportSnapshot = () => {
    setBackupError(null);
    const json = exportWorkspaceSnapshot();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AusAI_Workspace_Backup_${new Date().toISOString().substring(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setBackupNotice('Exported validated workspace JSON backup.');
  };

  const handleDownloadExecutivePdf = () => {
    setBackupError(null);
    try {
      const pkg = buildExecutiveRoadmapPackage({
        kanbanTasks,
        todayCompleted,
        sevenDayCompleted,
        sailingLedger: ledger,
        boatTargetAud,
        storageCompletedRules: completedStorageRules,
        financialConfig: {
          monthlyRevenue: financialCfg.monthlyRevenue,
          livingCosts: financialCfg.livingCosts,
          hostingAndTools: financialCfg.hostingAndTools,
          boatFundPercent: financialCfg.boatFundPercent,
          annualInstantWriteOffCapex: financialCfg.annualInstantWriteOffCapex ?? 0,
        },
        marineSurveyVessel,
        marineSurveyInspections: surveyInspections,
        outreachLog,
      });
      const summary = downloadExecutiveReportPdf(pkg);
      setBackupNotice(
        `Downloaded ${summary.filename} (${summary.sizeKb} KB, ${summary.pageCount} page${summary.pageCount === 1 ? '' : 's'}).`
      );
    } catch (err: unknown) {
      setBackupError(err instanceof Error ? err.message : 'Unable to generate PDF report.');
    }
  };

  const handleImportSnapshot = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBackupError(null);
    setBackupNotice(null);
    try {
      const text = await file.text();
      const restoredCount = importWorkspaceSnapshot(text);
      setBackupNotice(`Restored ${restoredCount} saved workspace modules live.`);
    } catch (err: unknown) {
      setBackupError(err instanceof Error ? err.message : 'Unable to restore backup file.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero Motto Banner */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-zinc-950 via-zinc-900 to-zinc-950 border border-zinc-800 p-6 md:p-8">
        <div className="max-w-3xl space-y-4">
          <div className="text-xs font-mono text-emerald-400">
            Strategic Rebuild Thesis · South East Queensland
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white [text-wrap:balance]">
            &ldquo;{EXECUTIVE_SUMMARY.coreMotto}&rdquo;
          </h1>

          <p className="text-zinc-300 text-sm sm:text-base leading-relaxed">
            {EXECUTIVE_SUMMARY.rebuildThesis}
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs rounded transition-colors flex items-center space-x-1.5 whitespace-nowrap"
            >
              <span>Explore Instant Service Catalogue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-medium text-xs rounded border border-zinc-700 transition-colors flex items-center space-x-1.5 whitespace-nowrap"
            >
              <span>View 7-Day Action Plan</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('command-center')}
              className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-medium text-xs rounded border border-zinc-800 transition-colors flex items-center space-x-1.5 whitespace-nowrap"
            >
              <span>Open AI Agent Dispatcher</span>
            </button>
          </div>
        </div>
      </div>

      {/* Live Operational Pulse (Reactive Sync Across Workspace Modules) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 font-mono text-xs">
        <button
          type="button"
          onClick={() => onNavigate('kanban')}
          className="text-left p-4 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-emerald-500/50 transition-colors space-y-1"
        >
          <div className="flex items-center justify-between text-zinc-500 text-[11px]">
            <span>Kanban Queue</span>
            <Kanban className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl font-bold text-white">
            {nowTasksCount} <span className="text-xs font-normal text-zinc-400">NOW</span>
          </div>
          <span className="text-[11px] text-zinc-500 block">{doneTasksCount} completed in board →</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('roadmap')}
          className="text-left p-4 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-cyan-500/50 transition-colors space-y-1"
        >
          <div className="flex items-center justify-between text-zinc-500 text-[11px]">
            <span>Today&apos;s Survival Actions</span>
            <CalendarCheck className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-xl font-bold text-cyan-400">
            {todayDoneCount} / {todayTotalCount}
          </div>
          <span className="text-[11px] text-zinc-500 block">First-dollar checklist →</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('outreach')}
          className="text-left p-4 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-emerald-500/50 transition-colors space-y-1"
        >
          <div className="flex items-center justify-between text-zinc-500 text-[11px]">
            <span>Outbound Pipeline</span>
            <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl font-bold text-emerald-400">
            {sentTodayCount} <span className="text-xs font-normal text-zinc-400">/ 15 today</span>
          </div>
          <span className="text-[11px] text-zinc-500 block">
            {activeOutreachCount} replies/won · {outreachLog.length} total →
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('sailing-fund')}
          className="text-left p-4 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-amber-500/50 transition-colors space-y-1"
        >
          <div className="flex items-center justify-between text-zinc-500 text-[11px]">
            <span>Sailing HQ Escrow</span>
            <Anchor className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-xl font-bold text-emerald-400">
            ${ledgerSummary.totalFundAud.toLocaleString(undefined, { maximumFractionDigits: 0 })} AUD
          </div>
          <span className="text-[11px] text-zinc-500 block">
            {ledgerSummary.progressPercent}% of ${boatTargetAud.toLocaleString()} target →
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('marine-survey')}
          className="text-left p-4 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-cyan-500/50 transition-colors space-y-1"
        >
          <div className="flex items-center justify-between text-zinc-500 text-[11px]">
            <span>Marine Survey Verdict</span>
            <FileCheck className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div
            className={`text-xl font-bold ${
              surveySummary.verdict === 'VETO'
                ? 'text-red-400'
                : surveySummary.verdict === 'READY'
                ? 'text-emerald-400'
                : 'text-amber-400'
            }`}
          >
            {surveySummary.verdict}{' '}
            <span className="text-xs font-normal text-zinc-400">{surveySummary.seaworthinessScore}%</span>
          </div>
          <span className="text-[11px] text-zinc-500 block">
            {surveySummary.passCount} PASS · {surveySummary.warnCount} WARN · {surveySummary.failCount} FAIL →
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('storage-triage')}
          className="text-left p-4 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-cyan-500/50 transition-colors space-y-1"
        >
          <div className="flex items-center justify-between text-zinc-500 text-[11px]">
            <span>C: Storage Reclaimed</span>
            <HardDrive className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-xl font-bold text-zinc-100">
            {reclaimedStorageGb.toFixed(0)} <span className="text-xs font-normal text-zinc-400">/ {totalStorageGb.toFixed(0)} GB</span>
          </div>
          <span className="text-[11px] text-zinc-500 block">X:\ai\ relocation triage →</span>
        </button>
      </div>

      {/* Sovereign Workspace Backup & Portability Bar */}
      <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="space-y-0.5">
          <div className="font-mono font-bold text-zinc-200">
            Sovereign Workspace Backup &amp; Portability
          </div>
          <p className="text-zinc-400">
            Export or restore your validated Kanban board, Sailing HQ ledger, Deal Radar leads, and calculators via local JSON on X:\ai\.
          </p>
          {backupNotice && <p className="text-emerald-400 font-mono">{backupNotice}</p>}
          {backupError && <p className="text-red-400 font-mono">{backupError}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 font-mono">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportSnapshot}
            aria-label="Restore workspace JSON backup"
            className="hidden"
          />
          <button
            type="button"
            onClick={handleDownloadExecutivePdf}
            className="px-3 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold flex items-center space-x-1.5 transition-colors whitespace-nowrap"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Download PDF</span>
          </button>
          <button
            type="button"
            onClick={() => setShowExportModal(true)}
            className="px-3 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 text-emerald-300 border border-emerald-500/40 font-semibold flex items-center space-x-1.5 transition-colors whitespace-nowrap"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Export Review Package</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-700 flex items-center space-x-1.5 transition-colors whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Restore JSON</span>
          </button>
          <button
            type="button"
            onClick={handleExportSnapshot}
            className="px-3 py-1.5 rounded bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 flex items-center space-x-1.5 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Backup JSON</span>
          </button>
        </div>
      </div>

      {/* 3 Core Operating Milestones */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-lg bg-zinc-900/80 border border-zinc-800 hover:border-zinc-700 transition-colors">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80">
            <span className="text-xs font-mono text-emerald-400 font-semibold">Phase 1 · Days 1–14</span>
            <Zap className="w-4 h-4 text-emerald-400" />
          </div>
          <h3 className="text-base font-bold text-white mt-3 mb-1">Cash Velocity &amp; Zero-Cost Baseline</h3>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Generate the first $10 to $500 AUD with zero out-of-pocket costs. Provide rapid micro-audits ($85 DNS fixes, $95 Tradie Quoting AI). Secure free secondary monitors and storage from Logan e-waste recyclers.
          </p>
          <div className="mt-4 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-[11px] font-mono text-zinc-500">
            <span>Target: $500 AUD</span>
            <span className="text-emerald-400">Capex: $0</span>
          </div>
        </div>

        <div className="p-5 rounded-lg bg-zinc-900/80 border border-zinc-800 hover:border-zinc-700 transition-colors">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80">
            <span className="text-xs font-mono text-cyan-400 font-semibold">Phase 2 · Days 15–90</span>
            <TrendingUp className="w-4 h-4 text-cyan-400" />
          </div>
          <h3 className="text-base font-bold text-white mt-3 mb-1">AusAI SME Client Scale &amp; Public Series</h3>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Launch monthly SME maintenance retainers ($190–$350/mo), local RAG deployments ($480), and produce YouTube rebuild episodes. Engage Brisbane ARM Hub AI Adopt Centre &amp; CSIRO Innovate to Grow pathways.
          </p>
          <div className="mt-4 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-[11px] font-mono text-zinc-500">
            <span>Target: $3,500/mo</span>
            <span className="text-cyan-400">Reinvest: 35–50%</span>
          </div>
        </div>

        <div className="p-5 rounded-lg bg-zinc-900/80 border border-zinc-800 hover:border-zinc-700 transition-colors">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80">
            <span className="text-xs font-mono text-amber-400 font-semibold">Phase 3 · Months 3–12</span>
            <Sailboat className="w-4 h-4 text-amber-400" />
          </div>
          <h3 className="text-base font-bold text-white mt-3 mb-1">Sailing HQ: Sovereign Mobile Tech Office</h3>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Acquire a structurally sound 28–32ft fiberglass pocket cruiser (Compass 28 / Duncanson 29). Install 600W solar, 300Ah LiFePO4, native 12V DC-DC computing, and Starlink to operate off-grid in Moreton Bay.
          </p>
          <div className="mt-4 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-[11px] font-mono text-zinc-500">
            <span>Target: Cruise &amp; Work</span>
            <span className="text-amber-400">0% Rent Dependence</span>
          </div>
        </div>
      </div>

      {/* Strategic Rules & Architecture Principles */}
      <div className="p-5 rounded-lg bg-zinc-950 border border-zinc-800">
        <h2 className="text-sm font-mono font-bold text-zinc-200 mb-4 flex items-center space-x-2">
          <Lock className="w-4 h-4 text-emerald-400" />
          <span>Non-Negotiable Rebuild Directives</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1.5">
            <div className="font-semibold text-emerald-400 flex items-center space-x-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>1. Knowledge Leverage Over Capital Expenditure</span>
            </div>
            <p className="text-zinc-400 leading-relaxed">
              Start at $0. Never purchase software subscriptions or hardware that can be substituted with open-source code (Ollama, n8n, FFmpeg) or refurbished corporate e-waste.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="font-semibold text-emerald-400 flex items-center space-x-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>2. Radical Anti-Hype Truthfulness</span>
            </div>
            <p className="text-zinc-400 leading-relaxed">
              Never fabricate clients, testimonials, or certifications. Credibility is built by demonstrating working systems in public and transparently solving small business bottlenecks.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="font-semibold text-amber-400 flex items-center space-x-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>3. Total Cost to Float vs. The &ldquo;Free Boat Trap&rdquo;</span>
            </div>
            <p className="text-zinc-400 leading-relaxed">
              Never accept an uninspected abandoned boat. A $0 boat with rotten timber, expired rigging, and marina debt costs $20,000+ to legally clear. Target solid hand-laid GRP hulls only.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="font-semibold text-cyan-400 flex items-center space-x-1.5">
              <Layers className="w-3.5 h-3.5" />
              <span>4. Zero Silent File Deletion</span>
            </div>
            <p className="text-zinc-400 leading-relaxed">
              Media deduplication follows the strict 9-stage verification pipeline: SHA-256 checks, audit logs, quarantine staging on X:\ai\quarantine\, and 30-day reversible paths.
            </p>
          </div>
        </div>
      </div>

      {/* Free-First Stack Preview */}
      <div className="p-5 rounded-lg bg-zinc-900/40 border border-zinc-800">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Cpu className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-mono font-bold text-white">
              AusAI $0 Verified Core Technology Baseline
            </h2>
          </div>
          <span className="text-[11px] font-mono text-zinc-500">100% Free / Open Source</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {FREE_TECH_STACK.map((item, index) => (
            <div key={index} className="p-3.5 rounded bg-zinc-950/90 border border-zinc-800 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-zinc-400 text-[11px] font-mono">{item.category}</span>
                <span className="text-emerald-400 font-mono font-bold text-[11px]">{item.cost}</span>
              </div>
              <h4 className="font-mono font-bold text-zinc-200">{item.tool}</h4>
              <p className="text-zinc-400 text-[11px] leading-snug">{item.role}</p>
            </div>
          ))}
        </div>
      </div>

      <ExecutiveExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
      />
    </div>
  );
};
