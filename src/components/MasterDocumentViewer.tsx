import React, { useMemo, useState } from 'react';
import { FileText, Copy, Check, Search, Download, FileDown } from 'lucide-react';
import {
  KANBAN_TASKS,
  MARINE_SURVEY_STAGES,
  SAILING_FUND_LEDGER,
  STORAGE_CLEANUP_RULES,
} from '../data/masterRebuildData';
import { KanbanTask, SailingFundEntry } from '../types';
import { usePersistedState } from '../hooks/usePersistedState';
import {
  calculateMarineSurveySummary,
  InspectionStatus,
  recalculateSailingLedger,
} from '../utils/ausaiCalculators';
import { copyTextToClipboard } from '../utils/workspaceBackup';
import { ExecutiveExportModal } from './ExecutiveExportModal';

export const MasterDocumentViewer: React.FC = () => {
  const [copied, setCopied] = useState<boolean>(false);
  const [searchDoc, setSearchDoc] = useState<string>('');
  const [includeLiveAppendix, setIncludeLiveAppendix] = useState<boolean>(true);
  const [showExportModal, setShowExportModal] = useState<boolean>(false);

  const [liveKanban] = usePersistedState<KanbanTask[]>('kanban_tasks', KANBAN_TASKS);
  const [liveLedger] = usePersistedState<SailingFundEntry[]>('sailing_fund', SAILING_FUND_LEDGER);
  const [boatTargetAud] = usePersistedState<number>('boat_target_aud', 9200);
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
  const [storageDone] = usePersistedState<Record<string, boolean>>('storage_completed_rules', {});

  const nowTasks = liveKanban.filter((t) => t.status === 'NOW');
  const doneTasks = liveKanban.filter((t) => t.status === 'DONE');
  const ledgerSummary = recalculateSailingLedger(liveLedger, boatTargetAud);
  const surveySummary = calculateMarineSurveySummary(MARINE_SURVEY_STAGES, surveyInspections);
  const reclaimedGb = STORAGE_CLEANUP_RULES.reduce(
    (acc, r) => acc + (storageDone[r.id] ? r.reclaimedGbEstimate : 0),
    0
  );

  const baseMarkdownDoc = `# AUSTRALIAN AI REBUILD + SAILING HQ MASTER PLAN
**From 25+ Years of IT Knowledge → Australian AI/IT Business → Sustainable Sailing-Yacht HQ**
*Base: Brisbane, Queensland, Australia*
*Brand: AusAI (ausai.tech) | Artist: Tellemthatsme*
*Core Theme: "They took the equipment. They didn't take the knowledge."*

---

## A. EXECUTIVE SUMMARY
This master plan details the strategic, verified, and prioritized blueprint to transition from a resource-constrained hardware position to a thriving Australian AI/automation enterprise (AusAI) and an off-grid, solar-powered sailing yacht command center (28–32ft GRP cruiser in Moreton Bay).

Rather than relying on non-existent startup capital, the enterprise leverages **25+ years of systems administration, networking, troubleshooting, and AI integration experience** to generate rapid, high-margin cash flow ($85 to $1,450 AUD per job) from underserved Queensland small and medium enterprises (trades, accountants, real estate, marine services).

Every dollar generated is prioritized through an explicit survival-to-reinvestment model: securing food, shelter, and phone connectivity first, upgrading hardware through corporate e-waste and open-source stacks, before capitalizing a dedicated vessel acquisition and off-grid refit fund.

---

## B. CURRENT SITUATION & ASSETS
- **Financial Status:** Near $0 working capital; every tool, model, and service must start at $0.
- **Workstation:** Ryzen 5 5600X, 64 GB DDR4 RAM, NVIDIA RTX 4060 (8 GB VRAM), 1 TB M.2 system SSD (C: protected by redirecting caches to \`X:\\ai\\\`).
- **Music & Content Assets (Tellemthatsme):** 200+ original tracks, 18 filmed music videos, DistroKid distribution, YouTube channel (Tellemthatsme69).
- **Hosting Assets:** Hostinger Business account with managed Node.js capability, NVMe storage, and domain routing.

---

## C. AUSTRALIAN & QUEENSLAND OPPORTUNITY ANALYSIS (DEC 2026 VERIFIED)
- **[VERIFIED FACT] ARM Hub AI Adopt Centre (Brisbane):** Located at 53 Holland Street, Northgate QLD 4013 under the federal AI Adopt Program, providing free SME AI readiness assessments, co-design workshops, and adoption roadmaps.
- **[VERIFIED FACT] Queensland $10M Small Business AI Program & $5,000 CBAG Grant:** Legacy Business Basics & Business Boost rounds are closed. State funding shifted to a $10M Small & Family Business AI Program plus the Construction Business Advancement Grant (CBAG) offering up to $5,000 (ex GST) for QLD construction/trade software, configuration, and AI/digital training.
- **[VERIFIED FACT] Queensland Manufacturing AI Uplift Trial Program:** Backed by a $750,000 Queensland state investment via ARM Hub, targeting Queensland manufacturers (5–500 staff) with 80% co-funding in sovereign cloud infrastructure and ARM Hub engineering services on $150k–$250k flagship projects (initial trial EOIs closed November 2026; free ARM Hub AI Adopt Centre SME workshops remain open).
- **[VERIFIED FACT] CSIRO & Business Queensland "Innovate to Grow" (Digital & AI):** Recurring SME innovation program connecting Queensland businesses with research specialists and universities.
- **[VERIFIED FACT] ATO FY 2026–27 Sole Trader Tax, Permanent $20k Instant Asset Write-Off, Payday Super & Quarterly BAS:** Lowest resident marginal tax rate ($18,201–$45,000) dropped to **15%** from 1 July 2026 ($0–$18,200 nil; $45,001–$135,000 at 30%), plus 2% Medicare levy and permanent **$20,000 per-asset Instant Asset Write-Off** (must be installed ready for use by 30 June 2027). Payday Super (12% SG every payday) started 1 July 2026 for employers; sole traders are exempt from compulsory self-SG and can claim voluntary concessional super deductions up to **$32,500/yr** in FY 2026–27 via Notice of Intent. GST registration mandatory at $75,000 turnover. Quarterly BAS due: Q1 28 Oct 2026, Q2 **1 Mar 2027** (Sunday rollover), Q3 28 Apr 2027, Q4 28 Jul 2027.
- **[VERIFIED FACT] Australia Privacy Act (10 Dec 2026 ADM Rules & Statutory Tort):** From 10 December 2026, APP 1.7–1.9 requires privacy policy disclosures for significant automated AI decisions; small businesses (<$3M) remain generally exempt except health/allied health/childcare/data-trading/Commonwealth contractors, while the statutory tort for serious privacy invasion applies regardless of turnover — reinforcing AusAI's private local Ollama/RAG offering.
- **[VERIFIED FACT] Substation33 Logan:** 31 Mary Street, Kingston + Meadowbrook/Slacks Creek hubs ((07) 3826 1533, info@substation33.com.au) supplying refurbished IT hardware and e-waste recycling.

---

## D. BUSINESS MODEL & SERVICE CATALOGUE (AusAI / ausai.tech)
- **SME AI Quick-Start & Team Prompt Setup:** $95 AUD (90 min turnaround, 100% margin)
- **DNS / SPF / DKIM / DMARC Deliverability Fix:** $85 AUD (60 min turnaround, 100% margin)
- **Workstation Storage & Cache De-clutter:** $75 AUD (75 min turnaround, 100% margin)
- **Tradie Lead-to-SMS Automation (n8n):** $350 AUD (24 hr turnaround, 95% margin)
- **Private Document Search Engine (RAG):** $480 AUD (48 hr turnaround, 90% margin)
- **AusAI Small Business AI Audit:** $290 AUD (24 hr turnaround, 100% margin)
- **Local Air-Gapped AI Server Deployment:** $1,450 AUD (3–5 days turnaround, 88% margin)
- **Monthly Systems & AI Automation Retainer:** $190 – $350 AUD / month (ongoing)

---

## E. FREE-FIRST $0 TECHNOLOGY STACK
- **Inference:** Ollama (local Qwen 2.5 7B, Llama 3.2 3B on RTX 4060) + OpenRouter free tier (20 RPM, 50 req/day <$10 credit or 1,000/day >=$10 credit; resets 00:00 UTC)
- **Agents:** Paperclip (Commander) + OpenClaw / Hermes (Operator)
- **Coding:** Gemini CLI + OpenCode / Kilo Code
- **Automation:** Self-hosted n8n (Community Edition via Docker)
- **Media:** FFmpeg + OpenAI Whisper (transcription) + Demucs (audio stem separation)
- **Database & Vectors:** PostgreSQL 16 + pgvector / SQLite-vec + MinIO object storage

---

## F. SAFE DEDUPLICATION & MEDIA BANK ARCHITECTURE
1. Detect (SHA-256 + pHash) · 2. Explain · 3. Group · 4. Recommend · 5. Preview · 6. User Approves · 7. Quarantine Move (\`X:\\ai\\quarantine\\YYYY-MM-DD\\\`) · 8. Verify (SQLite + JSONL audit ledger) · 9. Optional Purge (minimum 30-day retention).

---

## G. MARITIME SAFETY QUEENSLAND (MSQ 2026–2027) & SOLAR HQ SPECS
- **Target Vessel:** 28–32ft solid hand-laid GRP cruiser (Compass 28, Duncanson 29, Triton 28) — hard veto on uninspected $0 trap boats.
- **MSQ Registration & RMDL Licence (FY 2026–27):** 6.01m–10.00m is $401.40 registration + $26.55 DAF use fee = **$427.95 AUD/yr** standard, or **$227.25 AUD/yr** for eligible concession card holders ($200.70 + $26.55 DAF). Registration is digital (no physical hull stickers); compliant 150mm hull ID numbers still required. QLD Recreational Marine Driver Licence (RMDL, required >4.5kW / 6hp) is **$132.40 AUD** one-time for life (zero renewal) + ~$300–$500 BoatSafe course.
- **Moreton Bay Mooring & Safety Zones:** MSQ buoy mooring authorities average **~$133.57/m/yr** (~$100/mo for 9m vs $571/mo marina berth). Compliant sewage holding tanks required in Moreton Bay Marine Park; $10M+ public liability for marinas/clubs. Partially Smooth Waters (open Moreton Bay) legally mandate **2 red hand-held + 2 orange smoke flares** (3-yr expiry) and Level 100+ PFDs; beyond 2nm from land mandates an AMSA-registered **406MHz digital EPIRB**.
- **12V Off-Grid Office & Starlink Mini:** 600W solar array + 300Ah 12.8V/25.6V LiFePO4 (85% DoD) running native 12V DC-DC converters. Starlink Mini Australia Roam 100GB is **$85 AUD/mo** ($15/mo Standby, 16–25W steady-state via 12V→20V 100W USB-C PD boost regulator).

---

## H. PLATFORM AUDIT & HARDENING CHANGELOG (DEC 2026)
- **Tax, Write-Off, Super & Privacy Accuracy:** Upgraded sole-trader financial engine to exact FY 2026–27 ATO brackets (15% $18.2k–$45k, 30% $45k–$135k, 37%, 45%), 2% Medicare levy shade-in, Permanent **$20,000 Instant Asset Write-Off** deduction modeling, $75k GST alert, Q1–Q4 FY 2026–27 BAS/PAYG due-date calendar, Payday Super / $32,500 sole-trader concessional super guidance, and 10 Dec 2026 OAIC ADM/Statutory Tort privacy positioning.
- **Offline Review Package & Per-Module Exports:** Synced Instant Asset Write-Off tax savings and 7-Day Sprint completion checkboxes into client-side Markdown (.md) and JSON (.json) executive package exports, plus native downloads across Boat Evaluator (.MD), Solar Sizer (.MD), Marine Survey (.MD), Storage Triage (.PS1), Safe Deduplication (.PS1 & .JSONL), Lovable Audit (.PS1), Music Video Reuse (.PS1), Proposals (.MD), and Financial/Escrow Ledgers (.CSV).
- **Kanban, Dispatcher, Proposal & Navigation Polish:** Added full 7-column Kanban coverage (including SOMEDAY), live task search, impact score slider and blocker notes, batch "Push All to Kanban NOW" in the AI Dispatcher, live call-notes rendering in deterministic Proposals, and Escape-key dismissal with dialog semantics in the mobile navigation drawer.
- **Security & Portability Hardening:** Added server-side AI rate limiting with \`X-RateLimit-Reset\`, JSON Content-Type enforcement (\`415\`), \`Cache-Control: no-store\`, clean JSON \`404\`/\`500\` error boundaries (zero stack leakage), trailing-dot, decimal/octal/IPv6 loopback & credential-URL blocking, deep recursive prototype-safe backup sanitization (depth & array bounds), formula-safe CSV export, and PowerShell/FFmpeg input sanitizers.`;

  const liveAppendix = `

---

## I. LIVE WORKSPACE SNAPSHOT (${new Date().toISOString().substring(0, 10)})
- **Sailing HQ Escrow Accumulated:** $${ledgerSummary.totalFundAud.toFixed(2)} AUD / $${boatTargetAud.toLocaleString()}.00 Target (${ledgerSummary.progressPercent}% funded; $${ledgerSummary.remainingGapAud.toFixed(2)} remaining)
- **Marine Survey Scorecard:** ${surveySummary.verdict} (${surveySummary.seaworthinessScore}% passed — ${surveySummary.passCount} PASS, ${surveySummary.warnCount} WARN, ${surveySummary.failCount} FAIL)
- **Workstation C: Storage Reclaimed:** ${reclaimedGb.toFixed(1)} GB logged relocated to X:\\ai\\
- **Kanban Board Progress:** ${nowTasks.length} active NOW tasks · ${doneTasks.length} completed DONE tasks
${nowTasks.map((t) => `  - [${t.category}] ${t.title} (${t.estimatedHours}h, $${t.costAud} AUD)`).join('\n')}`;

  const fullMarkdownDoc = includeLiveAppendix ? baseMarkdownDoc + liveAppendix : baseMarkdownDoc;

  const filteredSections = useMemo(() => {
    const sections = fullMarkdownDoc.split('\n---\n');
    if (!searchDoc.trim()) {
      return { text: fullMarkdownDoc, matchCount: sections.length, totalCount: sections.length };
    }
    const q = searchDoc.toLowerCase();
    const matched = sections.filter((s) => s.toLowerCase().includes(q));
    return {
      text: matched.length > 0 ? matched.join('\n---\n') : `No sections matching "${searchDoc}".`,
      matchCount: matched.length,
      totalCount: sections.length,
    };
  }, [fullMarkdownDoc, searchDoc]);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(filteredSections.text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleDownload = () => {
    const element = document.createElement('a');
    const file = new Blob([fullMarkdownDoc], { type: 'text/markdown' });
    const url = URL.createObjectURL(file);
    element.href = url;
    element.download = `AusAI_SailingHQ_Master_Plan_${new Date().toISOString().substring(0, 10)}.md`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-lg bg-zinc-900/60 border border-zinc-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-emerald-400 mb-1">
              <FileText className="w-4 h-4" />
              <span>Comprehensive Master Documentation</span>
            </div>
            <h2 className="text-lg font-bold text-white">
              AusAI &amp; Sailing HQ Rebuild Master Plan
            </h2>
            <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
              Search verified December 2026 strategy sections, append your live cross-module snapshot, or export a timestamped Markdown dossier.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowExportModal(true)}
              className="px-3 py-1.5 rounded bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 text-xs font-mono flex items-center space-x-1.5 border border-emerald-500/30 transition-colors whitespace-nowrap"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Export Package (.MD / .JSON)</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="px-3 py-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-mono flex items-center space-x-1.5 border border-zinc-700 transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-zinc-400" />
              <span>Download .MD</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="px-4 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-mono font-bold flex items-center space-x-1.5 transition-colors whitespace-nowrap"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy View'}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-zinc-800/80 text-xs font-mono">
          <div className="relative flex-1 max-w-md">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              aria-label="Filter master plan sections"
              placeholder="Filter sections (e.g. ATO, MSQ, ARM Hub, Ollama)..."
              value={searchDoc}
              onChange={(e) => setSearchDoc(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-1.5 pl-8 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-zinc-700"
            />
          </div>

          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-2 text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={includeLiveAppendix}
                onChange={(e) => setIncludeLiveAppendix(e.target.checked)}
                className="accent-emerald-500"
              />
              <span>Include Live Workspace Snapshot</span>
            </label>
            <span className="text-zinc-500">
              {filteredSections.matchCount}/{filteredSections.totalCount} sections
            </span>
          </div>
        </div>
      </div>

      <div className="p-6 md:p-8 rounded-xl bg-zinc-950 border border-zinc-800 overflow-hidden font-mono text-xs text-zinc-300 leading-relaxed">
        <pre className="whitespace-pre-wrap font-mono text-zinc-300 select-text overflow-x-auto">
          {filteredSections.text}
        </pre>
      </div>
      <ExecutiveExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
      />
    </div>
  );
};
