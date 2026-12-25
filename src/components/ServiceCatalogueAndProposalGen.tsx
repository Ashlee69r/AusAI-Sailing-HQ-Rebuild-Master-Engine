import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  Copy,
  Check,
  ArrowRight,
  Clock,
  UserCheck,
  Sparkles,
  Loader2,
  AlertCircle,
  Download,
  FileDown,
  ListPlus,
  Anchor,
} from 'lucide-react';
import {
  KANBAN_TASKS,
  SAILING_FUND_LEDGER,
  SERVICE_CATALOGUE,
} from '../data/masterRebuildData';
import { KanbanTask, SailingFundEntry, ServiceTier } from '../types';
import { usePersistedState } from '../hooks/usePersistedState';
import { copyTextToClipboard } from '../utils/workspaceBackup';
import { triggerTextDownload } from '../utils/executiveExport';
import { downloadProposalPdf } from '../utils/pdfExport';

interface ServicePrefs {
  selectedId: string;
  clientName: string;
  clientCompany: string;
  clientLocation: string;
  customNotes: string;
}

export const ServiceCatalogueAndProposalGen: React.FC = () => {
  const [prefs, setPrefs] = usePersistedState<ServicePrefs>('service_proposal_prefs', {
    selectedId: SERVICE_CATALOGUE[0].id,
    clientName: 'Dave Miller',
    clientCompany: 'Miller Electrical & Air',
    clientLocation: 'Brisbane, QLD',
    customNotes: '',
  });

  const selectedService: ServiceTier =
    SERVICE_CATALOGUE.find((s) => s.id === prefs.selectedId) || SERVICE_CATALOGUE[0];

  const { clientName, clientCompany, clientLocation, customNotes } = prefs;
  const setSelectedService = (s: ServiceTier) =>
    setPrefs((prev) => ({ ...prev, selectedId: s.id }));
  const setClientName = (v: string) => setPrefs((prev) => ({ ...prev, clientName: v }));
  const setClientCompany = (v: string) => setPrefs((prev) => ({ ...prev, clientCompany: v }));
  const setClientLocation = (v: string) => setPrefs((prev) => ({ ...prev, clientLocation: v }));
  const setCustomNotes = (v: string) => setPrefs((prev) => ({ ...prev, customNotes: v }));

  const [copied, setCopied] = useState<boolean>(false);
  const [activeTierFilter, setActiveTierFilter] = useState<string>('ALL');
  const [aiTailoredText, setAiTailoredText] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [workflowNotice, setWorkflowNotice] = useState<string | null>(null);

  const [, setKanbanTasks] = usePersistedState<KanbanTask[]>('kanban_tasks', KANBAN_TASKS);
  const [, setSailingLedger] = usePersistedState<SailingFundEntry[]>(
    'sailing_fund',
    SAILING_FUND_LEDGER
  );

  const flashNotice = (msg: string) => {
    setWorkflowNotice(msg);
    setTimeout(() => setWorkflowNotice(null), 3500);
  };

  const tiers = ['ALL', '$0 - $100', '$100 - $500', '$500 - $2,000+', 'Monthly Retainer'];

  const filteredServices = SERVICE_CATALOGUE.filter(
    (s) => activeTierFilter === 'ALL' || s.tier === activeTierFilter
  );

  useEffect(() => {
    setAiTailoredText(null);
    setErrorMsg(null);
  }, [selectedService.id, clientName, clientCompany, clientLocation, customNotes]);

  const generateProposalText = () => {
    const trimmedNotes = customNotes.trim();
    const notesBlock = trimmedNotes
      ? `\nCLIENT FOCUS & CALL NOTES:\n${trimmedNotes}\n`
      : '';

    return `Subject: AusAI Proposal: ${selectedService.name} for ${clientCompany}

Hi ${clientName},

Thanks for discussing your current workflow challenges at ${clientCompany}.

As an Australian IT specialist with 25+ years of practical systems and automation experience, I focus on fixing real operational bottlenecks without expensive software bloat or unnecessary subscriptions.

Below is our agreed fixed-price proposal:

==================================================
PROJECT: ${selectedService.name.toUpperCase()}
CLIENT: ${clientCompany} (${clientLocation})
DELIVERY TIMEFRAME: ${selectedService.turnaround}
FIXED INVESTMENT: ${typeof selectedService.priceAud === 'number' ? `$${selectedService.priceAud} AUD` : selectedService.priceAud} (No hidden recurring fees)
==================================================

CORE DELIVERABLES:
${selectedService.deliverables.map((d) => `• ${d}`).join('\n')}

PROBLEM SOLVED:
${selectedService.problemSolved}
${notesBlock}
TOOLS & ARCHITECTURE:
${selectedService.toolsUsed.join(', ')}

DATA PRIVACY & SOVEREIGNTY:
All customer data remains strictly your own. AusAI aligns with the Australian Privacy Principles (APPs) and December 2026 automated decision-making transparency standards — zero sensitive client or business records are used to train public commercial AI models.

PAYMENT & COMMENCEMENT:
Work commences upon confirmation. Payment is handled via standard Australian Direct Deposit or PayID upon completion and verification.

PayID: pay@ausai.tech (or BSB / Account provided on tax invoice)
ABN: Registered Australian Business

To confirm and schedule your setup, simply reply "APPROVED" to this message and I will begin immediately.

Best regards,

AusAI Technical Operations
Brisbane, Queensland
ausai.tech | Practical AI & Systems`;
  };

  const displayedProposal = aiTailoredText ?? generateProposalText();

  const handleTailorWithAi = async () => {
    setIsGenerating(true);
    setErrorMsg(null);
    try {
      const response = await fetch('/api/ai/tailor-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'proposal',
          contactName: clientName,
          businessName: clientCompany,
          location: clientLocation,
          serviceName: selectedService.name,
          priceAud: selectedService.priceAud,
          painPoint: selectedService.problemSolved,
          customNotes: `${customNotes}\nDeliverables: ${selectedService.deliverables.join('; ')}`,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || `Request failed (${response.status})`);
      }
      setAiTailoredText(data.text || generateProposalText());
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to tailor proposal via AI.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async () => {
    await copyTextToClipboard(displayedProposal);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownloadProposal = () => {
    const slug = (clientCompany || 'Client')
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 40);
    const dateStamp = new Date().toISOString().substring(0, 10);
    const filename = `AusAI_Proposal_${slug || 'Client'}_${dateStamp}.md`;
    triggerTextDownload(displayedProposal, filename, 'text/markdown;charset=utf-8');
    flashNotice(`Downloaded ${filename}.`);
  };

  const handleDownloadProposalPdf = () => {
    setErrorMsg(null);
    try {
      const summary = downloadProposalPdf({
        service: selectedService,
        clientName,
        clientCompany,
        clientLocation,
        customNotes,
        aiTailoredText,
      });
      flashNotice(
        `Downloaded ${summary.filename} (${summary.sizeKb} KB, ${summary.pageCount} page${summary.pageCount === 1 ? '' : 's'}).`
      );
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to generate proposal PDF.');
    }
  };

  const handleQueueDeliveryInKanban = () => {
    const priceLabel =
      typeof selectedService.priceAud === 'number'
        ? `$${selectedService.priceAud} AUD`
        : selectedService.priceAud;
    const newTask: KanbanTask = {
      id: `task-svc-${Date.now()}`,
      title: `Deliver ${selectedService.name} — ${clientCompany.trim() || 'Client'}`,
      description: `Client: ${clientName.trim() || 'Contact'} (${clientLocation.trim() || 'QLD'}). Fixed scope: ${priceLabel} (${selectedService.turnaround}). ${customNotes.trim()}`.trim(),
      status: 'NOW',
      priority: 'CRITICAL',
      impactUrgencyScore: 95,
      category: 'REVENUE',
      estimatedHours: 3,
      costAud: 0,
    };
    setKanbanTasks((prev) => [newTask, ...prev]);
    flashNotice(`Queued "${selectedService.name}" in Master Kanban (NOW).`);
  };

  const numericPrice = typeof selectedService.priceAud === 'number' ? selectedService.priceAud : null;

  const handleLogWonJobToEscrow = () => {
    if (!numericPrice || numericPrice <= 0) return;
    const boatSplitAud = Number((numericPrice * 0.35).toFixed(2));
    const entry: SailingFundEntry = {
      id: `sf-${Date.now()}`,
      date: new Date().toISOString().substring(0, 10),
      category: 'CUSTOMER_REVENUE_SPLIT',
      description: `35% Boat Split — ${selectedService.name} (${clientCompany.trim() || 'Client'})`,
      amountAud: boatSplitAud,
      runningTotalAud: 0,
      notes: `Auto-logged from $${numericPrice} AUD paid proposal.`,
    };
    setSailingLedger((prev) => [...prev, entry]);
    flashNotice(`Logged +$${boatSplitAud.toFixed(2)} AUD (35% split) into Sailing HQ Escrow.`);
  };

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-lg bg-zinc-900/60 border border-zinc-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-emerald-400 mb-1">
              <Briefcase className="w-4 h-4" />
              <span>Commercial Engine &amp; Quote Builder</span>
            </div>
            <h2 className="text-lg font-bold text-white">
              AusAI Service Menu &amp; Proposal Generator
            </h2>
            <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
              High-margin, zero-cost-to-deliver services grounded in 25 years of IT infrastructure knowledge. Load any offer to draft or AI-tailor a client proposal.
            </p>
          </div>

          <div className="flex flex-wrap gap-1 bg-zinc-950 p-1 rounded border border-zinc-800">
            {tiers.map((tier) => (
              <button
                type="button"
                key={tier}
                aria-pressed={activeTierFilter === tier}
                onClick={() => setActiveTierFilter(tier)}
                className={`px-2.5 py-1 text-xs font-mono rounded transition-colors ${
                  activeTierFilter === tier
                    ? 'bg-zinc-800 text-emerald-400 font-bold'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Catalogue Cards */}
        <div className="lg:col-span-7 space-y-3">
          {filteredServices.map((service) => {
            const isSelected = selectedService.id === service.id;
            return (
              <button
                type="button"
                key={service.id}
                aria-pressed={isSelected}
                onClick={() => setSelectedService(service)}
                className={`w-full text-left p-4 rounded-lg transition-all border ${
                  isSelected
                    ? 'bg-zinc-900 border-emerald-500/60'
                    : 'bg-zinc-950/60 border-zinc-800/80 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center space-x-2 text-[11px] font-mono text-zinc-400">
                      <span>{service.tier}</span>
                      <span aria-hidden="true">·</span>
                      <span className="flex items-center space-x-1">
                        <Clock className="w-3 h-3 text-zinc-500" />
                        <span>{service.turnaround}</span>
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white mt-1">
                      {service.name}
                    </h3>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-sm font-mono font-bold text-emerald-400">
                      {typeof service.priceAud === 'number' ? `$${service.priceAud} AUD` : service.priceAud}
                    </span>
                    <p className="text-[11px] font-mono text-zinc-500">Fixed Scope</p>
                  </div>
                </div>

                <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                  {service.problemSolved}
                </p>

                <div className="mt-3 pt-2.5 border-t border-zinc-800/60 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                  <span className="text-zinc-500 flex items-center space-x-1">
                    <UserCheck className="w-3 h-3 text-zinc-500" />
                    <span className="truncate max-w-[260px]">{service.idealCustomer}</span>
                  </span>

                  <span className="text-emerald-400 flex items-center space-x-1">
                    <span>{isSelected ? 'Selected' : 'Load in Proposal'}</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Column: Interactive Proposal Generator */}
        <div className="lg:col-span-5 space-y-4">
          <div className="lg:sticky lg:top-6 p-5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-4">
            <div className="space-y-2.5 pb-3 border-b border-zinc-800">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-mono font-bold text-white">
                  Proposal Customizer
                </h3>
                <span className="text-[11px] font-mono text-zinc-500">
                  Instant Client Export
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                <button
                  type="button"
                  onClick={handleTailorWithAi}
                  disabled={isGenerating}
                  className="px-2 py-1.5 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-emerald-300 border border-zinc-700 text-xs font-medium rounded flex items-center justify-center space-x-1 transition-colors whitespace-nowrap"
                >
                  {isGenerating ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>{isGenerating ? 'AI...' : 'AI'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadProposalPdf}
                  className="px-2 py-1.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/40 text-xs font-semibold rounded flex items-center justify-center space-x-1 transition-colors whitespace-nowrap"
                  title="Download client-ready proposal as PDF"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>.PDF</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadProposal}
                  className="px-2 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 text-xs font-medium rounded flex items-center justify-center space-x-1 transition-colors whitespace-nowrap"
                  title="Download proposal as Markdown file"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>.MD</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-2 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold rounded flex items-center justify-center space-x-1 transition-colors whitespace-nowrap"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div>
                <label htmlFor="proposal-contact-name" className="text-zinc-500 font-mono text-[11px] block mb-1">Contact Name</label>
                <input
                  id="proposal-contact-name"
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-zinc-200 focus:outline-none focus:border-zinc-700"
                />
              </div>

              <div>
                <label htmlFor="proposal-business-name" className="text-zinc-500 font-mono text-[11px] block mb-1">Business Name</label>
                <input
                  id="proposal-business-name"
                  type="text"
                  value={clientCompany}
                  onChange={(e) => setClientCompany(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-zinc-200 focus:outline-none focus:border-zinc-700"
                />
              </div>

              <div className="col-span-2">
                <label htmlFor="proposal-location" className="text-zinc-500 font-mono text-[11px] block mb-1">Location</label>
                <input
                  id="proposal-location"
                  type="text"
                  value={clientLocation}
                  onChange={(e) => setClientLocation(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-zinc-200 focus:outline-none focus:border-zinc-700"
                />
              </div>

              <div className="col-span-2">
                <label htmlFor="proposal-custom-notes" className="text-zinc-500 font-mono text-[11px] block mb-1">Specific Pain Point / Call Notes (included in proposal &amp; AI)</label>
                <input
                  id="proposal-custom-notes"
                  type="text"
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  placeholder="e.g. Uses ServiceM8, losing quotes to Hotmail spam..."
                  className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-zinc-200 focus:outline-none focus:border-zinc-700"
                />
              </div>
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded bg-red-950/40 border border-red-900/60 text-xs text-red-300 flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div>
              <label htmlFor="proposal-output-text" className="text-zinc-500 text-[11px] font-mono block mb-1">
                Ready-to-Send Client Proposal
              </label>
              <textarea
                id="proposal-output-text"
                readOnly
                value={displayedProposal}
                rows={13}
                className="w-full bg-zinc-900/90 border border-zinc-800 rounded p-3 text-xs font-mono text-zinc-300 leading-relaxed focus:outline-none resize-y scrollbar-none"
              />
            </div>

            {workflowNotice && (
              <div className="p-2.5 rounded bg-emerald-950/40 border border-emerald-500/40 text-xs font-mono text-emerald-300">
                {workflowNotice}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleQueueDeliveryInKanban}
                className="px-3 py-2 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-mono flex items-center justify-center space-x-1.5 transition-colors"
              >
                <ListPlus className="w-3.5 h-3.5 text-emerald-400" />
                <span>Queue in Kanban</span>
              </button>
              <button
                type="button"
                disabled={!numericPrice}
                onClick={handleLogWonJobToEscrow}
                title={
                  numericPrice
                    ? `Log 35% ($${(numericPrice * 0.35).toFixed(2)} AUD) to Sailing HQ Escrow`
                    : 'Fixed AUD price required for automatic 35% split'
                }
                className="px-3 py-2 rounded bg-cyan-500/15 hover:bg-cyan-500/25 disabled:opacity-40 border border-cyan-500/40 text-cyan-300 text-xs font-mono flex items-center justify-center space-x-1.5 transition-colors"
              >
                <Anchor className="w-3.5 h-3.5" />
                <span>
                  {numericPrice
                    ? `Log Won (+$${(numericPrice * 0.35).toFixed(0)})`
                    : 'Custom Scope'}
                </span>
              </button>
            </div>

            <div className="p-3 rounded bg-zinc-900/50 border border-zinc-800 text-xs text-zinc-400 space-y-1">
              <span className="text-emerald-400 font-semibold font-mono block">Quick Pitch Script</span>
              <p className="italic text-zinc-300">&ldquo;{selectedService.immediateActionablePitch}&rdquo;</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
