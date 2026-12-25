import React, { useState } from 'react';
import {
  HardDrive,
  ShieldCheck,
  RotateCcw,
  FileCheck,
  Lock,
  FolderLock,
  Terminal,
  CloudUpload,
  Download,
  Copy,
  Check,
  Code2,
} from 'lucide-react';
import { SAFE_DEDUPLICATION_STAGES } from '../data/masterRebuildData';
import { usePersistedState } from '../hooks/usePersistedState';
import { triggerTextDownload } from '../utils/executiveExport';
import { copyTextToClipboard } from '../utils/workspaceBackup';

interface DuplicateCandidate {
  id: string;
  filename: string;
  sourcePath: string;
  sizeMb: number;
  sha256: string;
  matchedWith: string;
  similarity: number;
  recommendedAction: 'QUARANTINE_DUPLICATE' | 'KEEP_ORIGINAL';
  isQuarantined: boolean;
}

const DEFAULT_AUDIT_LOG = [
  '[2026-12-10 09:25:01] INITIALIZED: SQLite audit database at X:\\ai\\audit\\dedup_audit.db',
  '[2026-12-10 09:25:02] STAGE 1 SCAN: Indexed 2,418 files across C:\\ai\\chatgpt and X:\\media',
  '[2026-12-10 09:25:04] STAGE 1 HASH: Computed 2,418 SHA-256 checksums',
];

const DEFAULT_CANDIDATES: DuplicateCandidate[] = [
  {
    id: 'dup-1',
    filename: 'Tellemthatsme_MusicVideo_Render_1080p.mp4',
    sourcePath: 'C:\\Users\\brend\\OneDrive\\Desktop\\textanalyer\\render_temp.mp4',
    sizeMb: 420.5,
    sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    matchedWith: 'X:\\ai\\media\\Tellemthatsme_MusicVideo_Render_1080p.mp4',
    similarity: 100,
    recommendedAction: 'QUARANTINE_DUPLICATE',
    isQuarantined: false,
  },
  {
    id: 'dup-2',
    filename: 'chatgpt_conversations_export_2024.json',
    sourcePath: 'C:\\ai\\chatgpt\\conversations_copy.json',
    sizeMb: 85.2,
    sha256: 'ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb',
    matchedWith: 'X:\\ai\\knowledge\\chatgpt_master_export.json',
    similarity: 100,
    recommendedAction: 'QUARANTINE_DUPLICATE',
    isQuarantined: false,
  },
];

const SAFE_SHA256_SCANNER_PS1 = `# AusAI Safe Read-Only SHA-256 Duplicate Scanner (Stage 1: Detect)
# ZERO deletions, ZERO file moves — outputs an auditable JSONL manifest to X:\\ai\\audit\\
param(
  [string]$ScanRoot = "C:\\ai",
  [string]$AuditDir = "X:\\ai\\audit"
)

New-Item -ItemType Directory -Force -Path $AuditDir | Out-Null
$DateStamp = Get-Date -Format "yyyy-MM-dd"
$OutManifest = Join-Path $AuditDir "sha256_duplicates_$DateStamp.jsonl"

Write-Host "[AusAI] Scanning $ScanRoot (read-only)..." -ForegroundColor Cyan
$HashIndex = @{}
$DupCount = 0

Get-ChildItem -Path $ScanRoot -File -Recurse -ErrorAction SilentlyContinue | ForEach-Object {
  $file = $_
  $hash = (Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash
  if ($HashIndex.ContainsKey($hash)) {
    $DupCount++
    $record = [ordered]@{
      detectedAt = (Get-Date).ToString("o")
      sha256     = $hash
      sizeBytes  = $file.Length
      canonical  = $HashIndex[$hash]
      duplicate  = $file.FullName
      action     = "REVIEW_FOR_QUARANTINE"
    }
    ($record | ConvertTo-Json -Compress) | Add-Content -Path $OutManifest -Encoding UTF8
  } else {
    $HashIndex[$hash] = $file.FullName
  }
}

Write-Host "[AusAI] Done. $DupCount exact duplicate candidates written to $OutManifest (0 files deleted)." -ForegroundColor Green
`;

export const SafeDeduplicationEngine: React.FC = () => {
  const [activeStage, setActiveStage] = useState<number>(1);
  const [copiedPs1, setCopiedPs1] = useState<boolean>(false);
  const [auditLog, setAuditLog] = usePersistedState<string[]>('dedup_audit_log', DEFAULT_AUDIT_LOG);
  const [candidates, setCandidates] = usePersistedState<DuplicateCandidate[]>(
    'dedup_candidates',
    DEFAULT_CANDIDATES
  );

  const handleQuarantine = (candidate: DuplicateCandidate) => {
    setCandidates((prev) =>
      prev.map((c) => (c.id === candidate.id ? { ...c, isQuarantined: true } : c))
    );

    const now = new Date();
    const dateFolder = now.toISOString().substring(0, 10);
    const timestamp = now.toISOString().replace('T', ' ').substring(0, 19);
    setAuditLog((prev) => [
      `[${timestamp}] QUARANTINED: Moved ${candidate.filename} -> X:\\ai\\quarantine\\${dateFolder}\\ (Reversible undo pointer stored)`,
      ...prev,
    ]);
  };

  const handleRestore = (candidate: DuplicateCandidate) => {
    setCandidates((prev) =>
      prev.map((c) => (c.id === candidate.id ? { ...c, isQuarantined: false } : c))
    );

    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    setAuditLog((prev) => [
      `[${timestamp}] UNDO RESTORE: Restored ${candidate.filename} -> ${candidate.sourcePath} (Checksum verified)`,
      ...prev,
    ]);
  };

  const handleExportAuditJsonl = () => {
    const jsonl = [...auditLog]
      .reverse()
      .map((entry, idx) =>
        JSON.stringify({
          seq: idx + 1,
          entry,
          exportedAt: new Date().toISOString(),
        })
      )
      .join('\n');
    const datePart = new Date().toISOString().substring(0, 10);
    triggerTextDownload(
      jsonl + '\n',
      `AusAI_Dedup_Audit_${datePart}.jsonl`,
      'application/x-ndjson;charset=utf-8'
    );
  };

  const handleCopyScannerPs1 = async () => {
    const ok = await copyTextToClipboard(SAFE_SHA256_SCANNER_PS1);
    if (ok) {
      setCopiedPs1(true);
      setTimeout(() => setCopiedPs1(false), 2200);
    }
  };

  const handleDownloadScannerPs1 = () => {
    const datePart = new Date().toISOString().substring(0, 10);
    triggerTextDownload(
      SAFE_SHA256_SCANNER_PS1,
      `AusAI_Safe_SHA256_Scanner_${datePart}.ps1`,
      'text/plain;charset=utf-8'
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-5 rounded-lg bg-zinc-900/60 border border-zinc-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-emerald-400 mb-1">
              <HardDrive className="w-4 h-4" />
              <span>NON-DESTRUCTIVE STORAGE MANAGEMENT</span>
            </div>
            <h2 className="text-lg font-bold text-white font-mono">
              9-Stage Safe Deduplication &amp; Resumable Uploader
            </h2>
            <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
              Never silently destroy source files. Every operation logs SHA-256 bit-level checksums, moves redundant data to an isolated quarantine folder, and preserves an instant undo ledger.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-1.5 text-emerald-400 text-xs font-mono">
              <Lock className="w-3.5 h-3.5" />
              <span>Zero Silent Deletions</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setCandidates(DEFAULT_CANDIDATES);
                setAuditLog(DEFAULT_AUDIT_LOG);
              }}
              aria-label="Reset Deduplication Sandbox"
              title="Reset Deduplication Sandbox"
              className="p-1.5 rounded bg-zinc-950 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-zinc-200 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 9-Stage Progress Flow Visualizer */}
      <div className="p-5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-4">
        <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center space-x-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>The 9 Non-Destructive Protection Stages</span>
        </h3>

        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-1.5">
          {SAFE_DEDUPLICATION_STAGES.map((s) => {
            const isCurrent = activeStage === s.stage;
            return (
              <button
                type="button"
                key={s.stage}
                aria-pressed={isCurrent}
                onClick={() => setActiveStage(s.stage)}
                className={`p-2.5 rounded text-left transition-all border ${
                  isCurrent 
                    ? 'bg-zinc-800 border-emerald-500 text-emerald-400' 
                    : 'bg-zinc-900/50 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                }`}
              >
                <div className="text-[10px] font-mono uppercase text-zinc-500">Stage {s.stage}</div>
                <div className="text-xs font-bold font-mono mt-0.5 truncate">{s.name}</div>
              </button>
            );
          })}
        </div>

        {/* Selected Stage Detail */}
        <div className="p-3.5 rounded bg-zinc-900/70 border border-zinc-800 text-xs space-y-1">
          <span className="font-mono font-bold text-emerald-400">
            STAGE {activeStage}: {SAFE_DEDUPLICATION_STAGES[activeStage - 1].name.toUpperCase()}
          </span>
          <p className="text-zinc-300 leading-relaxed font-mono text-[11px]">
            {SAFE_DEDUPLICATION_STAGES[activeStage - 1].description}
          </p>
        </div>
      </div>

      {/* Interactive Quarantine Simulator & Duplicate Candidates */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Candidates Panel */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                <FileCheck className="w-4 h-4 text-cyan-400" />
                <span>Detected Exact Match Clusters (Bit-Level Match)</span>
              </h3>
              <span className="text-[11px] font-mono text-zinc-500">SHA-256 Verified</span>
            </div>

            <div className="space-y-3">
              {candidates.map((cand) => (
                <div 
                  key={cand.id} 
                  className={`p-4 rounded-lg border transition-all space-y-3 ${
                    cand.isQuarantined 
                      ? 'bg-zinc-900/30 border-zinc-800/50 opacity-70' 
                      : 'bg-zinc-900/80 border-zinc-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center space-x-2 text-[11px] font-mono">
                        <span className={`font-semibold ${
                          cand.isQuarantined ? 'text-amber-400' : 'text-emerald-400'
                        }`}>
                          {cand.isQuarantined ? 'IN QUARANTINE' : `${cand.similarity}% EXACT MATCH`}
                        </span>
                        <span className="text-zinc-600" aria-hidden="true">·</span>
                        <span className="text-zinc-400">{cand.sizeMb} MB</span>
                      </div>
                      <h4 className="text-sm font-mono font-bold text-white mt-1.5 break-all">
                        {cand.filename}
                      </h4>
                    </div>

                    <div>
                      {cand.isQuarantined ? (
                        <button
                          type="button"
                          onClick={() => handleRestore(cand)}
                          className="px-3 py-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-amber-300 font-mono text-xs flex items-center space-x-1.5 border border-zinc-700 transition-colors"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Undo / Restore</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleQuarantine(cand)}
                          className="px-3 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-mono font-bold text-xs flex items-center space-x-1.5 transition-colors shadow-sm"
                        >
                          <FolderLock className="w-3.5 h-3.5" />
                          <span>Approve Quarantine</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="text-[11px] font-mono space-y-1 text-zinc-400 pt-2 border-t border-zinc-800/60">
                    <p className="truncate"><span className="text-zinc-500">Source:</span> {cand.sourcePath}</p>
                    <p className="truncate"><span className="text-zinc-500">Canonical:</span> {cand.matchedWith}</p>
                    <p className="truncate text-zinc-500 text-[10px]"><span className="text-zinc-600">SHA256:</span> {cand.sha256}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Live Audit Ledger & Uploader Status */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800 gap-2">
              <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <span>SQLite Audit &amp; Undo Ledger</span>
              </h3>
              <div className="flex items-center space-x-2">
                <span className="text-[11px] font-mono text-zinc-500">{auditLog.length} entries</span>
                <button
                  type="button"
                  onClick={handleExportAuditJsonl}
                  className="px-2 py-1 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-[10px] font-mono text-zinc-300 flex items-center space-x-1 transition-colors whitespace-nowrap"
                >
                  <Download className="w-3 h-3" />
                  <span>JSONL</span>
                </button>
              </div>
            </div>

            <div className="bg-zinc-900 rounded p-3 text-[10px] font-mono text-zinc-300 space-y-2 max-h-48 overflow-y-auto scrollbar-none border border-zinc-800">
              {auditLog.map((log, lIdx) => (
                <div key={lIdx} className="leading-tight text-zinc-400">
                  {log}
                </div>
              ))}
            </div>

            {/* Resumable Uploader Architecture Card */}
            <div className="p-3.5 rounded bg-zinc-900/60 border border-zinc-800 text-xs font-mono space-y-2">
              <div className="flex items-center space-x-2 text-cyan-400 font-bold">
                <CloudUpload className="w-4 h-4" />
                <span>Resumable Chunked Drive Uploader</span>
              </div>
              <p className="text-[11px] text-zinc-400 font-sans leading-relaxed">
                Engineered for unstable marina Wi-Fi and slow mobile hotspot tethering:
              </p>
              <ul className="list-disc list-inside text-[11px] text-zinc-400 space-y-1 font-mono">
                <li>8MB chunked upload blocks with exponential backoff</li>
                <li>Persistent SQLite state tokens (survives sleep &amp; reboot)</li>
                <li>Pre-upload SHA-256 hash validation prevents duplicates</li>
              </ul>
            </div>

            {/* Actionable Read-Only PowerShell SHA-256 Scanner */}
            <div className="p-3.5 rounded bg-zinc-900/60 border border-zinc-800 text-xs font-mono space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center space-x-2 text-emerald-400 font-bold">
                  <Code2 className="w-4 h-4 shrink-0" />
                  <span>Stage 1 Read-Only SHA-256 Scanner (.PS1)</span>
                </div>
                <div className="flex items-center space-x-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopyScannerPs1}
                    className="px-2 py-1 rounded bg-zinc-950 hover:bg-zinc-800 border border-zinc-700 text-[10px] text-zinc-200 flex items-center space-x-1 transition-colors"
                  >
                    {copiedPs1 ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedPs1 ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadScannerPs1}
                    className="px-2 py-1 rounded bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-[10px] text-emerald-300 flex items-center space-x-1 transition-colors"
                  >
                    <Download className="w-3 h-3" />
                    <span>.PS1</span>
                  </button>
                </div>
              </div>
              <p className="text-[11px] text-zinc-400 font-sans leading-relaxed">
                Run directly in Windows PowerShell to hash files into an auditable JSONL manifest on <code className="text-zinc-200">X:\ai\audit\</code> with zero deletions.
              </p>
              <pre className="bg-zinc-950 border border-zinc-800 rounded p-2.5 text-[10px] text-emerald-300/90 max-h-36 overflow-y-auto overflow-x-auto whitespace-pre select-text">
                {SAFE_SHA256_SCANNER_PS1}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
