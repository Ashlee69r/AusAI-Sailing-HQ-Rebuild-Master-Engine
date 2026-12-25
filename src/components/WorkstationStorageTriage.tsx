import React, { useState } from 'react';
import {
  Copy,
  Check,
  CheckCircle2,
  Circle,
  Cpu,
  RotateCcw,
  Download,
} from 'lucide-react';
import { STORAGE_CLEANUP_RULES } from '../data/masterRebuildData';
import { StorageCleanupRule } from '../types';
import { usePersistedState } from '../hooks/usePersistedState';
import { copyTextToClipboard } from '../utils/workspaceBackup';
import { triggerTextDownload } from '../utils/executiveExport';

export const WorkstationStorageTriage: React.FC = () => {
  const [selectedRule, setSelectedRule] = useState<StorageCleanupRule>(STORAGE_CLEANUP_RULES[0]);
  const [completedRules, setCompletedRules, resetCompletedRules] = usePersistedState<Record<string, boolean>>(
    'storage_completed_rules',
    {}
  );
  const [copied, setCopied] = useState<boolean>(false);
  const [copiedBatch, setCopiedBatch] = useState<boolean>(false);

  const totalReclaimedGb = STORAGE_CLEANUP_RULES.reduce((acc, curr) => acc + curr.reclaimedGbEstimate, 0);
  const actuallyReclaimedGb = STORAGE_CLEANUP_RULES.reduce(
    (acc, curr) => acc + (completedRules[curr.id] ? curr.reclaimedGbEstimate : 0),
    0
  );
  const completedCount = STORAGE_CLEANUP_RULES.filter((r) => Boolean(completedRules[r.id])).length;

  const toggleRuleCompleted = (id: string) => {
    setCompletedRules((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopySingle = async () => {
    await copyTextToClipboard(selectedRule.powershellCommand);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const buildAllPowershellScript = () => `# ============================================================
# AusAI Workstation Storage Triage & X:\\ai Relocation Script
# System: Windows 11 Pro | Ryzen 5 5600X | RTX 4060 | 64GB RAM
# Prevents C: Drive saturation. Est. space saved: ~${totalReclaimedGb} GB
# ============================================================

Write-Host "Creating AusAI Staging Tree on X:\\ai..." -ForegroundColor Cyan
New-Item -ItemType Directory -Force -Path 'X:\\ai\\ollama\\models'
New-Item -ItemType Directory -Force -Path 'X:\\ai\\huggingface\\cache'
New-Item -ItemType Directory -Force -Path 'X:\\ai\\docker\\wsl_data'
New-Item -ItemType Directory -Force -Path 'X:\\ai\\staging'
New-Item -ItemType Directory -Force -Path 'X:\\ai\\quarantine'

Write-Host "Setting Environment Variables..." -ForegroundColor Cyan
[System.Environment]::SetEnvironmentVariable('OLLAMA_MODELS', 'X:\\ai\\ollama\\models', [System.EnvironmentVariableTarget]::User)
[System.Environment]::SetEnvironmentVariable('HF_HOME', 'X:\\ai\\huggingface\\cache', [System.EnvironmentVariableTarget]::User)

Write-Host "Purging Windows Temp..." -ForegroundColor Cyan
Remove-Item -Path "$env:TEMP\\*" -Recurse -Force -ErrorAction SilentlyContinue

Write-Host "Triage Completed. Restart Ollama and Docker to commit." -ForegroundColor Green
`;

  const handleCopyAllPowershell = async () => {
    await copyTextToClipboard(buildAllPowershellScript());
    setCopiedBatch(true);
    setTimeout(() => setCopiedBatch(false), 2500);
  };

  const handleDownloadAllPowershell = () => {
    const today = new Date().toISOString().substring(0, 10);
    triggerTextDownload(
      buildAllPowershellScript(),
      `AusAI_Storage_Triage_${today}.ps1`,
      'text/plain;charset=utf-8'
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-5 rounded-lg bg-zinc-900/60 border border-zinc-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-cyan-400 mb-1">
              <Cpu className="w-4 h-4" />
              <span>HARDWARE OPTIMIZATION &amp; STORAGE PRESERVATION</span>
            </div>
            <h2 className="text-lg font-bold text-white font-mono">
              Workstation Storage Triage: Protecting C:\ with X:\ai\
            </h2>
            <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
              Strictly enforces the storage constraint: The 1 TB M.2 system drive must not be choked by AI models, Docker images, and Hugging Face weights. Safely migrates ~{totalReclaimedGb} GB of data to <code className="text-cyan-400 font-mono">X:\ai\</code>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={resetCompletedRules}
              className="px-3 py-2 bg-zinc-950 hover:bg-zinc-800 text-zinc-300 border border-zinc-700 font-mono text-xs rounded flex items-center space-x-1.5 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Checklist</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadAllPowershell}
              className="px-3 py-2 bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/40 font-mono font-bold text-xs rounded flex items-center space-x-1.5 transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download .PS1</span>
            </button>
            <button
              type="button"
              onClick={handleCopyAllPowershell}
              className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-mono font-bold text-xs rounded flex items-center space-x-1.5 transition-colors shadow-sm whitespace-nowrap"
            >
              {copiedBatch ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedBatch ? 'Copied Master Script!' : 'Copy All-in-One PowerShell'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Storage Triage Progress Gauges */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
        <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-zinc-500 text-[10px] uppercase">STEPS COMPLETED</span>
            <span className="text-cyan-400 font-bold">
              {completedCount} / {STORAGE_CLEANUP_RULES.length}
            </span>
          </div>
          <div className="w-full bg-zinc-900 rounded-full h-2 overflow-hidden">
            <div
              className="bg-cyan-500 h-full transition-all duration-300"
              style={{
                width: `${Math.round((completedCount / STORAGE_CLEANUP_RULES.length) * 100)}%`,
              }}
            />
          </div>
          <p className="text-zinc-400 text-[11px]">
            Check off each PowerShell migration step once verified on your Windows workstation.
          </p>
        </div>

        <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-zinc-500 text-[10px] uppercase">X:\ai\ STAGING TARGET</span>
            <span className="text-emerald-400 font-bold">ISOLATED PATH</span>
          </div>
          <div className="text-base font-bold text-white font-mono mt-1">
            X:\ai\ollama · huggingface · docker
          </div>
          <p className="text-zinc-400 text-[11px]">
            Keeps C:\ Windows boot and pagefile responsive without filling OS NVMe sectors.
          </p>
        </div>

        <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-zinc-500 text-[10px] uppercase">RECLAIMED C: CAPACITY</span>
            <span className="text-emerald-400 font-bold">
              {actuallyReclaimedGb.toFixed(1)} / {totalReclaimedGb.toFixed(1)} GB
            </span>
          </div>
          <div className="text-lg font-bold text-white font-mono mt-1">
            ~{Math.max(0, totalReclaimedGb - actuallyReclaimedGb).toFixed(1)} GB Remaining
          </div>
          <p className="text-zinc-400 text-[11px]">
            Achieved through environment variable redirection at $0 software cost.
          </p>
        </div>
      </div>

      {/* Migration Rule Selector & Script Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-3">
          {STORAGE_CLEANUP_RULES.map((rule) => {
            const isSelected = selectedRule.id === rule.id;
            const isDone = Boolean(completedRules[rule.id]);
            return (
              <div
                key={rule.id}
                className={`p-3.5 rounded-lg border transition-all flex items-start gap-2.5 ${
                  isSelected
                    ? 'bg-zinc-900 border-cyan-500/60 shadow-sm'
                    : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleRuleCompleted(rule.id)}
                  aria-pressed={isDone}
                  aria-label={`Mark ${rule.name} completed`}
                  className="mt-0.5 text-emerald-400 hover:text-emerald-300 shrink-0"
                >
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Circle className="w-4 h-4 text-zinc-600" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedRule(rule)}
                  aria-pressed={isSelected}
                  className="flex-1 text-left min-w-0"
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-[10px] uppercase text-zinc-400">
                      {rule.category}
                    </span>
                    <span className="text-emerald-400 font-bold">
                      +{rule.reclaimedGbEstimate} GB
                    </span>
                  </div>

                  <h4
                    className={`text-sm font-mono font-bold mt-1 leading-snug ${
                      isDone ? 'line-through text-zinc-500' : 'text-white'
                    }`}
                  >
                    {rule.name}
                  </h4>

                  <p className="text-[11px] text-zinc-400 mt-1 font-sans">
                    {rule.currentRisk}
                  </p>
                </button>
              </div>
            );
          })}
        </div>

        {/* Script Output Column */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-4 font-mono text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <div>
                <span className="text-cyan-400 font-bold uppercase text-[10px]">
                  POWERSHELL AUTOMATION (RUN AS ADMINISTRATOR)
                </span>
                <h4 className="text-sm font-bold text-white mt-0.5">
                  {selectedRule.name}
                </h4>
              </div>

              <button
                type="button"
                onClick={handleCopySingle}
                className="px-3 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-bold rounded flex items-center space-x-1.5 transition-colors whitespace-nowrap"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied Snippet!' : 'Copy Snippet'}</span>
              </button>
            </div>

            <div className="space-y-1">
              <span className="text-zinc-500 text-[10px] block">DEFAULT SATURATION PATH</span>
              <code className="text-red-400 text-[11px] block bg-zinc-900/80 p-2 rounded border border-zinc-800/80">
                {selectedRule.defaultPath}
              </code>
            </div>

            <div className="space-y-1">
              <span className="text-zinc-500 text-[10px] block">NEW AUSAI TARGET (X:\ai\)</span>
              <code className="text-emerald-400 text-[11px] block bg-zinc-900/80 p-2 rounded border border-zinc-800/80">
                {selectedRule.targetPath}
              </code>
            </div>

            <div className="space-y-1">
              <span className="text-zinc-500 text-[10px] block">POWERSHELL COMMAND</span>
              <textarea
                readOnly
                value={selectedRule.powershellCommand}
                rows={5}
                className="w-full bg-zinc-900 border border-zinc-800 rounded p-3 text-[11px] font-mono text-cyan-300 focus:outline-none resize-none"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
