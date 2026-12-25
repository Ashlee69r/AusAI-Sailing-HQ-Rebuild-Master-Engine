import React, { useState } from 'react';
import {
  ShieldCheck,
  ExternalLink,
  Search,
  Calendar,
  CheckCircle,
  HelpCircle,
  Lightbulb,
  FileCode2,
  AlertCircle,
  Globe,
  Loader2,
  BookmarkPlus,
  Trash2,
} from 'lucide-react';
import { CLASSIFIED_MARKET_EVIDENCE } from '../data/masterRebuildData';
import { ClassifiedItem, DataClassification } from '../types';
import { usePersistedState } from '../hooks/usePersistedState';
import { safeExternalUrl } from '../utils/workspaceBackup';

interface LiveResearchSource {
  title: string;
  uri: string;
}

interface LiveResearchResult {
  query: string;
  summary: string;
  sources: LiveResearchSource[];
  checkedAt: string;
  grounded: boolean;
  groundingNotice?: string;
}

export const MarketResearchRadar: React.FC = () => {
  const [filter, setFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [customEvidence, setCustomEvidence] = usePersistedState<ClassifiedItem[]>(
    'market_evidence_custom',
    []
  );

  const [liveQuery, setLiveQuery] = useState<string>(
    'Queensland small business AI grants ARM Hub Adopt Centre current status'
  );
  const [isResearching, setIsResearching] = useState<boolean>(false);
  const [liveResult, setLiveResult] = useState<LiveResearchResult | null>(null);
  const [researchError, setResearchError] = useState<string | null>(null);

  const allEvidence = [
    ...customEvidence.map((item, customIdx) => ({ item, customIdx })),
    ...CLASSIFIED_MARKET_EVIDENCE.map((item) => ({ item, customIdx: -1 })),
  ];

  const handleRemoveCustomEvidence = (customIdx: number) => {
    setCustomEvidence((prev) => prev.filter((_, idx) => idx !== customIdx));
  };

  const classifications: { label: string; value: string }[] = [
    { label: 'All Items', value: 'ALL' },
    { label: 'Verified Facts', value: 'VERIFIED FACT' },
    { label: 'Current Listings', value: 'CURRENT LISTING' },
    { label: 'Estimates & Models', value: 'ESTIMATE' },
    { label: 'Recommendations', value: 'RECOMMENDATION' },
  ];

  const filteredItems = allEvidence.filter(({ item }) => {
    const matchesFilter = filter === 'ALL' || item.classification === filter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      item.title.toLowerCase().includes(q) ||
      item.detail.toLowerCase().includes(q) ||
      (item.sourceOrBasis && item.sourceOrBasis.toLowerCase().includes(q));
    return matchesFilter && matchesSearch;
  });

  const runLiveResearch = async (overrideQuery?: string) => {
    const queryToRun = (overrideQuery ?? liveQuery).trim();
    if (!queryToRun) return;
    if (overrideQuery) setLiveQuery(overrideQuery);
    setIsResearching(true);
    setResearchError(null);
    try {
      const res = await fetch('/api/ai/research-live', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: queryToRun }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Research failed (${res.status})`);
      }
      setLiveResult({
        query: queryToRun,
        summary: data.summary,
        sources: Array.isArray(data.sources) ? data.sources : [],
        checkedAt: data.checkedAt || new Date().toISOString().substring(0, 10),
        grounded: Boolean(data.grounded),
        groundingNotice: typeof data.groundingNotice === 'string' ? data.groundingNotice : undefined,
      });
    } catch (err: unknown) {
      setResearchError(err instanceof Error ? err.message : 'Unable to execute live research.');
    } finally {
      setIsResearching(false);
    }
  };

  const handlePinResultToEvidence = () => {
    if (!liveResult) return;
    const pinned: ClassifiedItem = {
      classification: liveResult.grounded && liveResult.sources.length > 0 ? 'VERIFIED FACT' : 'RECOMMENDATION',
      title: `${liveResult.grounded ? 'Live Brief' : 'AI Brief'}: ${liveResult.query.slice(0, 90)}`,
      detail: liveResult.summary.slice(0, 420),
      sourceOrBasis:
        liveResult.grounded && liveResult.sources.length > 0
          ? liveResult.sources[0].title
          : 'AI Briefing (Verify directly on .gov.au / vendor portal)',
      dateVerified: liveResult.checkedAt,
    };
    setCustomEvidence((prev) => [pinned, ...prev]);
    setLiveResult(null);
  };

  const getClassificationColor = (classification: DataClassification) => {
    switch (classification) {
      case 'VERIFIED FACT':
        return 'text-emerald-400';
      case 'CURRENT LISTING':
        return 'text-cyan-400';
      case 'ESTIMATE':
        return 'text-amber-400';
      case 'RECOMMENDATION':
        return 'text-purple-400';
      case 'IDEA':
        return 'text-blue-400';
      default:
        return 'text-zinc-400';
    }
  };

  const getIcon = (classification: DataClassification) => {
    switch (classification) {
      case 'VERIFIED FACT':
        return <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />;
      case 'CURRENT LISTING':
        return <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />;
      case 'ESTIMATE':
        return <HelpCircle className="w-3.5 h-3.5 text-amber-400" />;
      case 'RECOMMENDATION':
        return <AlertCircle className="w-3.5 h-3.5 text-purple-400" />;
      case 'IDEA':
        return <Lightbulb className="w-3.5 h-3.5 text-blue-400" />;
      default:
        return <FileCode2 className="w-3.5 h-3.5 text-zinc-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-5 rounded-lg bg-zinc-900/60 border border-zinc-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-emerald-400 mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span>MARKET REALITY &amp; LIVE VERIFICATION ENGINE</span>
            </div>
            <h2 className="text-lg font-bold text-white font-mono">
              Australian &amp; Queensland Opportunity Radar
            </h2>
            <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
              Grounded in verified Australian Government announcements, MSQ registration schedules, and live Search checks. Filter static evidence or verify real-time updates below.
            </p>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              aria-label="Filter market evidence"
              placeholder="Filter evidence..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded px-3 py-1.5 pl-8 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-zinc-700 w-56 font-mono"
            />
          </div>
        </div>

        {/* Filter controls */}
        <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-zinc-800/80">
          {classifications.map((item) => (
            <button
              type="button"
              key={item.value}
              aria-pressed={filter === item.value}
              onClick={() => setFilter(item.value)}
              className={`px-3 py-1 text-xs font-mono rounded transition-colors whitespace-nowrap ${
                filter === item.value
                  ? 'bg-zinc-800 text-white border border-zinc-700 font-bold'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Live Web Grounding Research Panel */}
      <div className="p-5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-2 text-xs font-mono text-cyan-400 font-bold">
            <Globe className="w-4 h-4" />
            <span>LIVE GOOGLE SEARCH GROUNDED BRIEFING</span>
          </div>
          <div className="flex flex-wrap gap-1.5 text-[11px] font-mono">
            <button
              type="button"
              onClick={() => runLiveResearch('Business Queensland SME AI grants & ARM Hub Northgate current status 2026 2027')}
              disabled={isResearching}
              className="px-2 py-1 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300"
            >
              QLD Grants
            </button>
            <button
              type="button"
              onClick={() => runLiveResearch('Maritime Safety Queensland recreational boat registration fees 6m 10m & Moreton Bay marina rates')}
              disabled={isResearching}
              className="px-2 py-1 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300"
            >
              MSQ &amp; Berths
            </button>
            <button
              type="button"
              onClick={() => runLiveResearch('OpenRouter free tier models & daily rate limit updates')}
              disabled={isResearching}
              className="px-2 py-1 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300"
            >
              OpenRouter Caps
            </button>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runLiveResearch();
          }}
          className="flex flex-col sm:flex-row gap-2"
        >
          <input
            type="text"
            aria-label="Live Google Search research query"
            value={liveQuery}
            onChange={(e) => setLiveQuery(e.target.value)}
            placeholder="Verify live Australian grants, MSQ fees, Substation33 hours, or hardware prices..."
            className="flex-1 bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-xs font-mono text-zinc-200 focus:outline-none focus:border-cyan-500/60"
          />
          <button
            type="submit"
            disabled={isResearching || !liveQuery.trim()}
            className="px-4 py-2 rounded bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-zinc-950 font-mono font-bold text-xs flex items-center justify-center space-x-1.5 transition-colors shrink-0"
          >
            {isResearching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Globe className="w-3.5 h-3.5" />}
            <span>{isResearching ? 'Searching Web...' : 'Verify Live'}</span>
          </button>
        </form>

        {researchError && (
          <div className="p-3 rounded bg-red-950/40 border border-red-900/60 text-xs text-red-300">
            {researchError}
          </div>
        )}

        {liveResult && (
          <div className="p-4 rounded bg-zinc-900/80 border border-cyan-500/30 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={`font-mono font-bold ${liveResult.grounded ? 'text-cyan-400' : 'text-amber-400'}`}>
                {liveResult.grounded ? 'Verified Live Summary' : 'AI Briefing (Ungrounded)'} · {liveResult.checkedAt}
              </span>
              <button
                type="button"
                onClick={handlePinResultToEvidence}
                className="px-2.5 py-1 rounded bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 font-mono flex items-center space-x-1"
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                <span>Pin to Evidence Radar</span>
              </button>
            </div>
            {!liveResult.grounded && liveResult.groundingNotice && (
              <div className="p-2.5 rounded bg-amber-950/30 border border-amber-500/30 text-amber-200 text-[11px]">
                {liveResult.groundingNotice}
              </div>
            )}
            <div className="text-zinc-200 whitespace-pre-wrap leading-relaxed font-sans">
              {liveResult.summary}
            </div>
            {liveResult.sources.length > 0 && (
              <div className="pt-2 border-t border-zinc-800 space-y-1">
                <span className="text-[11px] font-mono text-zinc-500 block">Grounded Sources:</span>
                <div className="flex flex-wrap gap-3">
                  {liveResult.sources.map((src, i) => (
                    <a
                      key={i}
                      href={safeExternalUrl(src.uri)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] font-mono text-cyan-400 hover:text-cyan-300 underline inline-flex items-center space-x-1"
                    >
                      <span>{src.title}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Grid of Classified Findings */}
      {filteredItems.length === 0 ? (
        <div className="p-8 rounded-lg bg-zinc-950 border border-dashed border-zinc-800 text-center space-y-3 font-mono text-xs">
          <p className="text-zinc-400">
            No market evidence matches your current search or classification filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('ALL');
              setSearchQuery('');
            }}
            className="px-3 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-emerald-400 transition-colors"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map(({ item, customIdx }, idx) => (
            <div
              key={`${customIdx >= 0 ? 'custom' : 'base'}-${idx}`}
              className="p-4 rounded-lg bg-zinc-900/40 border border-zinc-800 hover:border-zinc-700/80 transition-all space-y-3 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className={`inline-flex items-center space-x-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider ${getClassificationColor(
                      item.classification
                    )}`}
                  >
                    {getIcon(item.classification)}
                    <span>{item.classification}</span>
                  </span>

                  <div className="flex items-center space-x-2">
                    {item.dateVerified && (
                      <span className="text-[11px] font-mono text-zinc-500 flex items-center space-x-1">
                        <Calendar className="w-3 h-3" />
                        <span>{item.dateVerified}</span>
                      </span>
                    )}
                    {customIdx >= 0 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveCustomEvidence(customIdx)}
                        aria-label={`Remove pinned briefing ${item.title}`}
                        title="Remove pinned briefing"
                        className="text-zinc-500 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <h3 className="text-sm font-bold text-white font-mono leading-snug">
                  {item.title}
                </h3>

                <p className="text-xs text-zinc-300 mt-2 leading-relaxed">
                  {item.detail}
                </p>
              </div>

              {item.sourceOrBasis && (
                <div className="pt-2 border-t border-zinc-800/60 flex items-center justify-between text-[11px] font-mono text-zinc-500">
                  <span className="truncate max-w-[280px]">SOURCE: {item.sourceOrBasis}</span>
                  <span className="text-zinc-400">{customIdx >= 0 ? 'PINNED' : 'AU/QLD'}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Australian Competitor Analysis & Positioning Gaps */}
      <div className="p-5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-4">
        <h3 className="text-sm font-mono font-bold text-zinc-200 uppercase tracking-wider">
          Australian Competitor Gaps &amp; AusAI Differentiation
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded bg-zinc-900/60 border border-zinc-800 space-y-1.5">
            <span className="text-red-400 font-mono font-bold text-[11px]">TRADITIONAL MSPs</span>
            <p className="text-zinc-300 font-medium">Locked into Microsoft/Cisco reseller quotas</p>
            <p className="text-zinc-500 text-[11px]">
              They charge $150-$220/hour primarily to resell 365 licenses and manage antivirus. They have almost zero real AI automation or local LLM capability.
            </p>
          </div>

          <div className="p-3 rounded bg-zinc-900/60 border border-zinc-800 space-y-1.5">
            <span className="text-amber-400 font-mono font-bold text-[11px]">AI HYPE AGENCIES</span>
            <p className="text-zinc-300 font-medium">Overpriced wrapper deployments &amp; empty buzzwords</p>
            <p className="text-zinc-500 text-[11px]">
              Charge $3,000 - $10,000 to embed a basic chatbot on a WordPress site. They lack 25 years of networking, systems, and troubleshooting depth.
            </p>
          </div>

          <div className="p-3 rounded bg-zinc-900/80 border border-emerald-500/30 space-y-1.5">
            <span className="text-emerald-400 font-mono font-bold text-[11px]">AusAI SWEET SPOT</span>
            <p className="text-white font-medium">25 Years IT Troubleshooting + Real Pragmatic AI</p>
            <p className="text-zinc-400 text-[11px]">
              We fix the underlying broken plumbing (DNS, C: drive, slow workflows) then inject zero-cost open-source AI and n8n automations. Real results, zero hype.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
